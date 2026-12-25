import { useEffect, useMemo, useRef, useState } from 'react';
import type { Portfolio, Scenario } from '../domain/model';
import { eligible, simulate } from '../domain/simulation';
import { preview } from '../domain/state';
import { recommend } from '../domain/ranking';
import { projectMetrics } from '../domain/calculations';
import { capacityBalance } from '../domain/riskIntelligence';
import { compareChange } from '../domain/comparison';
import { Badge, Icon, Panel, Stat } from './components';
import { num, money, plural } from './format';
import { Confirm } from './confirm';
type Destination='Overview'|'Decision History'|'Decision Simulator';
type Success={scenario:Scenario;before:number|null;after:number|null;spendBefore:number|null;spendAfter:number|null;donorBefore:number|null;donorAfter:number|null;newRisks:number};
export function Simulator({p,initial,onDecide,onNavigate}:{p:Portfolio;initial:{recipient:string;donor?:string;workers?:string[]};onDecide:(s:Scenario,o:'approved'|'discarded',rationale?:string)=>boolean;onNavigate:(d:Destination)=>void}) {
 const [recipient,setRecipient]=useState(initial.recipient || p.projects[0]?.id || '');
 const [donor,setDonor]=useState(initial.donor??p.projects.find(x=>eligible(p,x.id,recipient).length)?.id??'');
 const [workers,setWorkers]=useState<string[]>(initial.workers??[]);
 const [base,setBase]=useState<Portfolio|null>(null),[scenario,setScenario]=useState<Scenario|null>(null);
 const [confirm,setConfirm]=useState(false),[notice,setNotice]=useState(''),[rationale,setRationale]=useState('');
 const [success,setSuccess]=useState<Success|null>(null);
 const heading=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{
  if(notice!=='Scenario discarded. Allocations remain unchanged.')return;
  const timer=window.setTimeout(()=>setNotice(''),5000);
  return ()=>window.clearTimeout(timer);
 },[notice]);
 const rec=useMemo(()=>recipient?recommend(p,recipient)[0]:null,[p,recipient]);
 const options=p.projects.filter(x=>x.id!==recipient), available=eligible(p,donor,recipient);
 const stale=scenario!==null && (scenario.revision!==p.revision || base!==p);
 const result=useMemo(()=>{if(!scenario||stale)return null;try{return simulate(p,scenario.donor,scenario.recipient,scenario.workerIds);}catch{return null;}},[p,scenario,stale]);
 useEffect(()=>{
  if(!scenario||!heading.current)return;
  heading.current.focus({preventScroll:true});
  heading.current.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 },[scenario]);
 const newRisks=result?Object.keys(result.after).filter(id=>result.before[id].delay===0 && (result.after[id].delay??Infinity)>0).length:0;
 const delta=result?compareChange(result.portfolioBefore.delay,result.portfolioAfter.delay,'lower'):null;
 const cost=result?compareChange(result.portfolioBefore.spend,result.portfolioAfter.spend,'lower'):null;
 const changeText=(d:number|null,unit:string)=>d===null?'Unavailable':d===0?'No change':(d>0?'+':'')+num(d)+' '+unit;
 function changeRecipient(id:string) {setRecipient(id);setDonor(p.projects.find(x=>eligible(p,x.id,id).length)?.id??'');setWorkers([]);setScenario(null);setNotice('');setSuccess(null);}
 function run(d=donor,ids=workers) {
  try {setScenario(preview(p,d,recipient,ids,crypto.randomUUID()));setBase(p);setNotice('');setSuccess(null);setRationale('');}
  catch(e){setNotice(e instanceof Error?e.message:'Invalid transfer');}
 }
 function useRecommendation() {if(!rec?.donor)return;setDonor(rec.donor);setWorkers(rec.workerIds);run(rec.donor,rec.workerIds);}
 function finish(outcome:'approved'|'discarded') {
  if(!scenario||!result||stale)return;
  if(onDecide(scenario,outcome,rationale)) {
   if(outcome==='approved')setSuccess({scenario,before:result.portfolioBefore.delay,after:result.portfolioAfter.delay,spendBefore:result.portfolioBefore.spend,spendAfter:result.portfolioAfter.spend,donorBefore:result.before[scenario.donor].days,donorAfter:result.after[scenario.donor].days,newRisks});
   else setNotice('Scenario discarded. Allocations remain unchanged.');
   setScenario(null);setWorkers([]);setRationale('');
  } else setNotice('Decision could not be saved. Reload and create a fresh preview.');
  setConfirm(false);
 }
 function summary(id:string) {
  const m=capacityBalance(p,id),forecast=projectMetrics(p,id);const count=p.allocations.filter(a=>a.projectId===id).length;
  return <div className="config-summary"><b>{id}</b><small>{plural(count,'worker')} · {num(m.available)} available / {num(m.required)} required units/day</small><small>{m.surplus===null?'Requirement unavailable':num(m.shortfall||m.surplus)+(m.shortfall?' shortfall':' surplus')} units/day</small><small>Projected delay · {num(forecast.delay)} d</small></div>;
 }
 return <>
 <div className="intro"><div className="eyebrow">DECISION WORKSPACE</div><h1>Decision simulator</h1><p>Evaluate a workforce transfer across the portfolio before applying it.</p></div>
 {notice&&<p className="notice" role="status">{notice}</p>}
 {success&&<section className="panel success-panel" role="status"><Badge tone="good">APPROVED</Badge><h2>Allocation updated and decision saved</h2>
 <p>{success.scenario.workerIds.join(', ')} · {success.scenario.donor} → {success.scenario.recipient}</p>
 <p>Projected portfolio delay {num(success.before)} → {num(success.after)} days · Forecast expenditure {money(success.spendBefore)} → {money(success.spendAfter)}</p>
 <p>Donor duration {num(success.donorBefore)} → {num(success.donorAfter)} working days · {plural(success.newRisks,'new delivery risk')}</p>
 <div className="panel-actions"><button onClick={()=>onNavigate('Overview')}>Updated overview</button><button onClick={()=>onNavigate('Decision History')}>Decision history</button><button onClick={()=>{setSuccess(null);setScenario(null);}}>New simulation</button></div></section>}
 <Panel title="Configure intervention" subtitle="Select projects and eligible workers for a transfer.">
 <div className="form-grid"><div><label>Receiving project<select value={recipient} onChange={e=>changeRecipient(e.target.value)}>{p.projects.map(x=><option key={x.id}>{x.id}</option>)}</select></label>{recipient&&summary(recipient)}</div>
 <div><label>Donor project<select value={donor} onChange={e=>{setDonor(e.target.value);setWorkers([]);setScenario(null);setSuccess(null);}}><option value="">Select donor</option>{options.map(x=><option key={x.id}>{x.id}</option>)}</select></label>{donor&&options.some(x=>x.id===donor)&&summary(donor)}</div></div>
 <div className="section-label">Eligible workers <span>{plural(available.length,'available worker')}</span></div>
 {available.length?<div className="worker-picks">{available.map(w=><label className="pick" key={w.id}><input type="checkbox" checked={workers.includes(w.id)} onChange={e=>{setWorkers(e.target.checked?[...workers,w.id]:workers.filter(id=>id!==w.id));setScenario(null);}}/><span><b>{w.id}</b><small>{num(w.rate)} units/day · {money(w.hourlyCost)}/hr</small><small>{w.skills.join(', ')}</small></span></label>)}</div>:<p className="muted">No available workers in this donor have the required skill.</p>}
 <div className="panel-actions"><button className="primary" disabled={!workers.length||!available.length} onClick={()=>run()}>Preview transfer <Icon name="arrow" size={16}/></button></div></Panel>
 {rec&&<Panel title="Engine recommendation" action={rec.donor?<button onClick={useRecommendation}>Preview recommendation</button>:<Badge>Maintain allocation</Badge>}>
 <p>{rec.donor?rec.explanation.intervention+'. '+rec.explanation.evidence:'Maintain current allocations. No evaluated transfer improves the ranked portfolio outcomes for this recipient.'}</p>
 <details><summary>How PRISM calculated this recommendation</summary><p>{rec.explanation.benefit}. {rec.explanation.donor}. {rec.explanation.assumptions}.</p></details></Panel>}
 {stale&&<p className="notice" role="alert">This preview is stale. Create a new preview before deciding.</p>}
 {result&&scenario&&<>
 <section className="panel result-panel"><div className="panel-head"><div><Badge tone="warn">PREVIEW — no changes applied</Badge><h2 ref={heading} tabIndex={-1}>{scenario.donor} → {scenario.recipient}</h2><p>{plural(scenario.workerIds.length,'qualified worker')} · {scenario.workerIds.join(', ')}</p></div></div>
 <div className="outcome-grid"><Stat label="Projected portfolio delay" value={changeText(delta?.delta??null,'d')} detail={delta?.tone==='better'?'Projected reduction':delta?.tone==='worse'?'Projected increase':'Compared with baseline'} tone={delta?.tone==='better'?'text-good':delta?.tone==='worse'?'text-danger':''}/>
 <Stat label="Forecast expenditure change" value={cost?.delta==null?'Unavailable':changeText(cost.delta,'CU')} detail="Compared with baseline" tone={cost?.tone==='worse'?'text-danger':''}/>
 <Stat label="New delivery risks" value={newRisks} detail="Previously on-time projects"/></div>
 <p><b>Receiving impact</b> · {scenario.recipient} duration {num(result.before[scenario.recipient].days)} → {num(result.after[scenario.recipient].days)} working days.</p>
 <p><b>Donor trade-off</b> · {scenario.donor} duration {num(result.before[scenario.donor].days)} → {num(result.after[scenario.donor].days)} working days. Capacity decreases.</p>
 <div className="timeline" aria-label="Forecast duration comparison">{[scenario.recipient,scenario.donor].map(id=>{
  const b=result.before[id].days,a=result.after[id].days,max=Math.max(1,b??0,a??0);
  return <div key={id}><b>{id}</b>{([['Baseline',b],['Proposed',a]] as const).map(([label,n])=><div className="timeline-row" key={label}><span>{label}</span><div className={'bar-track '+(label==='Baseline'?'required':'')}><span style={{width:100*(n??0)/max+'%'}}/></div><span>{num(n)} d</span></div>)}</div>;
 })}</div>
 <div className="table-wrap"><table><thead><tr><th>Project / measure</th><th>Baseline</th><th>Proposed</th><th>Change</th></tr></thead><tbody>
 {[scenario.recipient,scenario.donor].flatMap(id=>(['capacity','days','delay'] as const).map(k=>{
 const b=result.before[id][k],a=result.after[id][k],c=compareChange(b,a,k==='capacity'?'neutral':'lower');
 return <tr key={id+k}><td>{id} · {k==='capacity'?'Capacity/day':k==='days'?'Duration':'Delay'}</td><td>{num(b)}</td><td>{num(a)}</td><td className={'change-'+c.tone}>{changeText(c.delta,k==='capacity'?'units/day':'d')}{c.percent!==null&&c.delta!==0?' ('+num(c.percent)+'%)':''} · {c.tone}</td></tr>;
 }))}
 <tr><td>Portfolio delay</td><td>{num(result.portfolioBefore.delay)}</td><td>{num(result.portfolioAfter.delay)}</td><td>{changeText(delta?.delta??null,'d')}</td></tr>
 <tr><td>Forecast expenditure</td><td>{money(result.portfolioBefore.spend)}</td><td>{money(result.portfolioAfter.spend)}</td><td>{changeText(cost?.delta??null,'CU')}</td></tr>
 </tbody></table></div>
 <details className="record"><summary>How PRISM calculated this recommendation</summary><p>Forecasts use constant productivity, weekdays and full-day labor billing. Quality effects are unknown. Candidate search is bounded and does not guarantee the global optimum.</p></details>
 <div className="panel-actions"><button onClick={()=>finish('discarded')}>Discard scenario</button><button className="primary" onClick={()=>setConfirm(true)}>Approve intervention</button></div>
 </section></>}
 {confirm&&result&&scenario&&<Confirm title="Confirm workforce transfer" action="Confirm transfer" onCancel={()=>setConfirm(false)} onConfirm={()=>finish('approved')}>
 <p><b>{scenario.donor} → {scenario.recipient}</b> · {plural(scenario.workerIds.length,'worker')}</p><p>Workers: {scenario.workerIds.join(', ')}</p>
 <p>Projected delay {num(result.portfolioBefore.delay)} → {num(result.portfolioAfter.delay)} days. Forecast expenditure {money(result.portfolioBefore.spend)} → {money(result.portfolioAfter.spend)}.</p>
 <p>Donor duration {num(result.before[scenario.donor].days)} → {num(result.after[scenario.donor].days)} days. {plural(newRisks,'new delivery risk')}.</p>
 <label>Optional decision rationale<textarea maxLength={500} value={rationale} onChange={e=>setRationale(e.target.value)}/></label>
 </Confirm>}
 </>;
}
