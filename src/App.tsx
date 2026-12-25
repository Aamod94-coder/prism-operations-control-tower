import type { RiskKind } from './domain/riskIntelligence';
import { useState } from 'react';
import { Brand, Icon } from './ui/components';
import { dateLabel } from './ui/format';
import { Overview, Projects, Workforce } from './ui/portfolio';
import { Simulator } from './ui/simulator';
import { History, DataManagement } from './ui/data';
import { Confirm } from './ui/confirm';
import { useWorkspace } from './ui/workspace';
import './ui/styles.css';
const pages=['Overview','Projects','Workforce','Decision Simulator','Decision History','Data Management'] as const;
type Page=typeof pages[number];
export default function App() {
 const w=useWorkspace(), p=w.portfolio;
 const [page,setPage]=useState<Page>('Overview'),[selected,setSelected]=useState<string|null>(null);
 const [sim,setSim]=useState<{recipient:string;donor?:string;workers?:string[]}>({recipient:p.projects[0]?.id??''});
 const [section,setSection]=useState<RiskKind|undefined>();
 const [reset,setReset]=useState(false),[menu,setMenu]=useState(false);
 function nav(next:Page){setPage(next);setMenu(false);window.scrollTo(0,0);}
 function open(recipient:string,donor?:string,workers?:string[]){setSim({recipient,donor,workers});nav('Decision Simulator');}
 function inspect(id:string,kind?:RiskKind){setSelected(id);setSection(kind);nav('Projects');}
 return <div className="app-shell">
 <a className="skip" href="#main">Skip to content</a>
 <aside className={'sidebar '+(menu?'expanded':'')}><Brand/>
 <button className="mobile-menu" aria-label="Toggle navigation" aria-expanded={menu} onClick={()=>setMenu(!menu)}><Icon name="menu"/></button>
 <div className="nav-label">WORKSPACE</div>
 <nav aria-label="Main navigation">{pages.map(name=><button key={name} className={page===name?'active':''} aria-current={page===name?'page':undefined} onClick={()=>nav(name)}><Icon name={name}/><span>{name}</span></button>)}</nav>
 <div className="sidebar-foot"><span className="status-dot"/> Local workspace<small>PRISM · Decision intelligence</small></div>
 </aside>
 <div className="workspace"><header className="topbar"><div><span className="crumb">Workspace / </span><b>{page}</b></div>
 <div className="top-actions"><span className="demo"><span className="status-dot"/> Synthetic data</span><span className="ref-date">Reference {dateLabel(p.reference)}</span><button className="reset-button" onClick={()=>setReset(true)}><Icon name="reset" size={16}/> Reset</button></div></header>
 <main id="main" className="content">
 {w.message&&<div className="message" role="status">{w.message}<button onClick={()=>w.setMessage('')} aria-label="Dismiss message">×</button></div>}
 {page==='Overview'&&<Overview p={p} open={open} inspect={inspect}/>}
 {page==='Projects'&&<Projects p={p} selected={selected} setSelected={id=>{setSelected(id);setSection(undefined);}} open={open} section={section}/>}
 {page==='Workforce'&&<Workforce p={p}/>}
 {page==='Decision Simulator'&&<Simulator key={JSON.stringify(sim)} p={p} initial={sim} onDecide={w.decide} onNavigate={nav}/>}
 {page==='Decision History'&&<History p={p}/>}
 {page==='Data Management'&&<DataManagement p={p} onReplace={w.replace} onReset={()=>setReset(true)}/>}
 </main></div>
 {reset&&<Confirm title="Reset demonstration data?" action="Confirm reset" onCancel={()=>setReset(false)} onConfirm={()=>{if(w.reset()){setReset(false);setSelected(null);setSim({recipient:''});nav('Overview');}}}><p>This restores the synthetic portfolio and clears local decision history.</p></Confirm>}
 </div>;
}
