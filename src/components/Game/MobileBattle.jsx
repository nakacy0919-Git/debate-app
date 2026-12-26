import { useEffect, useRef, useState } from 'react';
import { Home, Menu, Type, Image as ImageIcon, BookOpen, X, ChevronRight, ChevronDown, Check, CheckCircle2, AlertCircle, Clock3, Heart, Swords } from 'lucide-react';
import { CARD_TYPES, FLOWS, MAX_HP, TIME_LIMIT_SEC } from '../../constants';
import { pickText } from '../../utils/debateData';
import './mobileBattle.css';

const flowLabels = {
  assertion: ['主張', 'Claim', 'A'],
  reason: ['理由', 'Reason', 'R'],
  example: ['具体例', 'Example', 'E'],
  mini_conclusion: ['再主張', 'Restate', 'A'],
};
const prompts = {
  assertion: ['論題に対する主張を選ぼう', 'Choose a claim that supports your side'],
  reason: ['主張を支える理由を選ぼう', 'Choose a reason that supports your claim'],
  example: ['理由につながる具体例を選ぼう', 'Choose an example that supports your reason'],
  mini_conclusion: ['議論をまとめる再主張を選ぼう', 'Choose a concluding restatement'],
  cross_exam: ['相手の質問に答えよう', 'Answer the opponent’s question'],
  rebuttal_defense: ['相手の反論に答えよう', 'Respond to the opponent’s objection'],
  closing: ['これまでの議論をまとめよう', 'Summarize your argument'],
  image: ['文章に合うイラストを選ぼう', 'Choose the illustration that matches the sentence'],
};

function CardCopy({ card, game }) {
  const ja = game.langMode === 'ja';
  const main = pickText(ja ? card.textJP : card.text, game.difficulty);
  const translation = !ja && game.showJapanese ? pickText(card.textJP, game.difficulty) : '';
  return <span className="mb-copy"><span>{main}</span>{translation && <span className="mb-translation" lang="ja">{translation}</span>}</span>;
}

function ArgumentHistory({ cards, game, latestOnly = false }) {
  const ja = game.langMode === 'ja';
  if (!cards.length) return null;
  const previous = cards[cards.length - 1];
  const label = card => flowLabels[card.type]?.[ja ? 0 : 1] || CARD_TYPES[card.type]?.[ja ? 'labelJP' : 'label'] || '';
  return <details className="mb-history" key={cards.length}>
    <summary className="mb-history-summary">
      <div className="mb-history-icon"><CheckCircle2 size={17}/></div>
      <div className="mb-history-main">
        <span className="mb-history-title">{ja?'組み立てた論理':'Your argument'} <span>{cards.length} / {(FLOWS[game.gameMode] || FLOWS.area).length}</span></span>
        {latestOnly && <div className="mb-history-preview"><b>{label(previous)}：</b>{pickText(ja ? previous.textJP : previous.text, game.difficulty)}</div>}
      </div>
      <ChevronDown className="mb-history-chevron" size={19} aria-hidden="true"/>
    </summary>
    <div className="mb-history-cards">
      {cards.map((card, i) => <article key={card.id || i} className="mb-history-card" data-card-type={card.type}>
        <span className="mb-card-label">{label(card)}</span>
        <CardCopy card={card} game={game}/>
        {card.image_url && <img className="mb-history-image" data-image-size={game.imageSize} src={card.image_url} alt="" loading="lazy"/>}
      </article>)}
    </div>
  </details>;
}

