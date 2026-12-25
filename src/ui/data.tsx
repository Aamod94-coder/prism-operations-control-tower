import { useRef, useState } from 'react';
import { createImportSelection } from '../domain/importSelection';
import type { Portfolio } from '../domain/model';
import { importPortfolio } from '../domain/csv';
import { Badge, Panel } from './components';
import { money, num, timestampLabel, plural } from './format';
import { Confirm } from './confirm';
import projectsUrl from '../../samples/projects.csv?url';
import workersUrl from '../../samples/workers.csv?url';
import allocationsUrl from '../../samples/allocations.csv?url';
export function History({p}:{p:Portfolio}) {
 return <><div className="intro"><div className="eyebrow">DECISION RECORD</div><h1>Decision history</h1><p>Review decisions recorded in this local workspace.</p></div>
 <Panel title="Recorded decisions" subtitle={plural(p.history.length,'event')}>
 {!p.history.length&&<div className="empty">No decisions recorded yet. Preview and approve or discard a scenario to create a record.</div>}
 {[...p.history].reverse().map(d=><details className="record" key={d.scenario.id}><summary><span><b>{d.scenario.donor} → {d.scenario.recipient}</b><small>{timestampLabel(d.at)} · #{d.scenario.id.slice(0,8)}</small></span><span><Badge tone={d.outcome==='approved'?'good':'neutral'}>{d.outcome.toUpperCase()}</Badge> <span className="expand-label"><span className="when-closed">View details ▾</span><span className="when-open">Hide details ▴</span></span></span></summary>
 <div className="detail-grid"><div><small>Workers</small><b>{d.scenario.workerIds.join(', ')}</b></div><div><small>Forecast delay</small><b>{num(d.impact?.beforeDelay)} → {num(d.impact?.afterDelay)} d</b></div><div><small>Forecast expenditure</small><b>{money(d.impact?.beforeSpend)} → {money(d.impact?.afterSpend)}</b></div></div>
 <p>Decision ID · {d.scenario.id}</p>
 {(['recipient','donor'] as const).map(k=>d.impact?.[k]&&<p key={k}>{k==='recipient'?d.scenario.recipient:d.scenario.donor} · Forecast duration {num(d.impact[k]?.beforeDays)} → {num(d.impact[k]?.afterDays)} d · Delay {num(d.impact[k]?.beforeDelay)} → {num(d.impact[k]?.afterDelay)} d</p>)}
 {d.rationale&&<p><b>Participant rationale</b> · {d.rationale}</p>}
 {d.outcome==='discarded'&&<p className="muted">Proposed impact only. Allocations were unchanged.</p>}</details>)}
 </Panel></>;
}
export function DataManagement({p,onReplace,onReset}:{p:Portfolio;onReplace:(p:Portfolio)=>boolean;onReset:()=>void}) {
 const [selection]=useState(createImportSelection);
 const [errors,setErrors]=useState<string[]>([]),[candidate,setCandidate]=useState<Portfolio|null>(null),[confirm,setConfirm]=useState(false);
 const [,refresh]=useState(0);
 const version=useRef(0);
 const names=['Projects','Workers','Allocations'];
 async function read(i:number,file?:File) {
  const v=++version.current;
  setCandidate(null);setConfirm(false);setErrors([]);
  const pending=selection.select(i,file);
  refresh(n=>n+1);
  const error=await pending;
  if(error && v===version.current) setErrors([error]);
  refresh(n=>n+1);
 }
 function validate() {
  const texts=selection.contents();
  if(texts.some(t=>t===null)) return;
  const result=importPortfolio(texts[0]!,texts[1]!,texts[2]!,p.reference);
  setErrors(result.errors);setCandidate(result.portfolio??null);
 }
 return <><div className="intro"><div className="eyebrow">WORKSPACE DATA</div><h1>Data management</h1><p>Import fictional CSV data or restore the demonstration portfolio.</p></div>
 <Panel title="CSV import" subtitle="Select all three files. Validation runs locally before replacement.">
 <div className="sample-links">{[[projectsUrl,'projects.csv'],[workersUrl,'workers.csv'],[allocationsUrl,'allocations.csv']].map(([url,name])=><a href={url} download={name} key={name}>Download {name}</a>)}</div>
 <div className="form-grid">{names.map((n,i)=><label key={n}>{n} CSV<input type="file" accept=".csv,text/csv" onChange={e=>void read(i,e.target.files?.[0])}/></label>)}</div>
 <details className="record"><summary>Required columns</summary><p>Projects · id, total, completed, due, skill, budget, spent, targetDefect</p><p>Workers · id, skills (separate with |), rate, hourlyCost, available (true or false)</p><p>Allocations · workerId, projectId</p><p>Dates use YYYY-MM-DD. Imported quality observations are unavailable.</p></details>
 <div className="panel-actions"><button className="primary" disabled={selection.contents().some(t=>t===null)} onClick={validate}>Validate files</button></div>
 {errors.length>0&&<div className="error-box" role="alert">{errors.map((e,i)=><p key={i}>{e}</p>)}</div>}
 {candidate&&<div className="notice"><b>Import preview</b><p>{candidate.projects.length} projects · {candidate.workers.length} workers · {candidate.allocations.length} allocations</p><button onClick={()=>setConfirm(true)}>Replace workspace</button></div>}
 </Panel>
 <Panel title="Reset demonstration" subtitle="Restore the original synthetic data and clear decision history."><button onClick={onReset}>Reset demo data</button></Panel>
 {confirm&&<Confirm title="Replace workspace?" action="Confirm replacement" onCancel={()=>setConfirm(false)} onConfirm={()=>{if(onReplace(candidate!)){setCandidate(null);setConfirm(false);}}}><p>Current data and decision history will be replaced by the validated import.</p></Confirm>}
 </>;
}
