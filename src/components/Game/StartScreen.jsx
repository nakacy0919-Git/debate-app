import { BookOpen, BrainCircuit, ChevronRight, GraduationCap, Mic, ShieldCheck, Swords, Volume2, Settings2, Trophy } from 'lucide-react';
import { useState } from 'react';
import { DIFFICULTIES } from '../../constants';

export function StartScreen({ game, playSound, onAcademy, onLive, openBattle, clearOpenBattle }) {
  const [advanced, setAdvanced] = useState(false);
  const [recordKey,setRecordKey]=useState(null);
  const currentKey=[game.selectedTopicId,game.difficulty,game.userStance,game.gameMode,game.timerEnabled,game.battleRounds,game.imageMatchEnabled].join(":");
  const [configuring, setConfiguring] = useState(false);
  const configure = configuring || openBattle;
  const setConfigure = value => { setConfiguring(value); if (!value) clearOpenBattle(); };
  if (game.gameState !== 'start' || game.isDrillMode) return null;
  const ja = game.langMode === 'ja';
  const tr = (j,e) => ja ? j : e;
  const selectMode = mode => {
    playSound('click');
    game.setGameMode(mode);
    game.setSelectedTopicId(game.selectedTopicId || game.topics[0].id);
    game.setUserStance('affirmative');
    game.setDifficulty('easy');
    game.setTimerEnabled(false);
    game.setImageMatchEnabled(false);
    game.setBattleRounds(1);
    setConfigure(true);
  };
  const button = 'rounded-xl border border-white/15 bg-slate-800/90 px-4 py-3 font-semibold hover:bg-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400';
  return <main className="absolute inset-0 z-50 overflow-y-auto bg-slate-950/35">
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-5 md:py-10">
      <header className="flex items-center justify-between gap-2 mb-5 md:mb-7">
        <button onClick={() => { setConfigure(false); game.goHome(); }} className="flex items-center gap-2 text-left font-black text-sm sm:text-xl md:text-2xl tracking-tight whitespace-nowrap"><Swords className="text-cyan-300 shrink-0" size={19}/> DEBATE BATTLE</button>
        <div className="flex items-center gap-2">
          <button className={button + ' text-xs md:text-sm'} onClick={() => game.setLangMode(ja?'en':'ja')}>{ja?'English':'日本語'}</button>
          <button className={button} aria-label={tr('効果音切り替え','Toggle sound')} aria-pressed={game.sfxEnabled} onClick={() => game.setSfxEnabled(!game.sfxEnabled)}><Volume2 size={18} className={game.sfxEnabled?'text-cyan-300':'text-slate-500'}/></button>
        </div>
      </header>
      {!configure ? <>
        <section className="mb-7 md:mb-10">
          <p className="text-cyan-300 font-semibold mb-2">DISCOVER · PRACTICE · DEBATE</p>
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-black leading-tight mb-4">{tr('考える力を、','Build your argument.')}<br/><span className="text-cyan-300">{tr('ゲームから。','Find your voice.')}</span></h1>
          <p className="text-slate-300 max-w-xl leading-relaxed">{tr('ルールを知り、理由をつなぎ、相手の意見に答える。最後は自分の言葉でディベートに挑戦しよう。','Learn the rules, connect reasons, respond to the other side, then debate in your own words.')}</p>
        </section>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {Icon:GraduationCap, tag:tr('はじめての人におすすめ','Start here'), title:tr('ディベート入門','Debate academy'), desc:tr('クイズでルールと論理を学ぶ。時間制限なし、何度でも挑戦。','Learn rules and logic with feedback. No timer or health penalty.'), go:onAcademy, color:'border-cyan-400/70 bg-gradient-to-br from-cyan-950 to-slate-900', action:tr('入門ゲームへ','Start learning')},
            {Icon:Swords, tag:tr('カードゲーム','Card game'),title:tr('AREA バトル','AREA battle'),desc:tr('主張→理由→具体例→結論。相手の質問・反論に答える。','Build an argument and respond to questions and objections.'),go:()=>selectMode('area'),color:'border-violet-500/50 bg-slate-900/90',action:tr('バトル設定','Set up battle')},
            {Icon:Mic,tag:tr('実践','Live practice'),title:tr('実践ディベート','Live debate'),desc:tr('2人・チームで話す練習。進行タイマーと評価シート。','Speak with a partner or team using a phase timer and rubric.'),go:onLive,color:'border-emerald-500/50 bg-slate-900/90',action:tr('実践へ','Start live debate')}
          ].map((item)=><button key={item.title} onClick={item.go} className={'text-left border rounded-2xl p-4 md:p-6 min-h-[136px] md:min-h-52 flex flex-col gap-3 hover:-translate-y-0.5 transition-transform focus-visible:outline focus-visible:outline-cyan-400 '+item.color}>
            <div className="flex items-center gap-3"><item.Icon className="w-8 h-8 text-cyan-300"/><span className="text-xs font-semibold text-slate-300">{item.tag}</span></div>
            <h2 className="text-xl md:text-2xl font-black">{item.title}</h2><p className="text-sm leading-relaxed text-slate-300 flex-1">{item.desc}</p>
            <div className="flex items-center justify-between font-bold text-cyan-200">{item.action}<ChevronRight size={20}/></div>
          </button>)}
        </div>
        <div className="mt-5 grid grid-cols-2 md:grid-cols-4 gap-2">
          <button className={button} onClick={()=>selectMode('logic_link')}><BrainCircuit className="inline mr-2" size={18}/>{tr('論理リンク','Logic link')}</button>
          <button className={button} onClick={()=>selectMode('review')}><BookOpen className="inline mr-2" size={18}/>{tr('論点を学ぶ','Study arguments')}</button>
          <button className={button} onClick={()=>game.setIsDrillMode(true)}>{tr('英単語クイズ','Vocab quiz')}</button>
          <button className={button} onClick={()=>game.setShowRules(true)}>{tr('ルールブック','Rulebook')}</button>
        </div>
        <p className="mt-5 text-sm text-slate-400 flex gap-2 items-center"><ShieldCheck size={18}/>{tr('名前や所在地の登録は不要。記録はこの端末にのみ保存されます。','No name or location required. Records stay on this device.')}</p>
      </>:<section className="max-w-3xl mx-auto bg-slate-900/90 border border-white/15 rounded-2xl p-4 md:p-7">
        <button className="text-cyan-300 font-semibold mb-4" onClick={()=>setConfigure(false)}>← {tr('学習メニュー','Learning menu')}</button>
        <h1 className="text-2xl font-black mb-3">{game.gameMode==='review'?tr('論点を学ぶ','Study arguments'):game.gameMode==='logic_link'?tr('論理リンク','Logic link'):tr('AREA バトルの準備','Set up AREA battle')}</h1>
        <p className="text-sm text-slate-400 mb-4">{tr('収録された例文は練習用です。実際の試合では、数字や事実の出典を調べて使いましょう。','These are training examples; verify evidence and sources before using factual claims in a real debate.')}</p>
        <div className="grid gap-4">
          <label className="grid gap-2 font-semibold">{tr('論題','Motion')}<select className={button+' w-full min-w-0 max-w-full'} value={game.selectedTopicId||''} onChange={e=>game.setSelectedTopicId(e.target.value)}>{game.topics.map(t=><option key={t.id} value={t.id}>{ja?t.titleJP:t.title}</option>)}</select></label>
          {game.gameMode!=='review' && <fieldset><legend className="mb-2 font-semibold">{tr('担当する立場（個人的な意見とは別）','Assigned side (not your personal opinion)')}</legend><div className="grid grid-cols-2 gap-2">{['affirmative','negative'].map((s,i)=><button key={s} aria-pressed={game.userStance===s} className={button+(game.userStance===s?' !border-cyan-300 !bg-cyan-950':'')} onClick={()=>game.setUserStance(s)}>{i===0?tr('肯定側','Affirmative'):tr('否定側','Negative')}</button>)}</div></fieldset>}
          <fieldset><legend className="mb-2 font-semibold">{tr('言語の難易度','Language level')}</legend><div className="grid grid-cols-3 gap-2">{Object.keys(DIFFICULTIES).map(d=><button key={d} aria-pressed={game.difficulty===d} className={button+(game.difficulty===d?' !border-cyan-300 !bg-cyan-950':'')} onClick={()=>game.setDifficulty(d)}>{DIFFICULTIES[d].label}</button>)}</div></fieldset>
          {game.gameMode!=='review' && <><button className="text-left text-slate-300 flex items-center gap-2" aria-expanded={advanced} onClick={()=>setAdvanced(!advanced)}><Settings2 size={18}/>{tr('チャレンジ設定','Challenge settings')}</button>
          {advanced && <div className="grid gap-3 border border-white/10 rounded-xl p-4">
            <label className="flex gap-2 items-center"><input type="checkbox" checked={game.timerEnabled} onChange={e=>game.setTimerEnabled(e.target.checked)}/>{tr('時間制限・HPチャレンジ（10秒ごと、誤答でHP減少）','Timed HP challenge (time and mistakes cost HP)')}</label>
            <label className="flex gap-2 items-center"><input type="checkbox" checked={game.imageMatchEnabled} onChange={e=>game.setImageMatchEnabled(e.target.checked)}/>{tr('イラスト理解クイズ','Illustration comprehension quiz')}</label>
            {game.gameMode==='area' && <label className="flex gap-3 items-center">{tr('質疑・反論の回数','Question / rebuttal rounds')}<select className={button} value={game.battleRounds} onChange={e=>game.setBattleRounds(Number(e.target.value))}>{[1,2,3].map(n=><option key={n}>{n}</option>)}</select></label>}
          </div>}</>}
          <button disabled={!game.canStart} className="bg-cyan-400 text-slate-950 rounded-xl py-4 font-black text-lg disabled:opacity-50" onClick={()=>{setConfigure(false);game.initGame();}}>{tr('スタート','Start')} <ChevronRight className="inline" size={20}/></button>
          <button className={button} onClick={()=>{game.setShowRules(true)}}>{tr('ルールを確認','Review the rules')}</button>
          {game.gameMode!=='review' && <button className={button} onClick={()=>{game.fetchLeaderboard();setRecordKey(currentKey);}}><Trophy className="inline mr-2" size={18}/>{tr('この設定での端末内記録','Local records for these settings')}</button>}
          {recordKey===currentKey && game.leaderboard.length>0 && <ol className="text-slate-300 space-y-1">{game.leaderboard.map((r,i)=><li key={r.id}>{i+1}. {r.score.toLocaleString()} pts · {r.date}</li>)}</ol>}
        </div>
      </section>}
    </div>
  </main>;
}
