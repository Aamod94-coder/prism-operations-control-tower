import { useMemo, useState } from 'react';
import type { Portfolio, Scenario } from '../domain/model';
import { eligible, simulate } from '../domain/simulation';
import { preview } from '../domain/state';
import { recommend } from '../domain/ranking';
import { Badge, Icon, Panel, Stat, num, money } from './components';
import { Confirm } from './confirm';
export function Simulator({p,initial,onDecide}:{p:Portfolio;initial:{recipient:string;donor?:string;workers?:string[]};onDecide:(s:Scenario,o:'approved'|'discarded')=>boolean}) {
 const [recipient,setRecipient]=useState(initial.recipient || p.projects[0]?.id || '');
 const [donor,setDonor]=useState(initial.donor??p.projects.find(x=>eligible(p,x.id,recipient).length)?.id??'');
 const [workers,setWorkers]=useState<string[]>(initial.workers??[]);
 const [base,setBase]=useState<Portfolio|null>(null);
 const [scenario,setScenario]=useState<Scenario|null>(null),[confirm,setConfirm]=useState(false),[notice,setNotice]=useState('');
 const rec=useMemo(()=>recipient?recommend(p,recipient)[0]:null,[p,recipient]);
 const options=p.projects.filter(x=>x.id!==recipient);
 const available=eligible(p,donor,recipient);
 const stale=scenario!==null && (scenario.revision!==p.revision || base!==p);
 const result=useMemo(()=>{if(!scenario||stale)return null;try{return simulate(p,scenario.donor,scenario.recipient,scenario.workerIds);}catch{return null;}},[p,scenario,stale]);
 function changeRecipient(id:string) {setRecipient(id);setDonor(p.projects.find(x=>eligible(p,x.id,id).length)?.id??'');setWorkers([]);setScenario(null);setNotice('');}
 function run(d=donor,ids=workers) {
  try {setScenario(preview(p,d,recipient,ids,crypto.randomUUID()));setBase(p);setNotice('');}
  catch(e){setNotice(e instanceof Error?e.message:'Invalid transfer');}
 }
 function useRecommendation() {
  if(!rec?.donor)return;
  setDonor(rec.donor);setWorkers(rec.workerIds);run(rec.donor,rec.workerIds);
 }
 function finish(outcome:'approved'|'discarded') {
  if(!scenario)return;
  if(onDecide(scenario,outcome)) {setNotice(outcome==='approved'?'APPROVED — workforce allocation updated.':'Scenario discarded. Allocations remain unchanged.');setScenario(null);setWorkers([]);}
  else setNotice('Decision could not be saved. Check workspace status and create a fresh preview.');
  setConfirm(false);
 }
 return <>
 <div className="intro"><div className="eyebrow">DECISION WORKSPACE</div><h1>Decision simulator</h1><p>Evaluate a workforce transfer across the portfolio before applying it.</p></div>
 {notice&&<p className="notice" role="status">{notice}</p>}
 <Panel title="Configure intervention" subtitle="Select projects and eligible workers for a transfer.">
 <div className="form-grid"><label>Receiving project<select value={recipient} onChange={e=>changeRecipient(e.target.value)}>{p.projects.map(x=><option key={x.id}>{x.id}</option>)}</select></label>
 <label>Donor project<select value={donor} onChange={e=>{setDonor(e.target.value);setWorkers([]);setScenario(null);}}><option value="">Select donor</option>{options.map(x=><option key={x.id}>{x.id}</option>)}</select></label></div>
 <div className="section-label">Eligible workers <span>{available.length} available</span></div>
 {available.length?<div className="worker-picks">{available.map(w=><label className="pick" key={w.id}><input type="checkbox" checked={workers.includes(w.id)} onChange={e=>{setWorkers(e.target.checked?[...workers,w.id]:workers.filter(id=>id!==w.id));setScenario(null);}}/><span><b>{w.id}</b><small>{num(w.rate)} units/day · {money(w.hourlyCost)}/hr</small></span></label>)}</div>:<p className="muted">No available workers in this donor have the receiving project's required skill.</p>}
 <div className="panel-actions"><button className="primary" disabled={!workers.length||!available.length} onClick={()=>run()}>Preview transfer <Icon name="arrow" size={16}/></button></div>
 </Panel>
 {rec&&<Panel title="Engine recommendation" subtitle="Deterministic ranking of feasible transfers and no action." action={rec.donor?<button onClick={useRecommendation}>Preview recommendation</button>:<Badge>Maintain allocation</Badge>}>
 <p>{rec.explanation.intervention}. {rec.explanation.evidence}.</p><p className="muted">{rec.explanation.donor}. {rec.explanation.assumptions}.</p>
 </Panel>}
 {stale&&<p className="notice" role="alert">This preview is stale. Create a new preview before deciding.</p>}
 {result&&scenario&&<Panel title={scenario.donor+' → '+scenario.recipient} subtitle={scenario.workerIds.length+' qualified worker(s) · '+scenario.workerIds.join(', ')} action={<Badge tone="warn">PREVIEW — no changes applied</Badge>}>
 <div className="table-wrap"><table><thead><tr><th>Impact</th><th>Baseline</th><th>Proposed</th></tr></thead><tbody>
 {[scenario.recipient,scenario.donor].flatMap(id=>(['capacity','days','delay'] as const).map(k=><tr key={id+k}><td>{id} · {k==='capacity'?'Capacity / day':k==='days'?'Duration (days)':'Delay (days)'}</td><td>{num(result.before[id][k])}</td><td className={k==='capacity'?(id===scenario.donor?'text-warn':'text-good'):(result.after[id][k]??Infinity)>(result.before[id][k]??Infinity)?'text-danger':'text-good'}>{num(result.after[id][k])}</td></tr>))}
 <tr><td>Portfolio delay</td><td>{num(result.portfolioBefore.delay)} d</td><td>{num(result.portfolioAfter.delay)} d</td></tr>
 <tr><td>Forecast expenditure</td><td>{money(result.portfolioBefore.spend)}</td><td>{money(result.portfolioAfter.spend)}</td></tr>
 </tbody></table></div>
 <div className="detail-grid"><Stat label="New delivery risks" value={Object.keys(result.after).filter(id=>result.before[id].delay===0 && (result.after[id].delay??0)>0).length} detail="Projects newly delayed"/><Stat label="Receiving delay" value={num(result.before[scenario.recipient].delay)+' → '+num(result.after[scenario.recipient].delay)} detail="Working days"/><Stat label="Donor delay" value={num(result.before[scenario.donor].delay)+' → '+num(result.after[scenario.donor].delay)} detail="Working days"/></div>
 <p className="muted">Forecasts assume constant productivity, weekday working and full-day labor billing. Donor capacity decreases. Quality effects are unknown.</p>
 <div className="panel-actions"><button onClick={()=>finish('discarded')}>Discard scenario</button><button className="primary" onClick={()=>setConfirm(true)}>Approve intervention</button></div>
 </Panel>}
 {confirm&&<Confirm title="Approve workforce transfer?" action="Confirm approval" onCancel={()=>setConfirm(false)} onConfirm={()=>finish('approved')}><p>Apply {scenario?.workerIds.length} worker(s) from {scenario?.donor} to {scenario?.recipient}? The current allocation will change.</p></Confirm>}
 </>;
}
