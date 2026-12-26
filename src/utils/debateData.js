// The older topics have one-sided phase data. Build a stance-specific exercise
// from the selected argument rather than reusing the affirmative answer for NEG.
export const STANCES = ['affirmative', 'negative'];
export const AREA = ['assertion', 'reason', 'example', 'mini_conclusion'];
export const pickText = (value, difficulty = 'easy') =>
  typeof value === 'string' ? value : value?.[difficulty] || value?.easy || '';
export const shuffle = (values, random = Math.random) => {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};
export function getArgument(topic, stance, group) {
  const candidates = topic.deck.filter(c => c.stance === stance && c.group !== 'fake');
  const selected = group || candidates[0]?.group;
  return AREA.map(type => candidates.find(c => c.group === selected && c.type === type)).filter(Boolean);
}
const bilingual = (text, textJP) => ({ text, textJP });
const distractors = [
  { ...bilingual('Everyone agrees with us, so we must be right.', 'みんなが賛成しているので、私たちが正しいはずです。'), explanationJP: '多数派であることだけでは、主張が正しい根拠になりません。' },
  { ...bilingual('The other team is wrong because I dislike their idea.', '相手の考えが嫌いなので、相手は間違っています。'), explanationJP: '好き嫌いではなく、相手の根拠や論理に答えましょう。' },
  { ...bilingual('It worked once, so it will work for everyone.', '一度うまくいったので、全員にうまくいきます。'), explanationJP: '一つの例から全員に当てはまるとは限りません。条件や証拠が必要です。' },
  { ...bilingual('There can never be any disadvantages.', 'デメリットは絶対にありません。'), explanationJP: '反対意見を無視せず、デメリットとメリットを比較しましょう。' },
  { ...bilingual('We should change the subject.', '別の話題に変えましょう。'), explanationJP: '質問に直接答え、論点から外れないようにしましょう。' },
];
export function buildGuidedPhases(topic, stance, group, difficulty, rounds) {
  const cards = getArgument(topic, stance, group);
  const opposite = getArgument(topic, stance === 'affirmative' ? 'negative' : 'affirmative');
  const [assertion, reason, example, conclusion] = cards;
  const label = c => pickText(c?.text, difficulty);
  const jp = c => pickText(c?.textJP, difficulty);
  const prompts = [
    [bilingual('Why do you support your position?', 'なぜその立場を支持しますか？'), reason],
    [bilingual('Can you give a concrete example?', '具体例を一つ示せますか？'), example],
    [bilingual('What is your main claim?', 'あなたの中心となる主張は何ですか？'), assertion],
  ];
  const choices = (type, correct, prefix) => [
    { ...correct, id: prefix + '-correct', type, judgment: 'correct' },
    ...distractors.map((d, i) => ({ ...d, id: prefix + '-weak-' + i, type, judgment: 'weak' }))
  ];
  const plan = prompts.slice(0, rounds).map(([question, answer], i) => ({
    cx: { id: 'cx-' + i, question, options: choices('answer', answer, 'cx-' + i) },
    reb: { id: 'reb-' + i,
      ...bilingual(i === 0 ? 'The other side argues: ' + label(opposite[0]) + ' How should you respond?' : i === 1 ? 'Does one example prove the outcome for everyone?' : 'Why does your reason matter to the decision?',
        i === 0 ? '相手の主張：' + jp(opposite[0]) + ' どう答えますか？' : i === 1 ? '一つの例で全員の結果が証明できますか？' : 'その理由は判断にどう関係しますか？'),
      options: choices('defense', i === 0
        ? bilingual('That concern matters. We should compare it with our reason: ' + label(reason) + ' We need evidence about both outcomes.', 'その懸念も重要です。私たちの理由「' + jp(reason) + '」と比較し、双方の結果について証拠が必要です。')
        : i === 1 ? bilingual('No. An example illustrates a possibility; we need broader evidence.', 'いいえ。具体例は可能性を示すもので、より広い証拠が必要です。')
        : bilingual('Our reason is relevant, but we need to compare its impact with the other side.', '理由には関連性がありますが、相手側の影響との比較が必要です。'), 'reb-' + i) }
  }));
  return { plan, closing: choices('closing', conclusion, 'closing') };
}
export function normalizeTopic(topic, assets) {
  const sanitize = value => {
    if (Array.isArray(value)) return value.map(sanitize);
    if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, val]) =>
      [key, key === 'image_url' ? (assets.has(val) ? val : null) : sanitize(val)]));
    return value;
  };
  return sanitize(topic);
}
