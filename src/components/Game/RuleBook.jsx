export function RuleBook({ onClose, langMode = 'ja' }) {
  const ja=langMode==='ja';
  const rules=ja?[
    ['立場','論題に対し肯定側・否定側を担当します。個人的な意見でなくても構いません。'],
    ['AREA','主張（A）→理由（R）→具体例（E）→再主張（A）。具体例は説明に役立ちますが、事実の証明には出典が必要です。'],
    ['質疑','相手の主張を理解するために質問し、聞かれた内容に直接答えます。'],
    ['反論','相手の人格ではなく、主張・根拠・論理に答えます。相手の懸念も認めながら比較しましょう。'],
    ['最終弁論','重要な争点を整理し、どちらの影響が大きいか比較します。新しい争点は持ち込みません。'],
    ['カードバトル','学習モードではHPが減りません。時間制限を有効にするとHPチャレンジになります。ゲームの正解・得点は本格的な試合の勝敗とは異なります。'],
  ]:[
    ['Assigned sides','You may argue an assigned side even if it differs from your own opinion.'],
    ['AREA','Assertion → Reason → Example → Restated assertion. An illustration is not proof; cite evidence for factual claims.'],
    ['Questions','Clarify the opponent’s arguments and answer questions directly.'],
    ['Rebuttal','Address claims, evidence and reasoning, not people. Acknowledge concerns and compare outcomes.'],
    ['Closing','Summarize important issues and weigh impacts. Do not introduce new issues.'],
    ['Card battle','Untimed practice has no HP penalty. Enable the timer for a challenge. Game scores do not determine a real debate winner.'],
  ];
  return <div className="fixed inset-0 z-[300] bg-black/80 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={ja?'ルールブック':'Rulebook'}>
    <section className="bg-slate-900 border border-cyan-500 p-5 md:p-8 rounded-2xl max-w-2xl w-full max-h-[90dvh] overflow-y-auto text-white">
      <h2 className="text-2xl font-black mb-5 text-cyan-300">{ja?'ルールブック':'Rulebook'}</h2>
      <div className="space-y-4">{rules.map(([title,body])=><div key={title}><h3 className="font-bold text-cyan-100">{title}</h3><p className="text-slate-300 leading-relaxed">{body}</p></div>)}</div>
      <button onClick={onClose} className="w-full mt-6 bg-cyan-400 text-slate-950 py-3 rounded-xl font-black">{ja?'閉じる':'Close'}</button>
    </section></div>;
}
