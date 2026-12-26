import { useEffect, useState } from 'react';
import { ArrowLeft, Clock, Mic, Play, Pause } from 'lucide-react';
const phases = [
  ['準備','Preparation',120,'両側の主張・理由・根拠を準備する。','Both sides prepare claims, reasons and evidence.'],
  ['肯定側 立論','Affirmative opening',60,'論題を定義し、主張・理由・具体例を示す。','Define the motion and give a claim, reason and example.'],
  ['否定側 立論','Negative opening',60,'否定側の立場と理由を示す。','Present the negative position and reasons.'],
  ['否定側から質問','Negative questions',45,'肯定側の主張について確認する。','Clarify the affirmative claims.'],
  ['肯定側から質問','Affirmative questions',45,'否定側の主張について確認する。','Clarify the negative claims.'],
  ['否定側 反論','Negative rebuttal',60,'相手の主張・証拠・論理の弱点に答える。','Address weaknesses in the other side’s claims, evidence or reasoning.'],
  ['肯定側 反論','Affirmative rebuttal',60,'相手の反論に答え、論点を比較する。','Respond to objections and compare issues.'],
  ['否定側 最終弁論','Negative closing',45,'重要な争点と比較をまとめる。新しい争点は出さない。','Summarize the key clashes and comparisons. No new issues.'],
  ['肯定側 最終弁論','Affirmative closing',45,'重要な争点と比較をまとめる。新しい争点は出さない。','Summarize the key clashes and comparisons. No new issues.'],
];
const criteria=[['主張と論理','Claim & logic'],['根拠の質と関連性','Evidence & relevance'],['質疑・反論','Questions & rebuttal'],['争点の比較','Weighing issues'],['ルール・相互尊重','Rules & respect']];
export function LiveDebate({topics,langMode,onClose}) {
  const ja=langMode==='ja',tr=(j,e)=>ja?j:e;
  const [topic,setTopic]=useState(topics[0].id);
  const [started,setStarted]=useState(false);
  const [phase,setPhase]=useState(0);
  const [seconds,setSeconds]=useState(phases[0][2]);
  const [deadline,setDeadline]=useState(null);
  const [notes,setNotes]=useState(['','']);
  const [ratings,setRatings]=useState([Array(5).fill(null),Array(5).fill(null)]);
  const [reason,setReason]=useState('');
  const done=phase===phases.length;
  useEffect(()=>{if(deadline===null)return;const tick=()=>{const remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));setSeconds(remaining);if(remaining===0)setDeadline(null);};tick();const t=setInterval(tick,200);return()=>clearInterval(t);},[deadline]);
  const next=()=>{setDeadline(null);setPhase(i=>i+1);setSeconds(phases[phase+1]?.[2]||0);};
  const active=topics.find(t=>t.id===topic);
  const complete=ratings.every(side=>side.every(v=>v!==null))&&reason.trim().length>0;
  const totals=ratings.map(s=>s.reduce((sum,v)=>sum+(v||0),0));
  return <main className="h-[100dvh] overflow-y-auto bg-slate-950 text-white px-4 py-6">
    <div className="max-w-4xl mx-auto space-y-5">
      <header className="flex justify-between items-center"><button onClick={onClose} className="flex items-center gap-2 text-slate-300"><ArrowLeft size={20}/>{tr('ホーム','Home')}</button><span className="font-bold text-emerald-300">{tr('実践ディベート','Live debate')}</span></header>
      {!started?<section className="bg-slate-900 rounded-2xl border border-white/15 p-6 space-y-5"><Mic className="text-emerald-300" size={38}/><h1 className="text-3xl font-black">{tr('自分の言葉で話そう','Debate in your own words')}</h1><p className="text-slate-300">{tr('1台の端末を共有して進行します。肯定側・否定側・審判を決めましょう。簡易授業形式です（大会ルールではありません）。','Share one device. Assign affirmative, negative and judge roles. This is a simplified classroom format, not a tournament rule set.')}</p>
        <label className="grid gap-2 font-bold">{tr('論題','Motion')}<select className="bg-slate-800 p-3 rounded-xl min-w-0 max-w-full" value={topic} onChange={e=>setTopic(e.target.value)}>{topics.map(t=><option key={t.id} value={t.id}>{ja?t.titleJP:t.title}</option>)}</select></label>
        <button onClick={()=>setStarted(true)} className="w-full bg-emerald-400 text-slate-950 p-4 rounded-xl font-black">{tr('準備を始める','Begin preparation')}</button></section>:<>
        <h1 className="text-xl md:text-3xl font-black">{ja?active.titleJP:active.title}</h1>
        {!done?<div className="grid gap-4 md:grid-cols-2">
          <section className="bg-slate-900 rounded-2xl border border-white/15 p-5">
            <div className="text-emerald-300 flex gap-2 items-center"><Clock size={18}/>{phase+1} / {phases.length}</div>
            <h2 className="text-2xl font-bold mt-2">{ja?phases[phase][0]:phases[phase][1]}</h2>
            <p className="text-slate-300 mt-2">{ja?phases[phase][3]:phases[phase][4]}</p>
            <p aria-live={seconds===0?'polite':'off'} className="text-center text-6xl font-black tabular-nums my-6">{Math.floor(seconds/60)}:{String(seconds%60).padStart(2,'0')}</p>
            <div className="flex gap-2"><button className="flex-1 bg-emerald-400 text-slate-950 rounded-lg p-3 font-bold" disabled={seconds===0} onClick={()=>setDeadline(deadline===null?Date.now()+seconds*1000:null)}>{deadline===null?<Play className="inline" size={16}/>:<Pause className="inline" size={16}/>} {deadline===null?tr('開始','Start'):tr('停止','Pause')}</button><button className="bg-slate-700 rounded-lg p-3" onClick={()=>{setDeadline(null);setSeconds(phases[phase][2]);}}>{tr('リセット','Reset')}</button></div>
            {seconds===0&&<p className="text-amber-300 mt-3">{tr('時間終了。次の段階へ。','Time is up. Move to the next phase.')}</p>}
            <button onClick={next} className="w-full border border-emerald-400 rounded-lg p-3 mt-4 font-bold">{tr('次の段階へ','Next phase')} →</button>
          </section>
          <section className="space-y-3">{notes.map((v,i)=><label key={i} className="block bg-slate-900 rounded-xl p-4 font-bold">{i===0?tr('肯定側メモ','Affirmative notes'):tr('否定側メモ','Negative notes')}<textarea className="w-full mt-2 p-3 min-h-28 bg-slate-800 rounded-lg font-normal" value={v} maxLength={3000} onChange={e=>setNotes(prev=>prev.map((n,j)=>i===j?e.target.value:n))} placeholder={tr('主張・根拠・出典・反論','Claims, evidence, sources, rebuttals')}/></label>)}</section>
        </div>:<section className="bg-slate-900 rounded-xl p-5 space-y-4"><h2 className="text-2xl font-black">{tr('審判の評価','Judge’s rubric')}</h2><p className="text-slate-300">{tr('各項目を1〜5点で評価（1=改善が必要、5=非常に明確）。個人的な賛否ではなく実際の発言を評価。','Rate each criterion from 1 (needs improvement) to 5 (excellent). Evaluate what was said, not your own opinion.')}</p>
          <div className="grid grid-cols-[minmax(0,1fr)_52px_52px] sm:grid-cols-[minmax(0,1fr)_70px_70px] gap-3 items-center"><span></span><span className="text-cyan-300 text-center">{tr('肯定','AFF')}</span><span className="text-rose-300 text-center">{tr('否定','NEG')}</span>{criteria.map((c,i)=><div key={i} className="contents"><span className="font-medium">{ja?c[0]:c[1]}</span>{ratings.map((side,s)=><select key={s} aria-label={(ja?c[0]:c[1])+(s===0?tr(' 肯定',' affirmative'):tr(' 否定',' negative'))} className="bg-slate-800 rounded p-2 text-center min-w-0 w-full" value={side[i]??''} onChange={e=>setRatings(prev=>prev.map((a,j)=>j===s?a.map((v,k)=>k===i?(e.target.value?Number(e.target.value):null):v):a))}><option value="">—</option>{[1,2,3,4,5].map(n=><option key={n}>{n}</option>)}</select>)}</div>)}</div>
          <label className="grid gap-2 font-bold">{tr('判定理由と改善点','Decision and feedback')}<textarea className="bg-slate-800 rounded p-3" value={reason} maxLength={3000} onChange={e=>setReason(e.target.value)} rows={4}/></label>
          {complete?<div className="rounded-xl border border-emerald-400 p-4"><p className="text-xl font-bold">{totals[0]} / 25 · {totals[1]} / 25</p><p>{totals[0]===totals[1]?tr('同点','Tie'):totals[0]>totals[1]?tr('肯定側が優位','Affirmative leads'):tr('否定側が優位','Negative leads')}</p><p className="text-sm text-slate-300">{tr('学習用ルーブリックの結果。最後に互いの改善点を共有しよう。','Classroom rubric result. Share feedback with both teams.')}</p></div>:<p className="text-slate-400">{tr('両側の全項目と判定理由を入力すると結果が表示されます。','Complete both sides and the feedback to see the result.')}</p>}
        </section>}
      </>}
    </div>
  </main>;
}
