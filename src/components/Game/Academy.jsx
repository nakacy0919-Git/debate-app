import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Lightbulb, Trophy } from 'lucide-react';
import { academyQuestions } from '../../data/academy';
import { shuffle } from '../../utils/debateData';
export function Academy({ langMode, onClose, onContinue, onLive }) {
  const ja = langMode==='ja', tr=(j,e)=>ja?j:e;
  const [queue,setQueue]=useState(()=>academyQuestions.map((_,i)=>i));
  const [optionOrder,setOptionOrder]=useState(()=>academyQuestions.map(()=>shuffle([0,1,2])));
  const [index,setIndex]=useState(0);
  const [choice,setChoice]=useState(null);
  const [missed,setMissed]=useState([]);
  const done=index>=queue.length;
  const q=academyQuestions[queue[index]];
  const next=()=>{if(choice!==q[6]) setMissed(prev=>[...prev,queue[index]]);setChoice(null);setIndex(i=>i+1);};
  const retry=()=>{setQueue([...missed]);setOptionOrder(academyQuestions.map(()=>shuffle([0,1,2])));setIndex(0);setMissed([]);setChoice(null);};
  return <main className="h-[100dvh] overflow-y-auto bg-slate-950 text-white px-4 py-6 md:py-10">
    <div className="max-w-2xl mx-auto">
      <header className="flex justify-between items-center mb-6"><button onClick={onClose} className="flex gap-2 text-slate-300 items-center"><ArrowLeft size={20}/>{tr('ホーム','Home')}</button><span className="font-bold text-cyan-300">{tr('ディベート入門','Debate academy')}</span></header>
      {done?<section className="rounded-2xl border border-cyan-500/30 bg-slate-900 p-6 space-y-5"><Trophy className="text-amber-300 w-12 h-12"/><h1 className="text-3xl font-black">{tr('ミッション完了！','Mission complete!')}</h1>
        <p className="text-xl">{queue.length-missed.length} / {queue.length} {tr('正解','correct')}</p>
        <p className="text-slate-300">{missed.length?tr('間違えた問題をもう一度解いて、理解を深めよう。','Retry the questions you missed.'):tr('次はカードで論理を組み立て、自分の言葉で話してみよう。','Next, build an argument with cards or speak in your own words.')}</p>
        {missed.length>0&&<button className="w-full rounded-xl bg-cyan-400 text-slate-950 p-4 font-bold" onClick={retry}>{tr('間違えた問題だけ復習','Retry missed questions')}</button>}
        <button className="w-full rounded-xl border border-cyan-400 p-4 font-bold" onClick={onContinue}>{tr('AREA バトルへ','Continue to AREA battle')}</button><button className="w-full rounded-xl border border-white/20 p-4 font-bold" onClick={onLive}>{tr('実践ディベートへ','Live debate')}</button>
      </section>:<>
        <div className="flex justify-between text-sm text-slate-300"><span>{ja?q[0]:q[1]}</span><span>{index+1} / {queue.length}</span></div>
        <progress aria-label={tr('進捗','Progress')} className="w-full h-2 accent-cyan-400 mb-6" value={index} max={queue.length}/>
        <section className="rounded-2xl p-5 md:p-7 border border-white/15 bg-slate-900"><h1 className="text-2xl md:text-3xl font-black leading-relaxed mb-6">{ja?q[2]:q[3]}</h1>
          <div className="space-y-3">{optionOrder[queue[index]].map((i,displayIndex)=><button key={i} disabled={choice!==null} onClick={()=>setChoice(i)} className={'w-full text-left rounded-xl border p-4 text-lg font-semibold '+(choice!==null&&i===q[6]?'bg-emerald-950 border-emerald-400':choice===i?'bg-rose-950 border-rose-400':'bg-slate-800 border-white/15 hover:border-cyan-300')}><span className="text-slate-400 mr-3">{String.fromCharCode(65+displayIndex)}</span>{(ja?q[4]:q[5])[i]}</button>)}</div>
          {choice!==null&&<div aria-live="polite" className="mt-5 rounded-xl bg-slate-800 p-4"><div className="flex items-center gap-2 text-cyan-200 font-bold">{choice===q[6]?<CheckCircle2/>:<Lightbulb/>}{choice===q[6]?tr('正解！','Correct!'):tr('次に活かそう','Good learning opportunity')}</div><p className="mt-2 leading-relaxed">{ja?q[7]:q[8]}</p><button onClick={next} className="mt-4 w-full rounded-xl bg-cyan-400 text-slate-950 p-3 font-black">{index+1===queue.length?tr('結果へ','See results'):tr('次の問題','Next question')}</button></div>}
        </section>
      </>}
    </div>
  </main>;
}