export function MobileBattle({ game, playSound }) {
  const { gameState, gameMode, currentTopic, userStance, timerEnabled, timeProgress, playerHP, score, combo, tower, rivalCard, pendingCard, imageHand, visibleHand, currentRoundIndex, battleRounds, langMode, fontSize, imageSize, feedback, showSuccessOverlay } = game;
  const ja = langMode === 'ja', tr = (j,e) => ja ? j : e;
  const [menu, setMenu] = useState(false);
  const scroller = useRef(null);
  const menuButton = useRef(null);
  const closeButton = useRef(null);
  const menuPanel = useRef(null);
  const wasMenuOpen = useRef(false);
  const flow = FLOWS[gameMode] || FLOWS.area;
  const isImage = gameState.endsWith('_image');
  const baseState = gameState.replace('_image', '');
  const constructing = baseState === 'construct';
  const built = tower.slice(0, flow.length);
  const currentType = flow[built.length];
  const waiting = isImage ? !pendingCard || imageHand.length === 0 : visibleHand.length === 0 || !['construct','cross_exam','rebuttal_defense','closing'].includes(baseState);
  const prompt = prompts[isImage ? 'image' : constructing ? currentType : baseState];
  const phase = constructing ? tr('論理構築','Build argument') : baseState === 'closing' ? tr('最終弁論','Closing') : baseState === 'cross_exam' ? tr('質疑','Questions') : tr('反論','Rebuttal');
  const stageKey = [gameState,currentRoundIndex,tower.length].join(':');
  // A new question starts at the top of the one scrolling surface; incorrect
  // answers stay in place so the learner can retry without losing their spot.
  useEffect(() => { if (scroller.current) scroller.current.scrollTop = 0; }, [stageKey]);
  useEffect(() => {
    if (menu) closeButton.current?.focus();
    else if (wasMenuOpen.current) menuButton.current?.focus();
    wasMenuOpen.current = menu;
  }, [menu]);

  const closeMenu = () => setMenu(false);
  const handleMenuKey = e => {
    if (e.key === 'Escape') { closeMenu(); return; }
    if (e.key !== 'Tab') return;
    const focusable = [...(menuPanel.current?.querySelectorAll('button, summary') || [])].filter(el => el.getClientRects().length);
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
  };
  const nextFont = () => game.setFontSize(prev => prev === 'normal' ? 'large' : prev === 'large' ? 'xlarge' : 'normal');
  const nextImage = () => game.setImageSize(prev => prev === 'normal' ? 'large' : prev === 'large' ? 'small' : 'normal');
  const feedbackMap = {
    'Wrong Structure!': 'AREAの順序を確認しよう',
    'Weak Argument!': '根拠や論点を見直そう',
    'Logic Mismatch!': '前のカードにつながる理由を選ぼう',
    'Wrong Image!': '文章の意味をもう一度確認しよう',
    'Time is running out!': '時間切れ',
    'PERFECT COMPLETE!': '立論完成！',
    'NICE COUNTER!': '的確な回答！',
    'PERFECT CLEAR BONUS!!': 'パーフェクトクリア！',
    'DEBATE FINISHED!': 'ディベート完了！',
  };
  const feedbackText = feedback ? (ja ? feedbackMap[feedback.msg] || feedback.msg : feedback.msg) : showSuccessOverlay ? tr('正解！','Correct!') : '';
  return <section className="mb-battle" data-testid="mobile-battle" data-font-size={fontSize} data-image-size={imageSize}>
    <header className="mb-header" inert={menu}>
      <div className="mb-topbar">
        <button className="mb-icon-btn" aria-label={tr('ホーム','Home')} onClick={() => { playSound('click'); game.goHome(); }}><Home size={21}/></button>
        <div className="mb-mode">
          <span className={'mb-stance '+(userStance==='affirmative'?'is-aff':'is-neg')}><span className="mb-dot"/>{userStance==='affirmative'?tr('肯定側','Affirmative'):tr('否定側','Negative')}</span>
          <span className="mb-practice">{timerEnabled ? tr('チャレンジ','Challenge') : tr('練習','Practice')}</span>
        </div>
        <div className="mb-score"><span>SCORE</span><strong>{score.toLocaleString()}</strong>{combo>1 && <small>{combo} COMBO</small>}</div>
        <button ref={menuButton} className="mb-icon-btn" aria-label={tr('表示設定・ルール','Display settings and rules')} aria-expanded={menu} onClick={()=>setMenu(true)}><Menu size={23}/></button>
      </div>
      <div className="mb-topic">
        <h1>{ja ? currentTopic.titleJP : currentTopic.title}</h1>
        <p lang={ja?'en':'ja'}>{ja ? currentTopic.title : currentTopic.titleJP}</p>
      </div>
      {timerEnabled && <div className="mb-timers">
        <div className="mb-meter"><span><Heart size={13}/> HP <b>{playerHP}/{MAX_HP}</b></span><div className="mb-track"><div className="mb-hp" style={{width:`${Math.max(0,playerHP/MAX_HP*100)}%`}}/></div></div>
        <div className="mb-meter"><span><Clock3 size={13}/>{tr('残り','Time')} <b>{Math.max(0,Math.ceil(TIME_LIMIT_SEC*(1-timeProgress/100)))}s</b></span><div className="mb-track"><div className="mb-time" style={{width:`${Math.min(100,Math.max(0,100-timeProgress))}%`}}/></div></div>
      </div>}
    </header>

    <main ref={scroller} inert={menu} className="mb-scroll" data-testid="mobile-battle-scroll">
      <div className="mb-content">
        <div className="mb-phase">
          <span className="mb-phase-title"><Swords size={15}/>{phase}</span>
          <span className="mb-phase-count">{constructing ? `${Math.min(built.length+1,flow.length)} / ${flow.length}` : baseState==='closing' ? tr('最終段階','Final phase') : `${tr('ラウンド','Round')} ${currentRoundIndex+1}/${battleRounds}`}</span>
        </div>
        {constructing && <ol className="mb-steps" style={{gridTemplateColumns:`repeat(${flow.length}, minmax(0,1fr))`}} aria-label={tr('論理構築の進捗','Argument progress')}>
          {flow.map((type,i) => {
            const [jp,en,initial] = flowLabels[type];
            const done = i < built.length;
            const active = i === built.length;
            return <li key={type} data-card-type={type} data-step-state={done?'complete':active?'current':'upcoming'} aria-current={active?'step':undefined}>
              <span className="mb-step-letter">{done?<Check size={15}/>:initial}</span>
              <span>{ja?jp:en}</span>
            </li>;
          })}
        </ol>}
        {constructing && <ArgumentHistory cards={built} game={game} latestOnly/>}

        <section className="mb-prompt" data-card-type={isImage ? 'answer' : constructing ? currentType : baseState==='closing'?'closing':baseState==='cross_exam'?'answer':'defense'}>
          <div className="mb-prompt-label">{isImage?<ImageIcon size={17}/>:baseState==='cross_exam'?<BookOpen size={17}/>:<span className="mb-prompt-dot"/>}{isImage?tr('イラスト理解','Illustration'):constructing?(currentType?(flowLabels[currentType]?.[ja?0:1]):tr('構築完了','Argument complete')):phase}</div>
          <h2>{prompt ? prompt[ja?0:1] : tr('次のステップへ進みます…','Moving to the next stage…')}</h2>
          {!constructing && rivalCard && <div className="mb-rival">
            <div className="mb-rival-label"><AlertCircle size={14}/>{rivalCard.isQuestion?tr('相手の質問','Opponent’s question'):tr('相手の反論','Opponent’s objection')}</div>
            <CardCopy card={rivalCard} game={game}/>
            {rivalCard.image_url && <img src={rivalCard.image_url} alt="" className="mb-rival-image" loading="lazy"/>}
          </div>}
          {isImage && pendingCard && <div className="mb-pending"><CardCopy card={pendingCard} game={game}/></div>}
        </section>
        {!constructing && <ArgumentHistory cards={built} game={game}/>}

        <section className="mb-choices" aria-label={tr('選択肢','Choices')}>
          <div className="mb-choices-heading"><h3>{tr('選択肢','Choices')}</h3><span>{waiting?'':`${isImage?imageHand.length:visibleHand.length} ${tr('枚','options')}`}</span></div>
          {waiting?<div className="mb-wait" role="status"><span className="mb-wait-dot"/>{tr('次のカードを準備しています…','Preparing the next cards…')}</div>:isImage?
            <div className="mb-image-grid">{imageHand.map((url,i)=><button key={url} aria-label={tr(`イラスト ${i+1}`,`Illustration ${i+1}`)} onClick={()=>game.handleImageSelect(url)} className="mb-image-choice"><img src={url} alt="" /><span>{i+1}</span></button>)}</div>
            :<div className="mb-choice-list">{visibleHand.map((card,i)=><button key={card.id} data-card-id={card.id} data-card-type={card.type} className="mb-choice" onClick={()=>game.handleCardSelect(card)}>
              <span className="mb-option-letter" aria-hidden="true">{String.fromCharCode(65+i)}</span>
              <span className="mb-choice-content"><span className="mb-card-label">{ja ? CARD_TYPES[card.type]?.labelJP : flowLabels[card.type]?.[1] || CARD_TYPES[card.type]?.label}</span><CardCopy card={card} game={game}/></span>
              <ChevronRight size={18} className="mb-choice-chevron" aria-hidden="true"/>
            </button>)}</div>}
        </section>
      </div>
    </main>
    <div className="mb-feedback-region" aria-live="polite" aria-atomic="true">
      {feedbackText && <div className={'mb-toast '+(feedback?.type==='damage'?'is-error':'is-success')}>{feedback?.type==='damage'?<AlertCircle size={19}/>:<CheckCircle2 size={19}/>}<span>{feedbackText}</span></div>}
    </div>

    {menu && <div className="mb-menu-overlay" role="dialog" aria-modal="true" aria-label={tr('表示設定','Display settings')} onKeyDown={handleMenuKey}>
      <button tabIndex={-1} className="mb-menu-backdrop" aria-label={tr('設定を閉じる','Close settings')} onClick={closeMenu}/>
      <div ref={menuPanel} className="mb-menu">
        <div className="mb-menu-head"><h2>{tr('表示設定','Display settings')}</h2><button ref={closeButton} className="mb-icon-btn" onClick={closeMenu} aria-label={tr('閉じる','Close')}><X size={22}/></button></div>
        <button className="mb-menu-row" onClick={nextFont}><Type size={20}/><span>{tr('文字サイズ','Text size')}</span><strong>{tr({normal:'標準',large:'大',xlarge:'特大'}[fontSize],({normal:'Normal',large:'Large',xlarge:'Extra large'})[fontSize])}</strong></button>
        <button className="mb-menu-row" onClick={nextImage}><ImageIcon size={20}/><span>{tr('画像サイズ','Image size')}</span><strong>{tr({normal:'標準',large:'大',small:'小'}[imageSize],({normal:'Normal',large:'Large',small:'Small'})[imageSize])}</strong></button>
        <button className="mb-menu-row" onClick={()=>game.setLangMode(ja?'en':'ja')}><span className="mb-language-icon">JP</span><span>{tr('表示言語','Language')}</span><strong>{ja?'日本語':'English'}</strong></button>
        {!ja&&<button className="mb-menu-row" aria-pressed={game.showJapanese} onClick={()=>game.setShowJapanese(!game.showJapanese)}><span className="mb-language-icon">訳</span><span>Japanese translation</span><strong>{game.showJapanese?'ON':'OFF'}</strong></button>}
        <button className="mb-menu-row" onClick={()=>{closeMenu();game.setShowRules(true);}}><BookOpen size={20}/><span>{tr('ルールブック','Rulebook')}</span><ChevronRight size={18}/></button>
        {currentTopic.vocabulary?.length>0 && <details className="mb-glossary"><summary><BookOpen size={20}/><span>{tr('この論題の単語帳','Topic vocabulary')}</span><ChevronDown size={18}/></summary><dl>{currentTopic.vocabulary.map((v,i)=><div key={i}><dt>{v.word}</dt><dd>{v.meaning}</dd></div>)}</dl></details>}
      </div>
    </div>}
  </section>;
}
