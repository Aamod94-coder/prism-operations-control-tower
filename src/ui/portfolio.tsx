import { useMemo, useState, useEffect, useRef } from 'react';
import type { Portfolio } from '../domain/model';
import { portfolioMetrics } from '../domain/calculations';
import { recommend } from '../domain/ranking';
import { capacityBalance, explainRisks, portfolioPriorities, type RiskKind } from '../domain/riskIntelligence';
import { Badge, Icon, Panel, Stat } from './components';
import { num, money, plural, dateLabel } from './format';
export type OpenSim=(recipient:string,donor?:string,workers?:string[])=>void;
type Inspect=(id:string,section?:RiskKind)=>void;
export function Risk({risks}:{risks:string[]}) {
 return risks.length ? <Badge tone={risks.includes('delivery')?'danger':'warn'}>{risks.map(x=>x==='workforce'?'Capacity':x[0].toUpperCase()+x.slice(1)).join(' · ')}</Badge> : <Badge tone="good">Healthy</Badge>;
}
export function Overview({p,open,inspect}:{p:Portfolio;open:OpenSim;inspect:Inspect}) {
 const m=useMemo(()=>portfolioMetrics(p),[p]);
 const insights=useMemo(()=>portfolioPriorities(p),[p]);
 const priority=insights[0];
 const rec=useMemo(()=>priority && (priority.kind==='delivery'||priority.kind==='capacity')?recommend(p,priority.project)[0]:null,[p,priority]);
 const transfer=rec?.donor?rec:null;
 const atRisk=new Set(insights.map(r=>r.project)).size;
 const total=p.projects.reduce((s,x)=>s+x.total,0), done=p.projects.reduce((s,x)=>s+x.completed,0);
 const counts=(['delivery','quality','capacity','financial'] as const).map(k=>[k,new Set(insights.filter(r=>r.kind===k).map(r=>r.project)).size] as const).filter(([,n])=>n);
 const recoverable=transfer && m.delay!==null && transfer.metrics.delay!==null?Math.max(0,m.delay-transfer.metrics.delay):null;
 return <>
 <div className="intro"><div className="eyebrow">PORTFOLIO INTELLIGENCE</div><h1>Executive overview</h1><p>Predict risks. Simulate decisions. Measure outcomes.</p></div>
 <div className="stats">
 <Stat label="Active projects" value={p.projects.filter(x=>m.projects[x.id].remaining>0).length} detail={plural(p.projects.length-atRisk,'healthy project')}/>
 <Stat label="Projects at risk" value={atRisk} detail={counts.map(([k,n])=>n+' '+k).join(' · ')||'No current risks'} tone={atRisk?'text-danger':'text-good'}/>
 <Stat label="Portfolio completion" value={num(total?100*done/total:100)+'%'} detail={num(done)+' / '+num(total)+' work units'}/>
 <Stat label="Forecast delay" value={m.delay===null?'Unavailable':num(m.delay)+' d'} detail={recoverable===null?'Working project-days':num(recoverable)+' d recoverable in recommended scenario'} tone={m.delay===null?'text-warn':m.delay>0?'text-danger':'text-good'}/>
 </div>
 <section className="priority"><div className="priority-icon"><Icon name={priority?'alert':'check'} size={22}/></div>
 <div className="priority-copy"><div className="eyebrow">OPERATIONAL PRIORITY</div>
 <h2>{priority?.title??'Portfolio is healthy'}</h2>
 <p>{priority?.evidence??'No material risks detected. No intervention is currently recommended.'}</p>
 {priority&&insights.filter(r=>r.project===priority.project && r.kind!==priority.kind).map(r=><p key={r.kind}><b>{r.kind} risk</b> · {r.evidence}</p>)}
 {priority&&<div className="priority-note">{transfer?<><b>{transfer.donor} → {priority.project}</b> · {plural(transfer.workerIds.length,'qualified worker')}. {transfer.explanation.evidence}. Donor capacity decreases.</>:<><b>Recommended action</b> · {priority.action}. {priority.benefit}. {priority.tradeoff}.</>}</div>}
 </div>
 {priority&&<button className="primary" onClick={()=>transfer?open(priority.project,transfer.donor!,transfer.workerIds):inspect(priority.project,priority.kind)}>{transfer?'Review recommended transfer':priority.kind==='quality'?'Review quality risk':priority.kind==='capacity'?'Inspect capacity shortage':priority.kind==='financial'?'Review financial exposure':'Inspect delivery risk'} <Icon name="arrow" size={16}/></button>}
 </section>
 <div className="overview-grid">
 <Panel title="Portfolio health" subtitle="Current workload and projected delivery by project">
 <div className="table-wrap"><table><thead><tr><th>Project</th><th>Progress</th><th>Due</th><th>Delay</th><th>Status</th><th><span className="sr">Action</span></th></tr></thead>
 <tbody>{p.projects.map(x=>{const a=m.projects[x.id];return <tr key={x.id}><td><button className="link strong" onClick={()=>inspect(x.id)}>{x.id}</button></td>
 <td><div className="progress"><span style={{width:a.completion+'%'}}/></div><small>{num(a.completion)}%</small></td><td>{dateLabel(x.due)}</td><td>{num(a.delay)} d</td>
 <td><Risk risks={insights.filter(r=>r.project===x.id).map(r=>r.kind)}/></td><td><button className="icon-button" aria-label={'Inspect '+x.id} onClick={()=>inspect(x.id)}><Icon name="arrow" size={16}/></button></td></tr>;})}</tbody></table></div></Panel>
 <Panel title="Capacity balance" subtitle="Available vs required productive units/day">
 <div className="bars">{p.projects.map(x=>{const a=capacityBalance(p,x.id),max=Math.max(1,...Object.values(m.projects).flatMap(v=>[v.capacity,v.required??0]));return <div className="bar-row" key={x.id}>
 <div><b>{x.id}</b><span>{num(a.available)} / {num(a.required)}</span></div>
 <div className="bar-track" aria-hidden="true"><span style={{width:100*a.available/max+'%'}}/></div>
 <div className="bar-track required" aria-hidden="true"><span style={{width:100*(a.required??0)/max+'%'}}/></div>
 <small>{a.surplus===null?'Requirement unavailable':a.shortfall?num(a.shortfall)+' units/day shortfall':num(a.surplus)+' units/day surplus'}</small>
 </div>;})}</div><small>Indigo · available &nbsp; Slate · required</small></Panel>
 </div><div className="footstats"><span>Assigned workers <b>{p.allocations.length} / {p.workers.length}</b></span><span>Forecast expenditure <b>{money(m.spend)}</b></span></div>
 </>;
}
export function Projects({p,selected,setSelected,open,section}:{p:Portfolio;selected:string|null;setSelected:(id:string|null)=>void;open:OpenSim;section?:RiskKind}) {
 const [search,setSearch]=useState(''),[filter,setFilter]=useState('all'),[sort,setSort]=useState('name');
 const ref=useRef<HTMLElement>(null);
 const m=portfolioMetrics(p), project=p.projects.find(x=>x.id===selected);
 useEffect(()=>{if(selected && section){ref.current?.scrollIntoView({block:'start'});ref.current?.focus({preventScroll:true});}},[selected,section]);
 const list=p.projects.filter(x=>x.id.toLowerCase().includes(search.toLowerCase()) && (filter==='all'||explainRisks(p,x.id).some(r=>r.kind===filter))).sort((a,b)=>sort==='delay'?(m.projects[b.id].delay??Infinity)-(m.projects[a.id].delay??Infinity):a.id.localeCompare(b.id));
 const a=project?m.projects[project.id]:null, balance=project?capacityBalance(p,project.id):null;
 const group=(title:string,values:Record<string,string>,kind:RiskKind)=> <section ref={section===kind?ref:undefined} tabIndex={-1} className={'metric-group '+(section===kind?'highlight':'')}><h3>{title}</h3>{Object.entries(values).map(([k,v])=><div key={k}><span>{k}</span><b>{v}</b></div>)}</section>;
 return <><div className="intro"><div className="eyebrow">PROJECT INTELLIGENCE</div><h1>Projects</h1><p>Inspect workload, delivery and financial exposure.</p></div>
 {project&&a&&balance&&<Panel title={project.id+' · Project detail'} action={<button onClick={()=>setSelected(null)}>Close detail</button>}>
 <div className="metric-groups">
 {group('Delivery',{'Remaining units':num(a.remaining),'Deadline':dateLabel(project.due),'Forecast finish':dateLabel(a.finish),'Projected delay':num(a.delay)+' d'},'delivery')}
 {group('Workforce',{'Assigned workers':String(p.allocations.filter(x=>x.projectId===project.id).length),'Available / day':num(a.capacity),'Required / day':num(a.required),'Surplus / day':num(balance?.surplus),'Shortfall / day':num(a.shortfall)},'capacity')}
 {group('Quality',{'Actual defects':num(a.defectRate)+'%','Target defects':num(project.targetDefect)+'%','Variance':num(a.qualityVariance)+' pp','Quality yield':num(a.qualityYield)+'%'},'quality')}
 {group('Financials',{'Approved budget':money(project.budget),'Actual expenditure':money(project.spent),'Forecast expenditure':money(a.forecastSpend),'Remaining budget':money(project.budget-project.spent),'Forecast over budget':money(a.forecastSpend===null?null:a.forecastSpend-project.budget)},'financial')}
 </div>
 {explainRisks(p,project.id).map(r=><div className="notice" key={r.kind}><b>{r.title}</b><p>{r.evidence}</p>{r.action}. {r.tradeoff}.</div>)}
 <div className="panel-actions"><button className="primary" onClick={()=>open(project.id)}>Explore workforce scenarios <Icon name="arrow" size={16}/></button></div></Panel>}
 <Panel title="Project portfolio"><div className="toolbar"><label>Search projects<input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Project name"/></label>
 <label>Risk filter<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All risks</option>{['delivery','quality','capacity','financial'].map(v=><option key={v}>{v}</option>)}</select></label>
 <label>Sort<select value={sort} onChange={e=>setSort(e.target.value)}><option value="name">Name</option><option value="delay">Largest delay</option></select></label></div>
 <div className="table-wrap"><table><thead><tr><th>Project</th><th>Progress</th><th>Capacity</th><th>Defects</th><th>Due</th><th>Forecast</th><th>Status</th></tr></thead><tbody>
 {list.map(x=><tr key={x.id}><td><button className="link strong" onClick={()=>setSelected(x.id)}>{x.id}</button></td><td>{num(m.projects[x.id].completion)}%</td><td>{num(m.projects[x.id].capacity)}/day</td><td>{num(m.projects[x.id].defectRate)}%</td><td>{dateLabel(x.due)}</td><td>{dateLabel(m.projects[x.id].finish)}</td><td><Risk risks={explainRisks(p,x.id).map(r=>r.kind)}/></td></tr>)}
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
