import { useMemo, useState } from 'react';
import type { Portfolio } from '../domain/model';
import { portfolioMetrics } from '../domain/calculations';
import { recommend } from '../domain/ranking';
import { Badge, Icon, Panel, Stat, num, money } from './components';
export type OpenSim=(recipient:string,donor?:string,workers?:string[])=>void;
export function Risk({risks}:{risks:string[]}) {
 return risks.length ? <Badge tone={risks.includes('delivery')?'danger':'warn'}>{risks.includes('delivery')?'Delivery risk':risks.includes('quality')?'Quality risk':'Capacity gap'}</Badge> : <Badge tone="good">Healthy</Badge>;
}
export function Overview({p,open,inspect}:{p:Portfolio;open:OpenSim;inspect:(id:string)=>void}) {
 const m=useMemo(()=>portfolioMetrics(p),[p]);
 const ids=p.projects.map(x=>x.id).sort((a,b)=>(m.projects[b].delay??0)-(m.projects[a].delay??0) || m.projects[b].risks.length-m.projects[a].risks.length);
 const priority=ids.find(id=>m.projects[id].risks.length)??ids[0];
 const rec=useMemo(()=>priority?recommend(p,priority)[0]:null,[p,priority]);
 const completion=p.projects.reduce((s,x)=>s+x.total,0);
 const done=p.projects.reduce((s,x)=>s+x.completed,0);
 return <>
 <div className="intro"><div className="eyebrow">PORTFOLIO INTELLIGENCE</div><h1>Executive overview</h1><p>Predict risks. Simulate decisions. Measure outcomes.</p></div>
 <div className="stats">
 <Stat label="Active projects" value={num(p.projects.filter(x=>m.projects[x.id].remaining>0).length)} detail="Across portfolio"/>
 <Stat label="Projects at risk" value={num(Object.values(m.projects).filter(x=>x.risks.length).length)} detail="Delivery, quality or capacity" tone="text-danger"/>
 <Stat label="Portfolio completion" value={num(completion?100*done/completion:100)+'%'} detail="Work units completed"/>
 <Stat label="Forecast delay" value={num(m.delay)+' d'} detail="Total working project-days" tone="text-warn"/>
 </div>
 {priority && rec && <section className="priority">
 <div className="priority-icon"><Icon name="alert" size={22}/></div>
 <div className="priority-copy"><div className="eyebrow">OPERATIONAL PRIORITY</div>
 <h2>{priority} {m.projects[priority].risks.includes('delivery')?'faces a delivery risk':m.projects[priority].risks.length?'needs attention':'portfolio status'}</h2>
 <p>{num(m.projects[priority].capacity)} units/day available · {num(m.projects[priority].required)} required · {num(m.projects[priority].delay)} forecast delay days.</p>
 <div className="priority-note">{rec.donor ? <>Recommended <b>{rec.donor} → {priority}</b> · {rec.workerIds.length} qualified worker(s). {rec.explanation.evidence}. Donor capacity decreases.</> : 'No transfer ranks above the current allocation.'}</div>
 </div><button className="primary" onClick={()=>open(priority,rec.donor??undefined,rec.workerIds)}>{rec.donor?'Review simulation':'Explore scenarios'} <Icon name="arrow" size={17}/></button>
 </section>}
 <div className="overview-grid">
 <Panel title="Portfolio health" subtitle="Current workload and projected delivery by project">
 <div className="table-wrap"><table><thead><tr><th>Project</th><th>Progress</th><th>Due</th><th>Delay</th><th>Status</th><th><span className="sr">Action</span></th></tr></thead>
 <tbody>{p.projects.map(x=>{const a=m.projects[x.id];return <tr key={x.id}><td><button className="link strong" onClick={()=>inspect(x.id)}>{x.id}</button></td>
 <td><div className="progress"><span style={{width:a.completion+'%'}}/></div><small>{num(a.completion)}%</small></td>
 <td>{x.due.slice(5)}</td><td>{num(a.delay)} d</td><td><Risk risks={a.risks}/></td>
 <td><button className="icon-button" aria-label={'Simulate '+x.id} onClick={()=>open(x.id)}><Icon name="arrow" size={16}/></button></td></tr>;})}</tbody></table></div>
 </Panel>
 <Panel title="Capacity allocation" subtitle="Productive units per working day">
 <div className="bars">{p.projects.map(x=>{const a=m.projects[x.id];const max=Math.max(1,...Object.values(m.projects).map(v=>v.capacity));return <div className="bar-row" key={x.id}><div><b>{x.id}</b><span>{num(a.capacity)} u/day</span></div><div className="bar-track"><span style={{width:100*a.capacity/max+'%'}}/></div></div>;})}</div>
 </Panel>
 </div>
 <div className="footstats"><span>Assigned workers <b>{p.allocations.length} / {p.workers.length}</b></span><span>Forecast expenditure <b>{money(m.spend)}</b></span><span>Quality observations <b>{p.quality.length}</b></span></div>
 </>;
}
export function Projects({p,selected,setSelected,open}:{p:Portfolio;selected:string|null;setSelected:(id:string|null)=>void;open:OpenSim}) {
 const [search,setSearch]=useState(''),[filter,setFilter]=useState('all'),[sort,setSort]=useState('name');
 const m=portfolioMetrics(p); const project=p.projects.find(x=>x.id===selected);
 const list=p.projects.filter(x=>x.id.toLowerCase().includes(search.toLowerCase()) && (filter==='all'||m.projects[x.id].risks.includes(filter))).sort((a,b)=>sort==='delay'?(m.projects[b.id].delay??Infinity)-(m.projects[a.id].delay??Infinity):a.id.localeCompare(b.id));
 return <><div className="intro"><div className="eyebrow">PROJECT INTELLIGENCE</div><h1>Projects</h1><p>Inspect workload, delivery and financial exposure.</p></div>
 {project && <Panel title={project.id+' · Project detail'} action={<button onClick={()=>setSelected(null)}>Close detail</button>}>
 <div className="detail-grid">{Object.entries({'Remaining units':num(m.projects[project.id].remaining),'Capacity / day':num(m.projects[project.id].capacity),'Required / day':num(m.projects[project.id].required),'Gap / day':num(m.projects[project.id].shortfall),'Forecast finish':m.projects[project.id].finish??'Unavailable','Defect rate':num(m.projects[project.id].defectRate)+'%','Quality variance':num(m.projects[project.id].qualityVariance)+' pp','Budget used':num(m.projects[project.id].budgetUtilization)+'%','Forecast spend':money(m.projects[project.id].forecastSpend),'Assigned workers':String(p.allocations.filter(a=>a.projectId===project.id).length),'Risk factors':m.projects[project.id].risks.join(', ')||'None'}).map(([k,v])=><div key={k}><small>{k}</small><b>{v}</b></div>)}</div>
 <div className="panel-actions"><button className="primary" onClick={()=>open(project.id)}>Explore simulation <Icon name="arrow" size={16}/></button></div>
 </Panel>}
 <Panel title="Project portfolio"><div className="toolbar"><label>Search projects<input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Project name"/></label>
 <label>Risk filter<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All risks</option>{['delivery','quality','workforce'].map(v=><option key={v}>{v}</option>)}</select></label>
 <label>Sort<select value={sort} onChange={e=>setSort(e.target.value)}><option value="name">Name</option><option value="delay">Largest delay</option></select></label></div>
 <div className="table-wrap"><table><thead><tr><th>Project</th><th>Progress</th><th>Capacity</th><th>Defects</th><th>Due</th><th>Forecast</th><th>Status</th></tr></thead><tbody>
 {list.map(x=><tr key={x.id}><td><button className="link strong" onClick={()=>setSelected(x.id)}>{x.id}</button></td><td>{num(m.projects[x.id].completion)}%</td><td>{num(m.projects[x.id].capacity)}/day</td><td>{num(m.projects[x.id].defectRate)}%</td><td>{x.due}</td><td>{m.projects[x.id].finish??'Unavailable'}</td><td><Risk risks={m.projects[x.id].risks}/></td></tr>)}
 </tbody></table></div>{!list.length&&<p className="empty">No matching projects.</p>}</Panel></>;
}
export function Workforce({p}:{p:Portfolio}) {
 const [search,setSearch]=useState(''),[project,setProject]=useState('all'),[target,setTarget]=useState(p.projects[0]?.id??'');
 const skills=[...new Set(p.workers.flatMap(w=>w.skills))].sort();
 const list=p.workers.filter(w=>w.id.toLowerCase().includes(search.toLowerCase()) && (project==='all'||p.allocations.some(a=>a.workerId===w.id&&a.projectId===project)));
 const skill=p.projects.find(x=>x.id===target)?.skill;
 return <><div className="intro"><div className="eyebrow">WORKFORCE INTELLIGENCE</div><h1>Workforce</h1><p>Inspect assignments, qualifications and transfer eligibility.</p></div>
 <div className="stats"><Stat label="Total workers" value={p.workers.length} detail="Fictional workforce"/><Stat label="Assigned" value={p.allocations.length} detail="Current allocations"/><Stat label="Available" value={p.workers.filter(w=>w.available).length} detail="Available for work"/><Stat label="Qualifications" value={skills.length} detail={skills.join(' · ')}/></div>
 <Panel title="Worker roster"><div className="toolbar"><label>Search worker ID<input value={search} onChange={e=>setSearch(e.target.value)} placeholder="W001"/></label>
 <label>Assignment<select value={project} onChange={e=>setProject(e.target.value)}><option value="all">All projects</option>{p.projects.map(x=><option key={x.id}>{x.id}</option>)}</select></label>
 <label>Eligibility for<select value={target} onChange={e=>setTarget(e.target.value)}>{p.projects.map(x=><option key={x.id}>{x.id}</option>)}</select></label></div>
 <div className="table-wrap"><table><thead><tr><th>Worker</th><th>Assignment</th><th>Skills</th><th>Rate/day</th><th>Cost/hour</th><th>Transfer</th></tr></thead><tbody>
 {list.map(w=>{const a=p.allocations.find(a=>a.workerId===w.id); const reason=!w.available?'Unavailable':a?.projectId===target?'Already assigned':!a?'Unassigned':!w.skills.includes(skill??'')?'Missing skill':'Eligible';return <tr key={w.id}><td className="strong">{w.id}</td><td>{a?.projectId??'Unassigned'}</td><td>{w.skills.join(', ')}</td><td>{num(w.rate)}</td><td>{money(w.hourlyCost)}</td><td><Badge tone={reason==='Eligible'?'good':'neutral'}>{reason}</Badge></td></tr>;})}
 </tbody></table></div>{!list.length&&<p className="empty">No matching workers.</p>}</Panel></>;
}
