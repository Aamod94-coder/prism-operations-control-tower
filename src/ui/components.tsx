import type { ReactNode } from 'react';
const paths: Record<string,string> = {
 Overview:'M3 3h8v8H3z M14 3h7v5h-7z M14 11h7v10h-7z M3 14h8v7H3z',
 Projects:'M3 6h7l2 3h9v11H3z M3 6V4h7l2 2h7v3',
 Workforce:'M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2 M12 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M17 4a4 4 0 0 1 0 8 M21 21v-2a4 4 0 0 0-3-4',
 'Decision Simulator':'M4 7h13l-3-3 M17 7l-3 3 M20 17H7l3-3 M7 17l3 3',
 'Decision History':'M3 12a9 9 0 1 0 3-7 M3 3v5h5 M12 7v5l3 2',
 'Data Management':'M4 5c0-3 16-3 16 0s-16 3-16 0z M4 5v14c0 3 16 3 16 0V5 M4 12c0 3 16 3 16 0',
 arrow:'M4 12h15 M14 7l5 5-5 5', reset:'M3 12a9 9 0 1 0 3-7 M3 3v5h5',
 alert:'M12 3L2 21h20z M12 9v5 M12 17v1', chart:'M4 20V4 M4 20h17 M8 15l4-5 4 2 5-8',
 check:'M4 12l5 5L20 6', search:'M16 16l5 5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
 menu:'M3 6h18 M3 12h18 M3 18h18'
};
export function Icon({name,size=20}:{name:string;size?:number}) {
 return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]??paths.arrow}/></svg>;
}
export function Brand() {
 return <div className="brand"><svg width="42" height="42" viewBox="0 0 44 44" aria-hidden="true"><path fill="#a5b4fc" d="M22 2 42 34 22 42 2 34z"/><path fill="#6366f1" d="M22 2 22 28 2 34z"/><path fill="#818cf8" d="m22 2 20 32-20-6z"/><path fill="#4338ca" d="m2 34 20-6 20 6-20 8z"/></svg><div><strong>PRISM</strong><small>Operations Control Tower</small></div></div>;
}
export const num=(n:number|null|undefined, digits=1)=>n == null || !Number.isFinite(n) ? 'Unavailable' : n.toLocaleString('en-US',{maximumFractionDigits:digits});
export const money=(n:number|null|undefined)=>n == null ? 'Unavailable' : num(n,2)+' CU';
export function Badge({children,tone='neutral'}:{children:ReactNode;tone?:string}) {return <span className={'badge '+tone}>{children}</span>;}
export function Panel({title,subtitle,action,children}:{title:string;subtitle?:string;action?:ReactNode;children:ReactNode}) {
 return <section className="panel"><div className="panel-head"><div><h2>{title}</h2>{subtitle&&<p>{subtitle}</p>}</div>{action}</div>{children}</section>;
}
export function Stat({label,value,detail,tone=''}:{label:string;value:ReactNode;detail:string;tone?:string}) {
 return <div className="stat"><div className="stat-label">{label}</div><strong className={tone}>{value}</strong><small>{detail}</small></div>;
}

export const plural=(n:number,word:string)=>n+' '+word+(n===1?'':'s');
export function dateLabel(s:string|null|undefined) {
 if(!s) return 'Unavailable';
 const d=new Date(s+'T00:00:00Z');
 return Number.isFinite(d.getTime())?d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'Unavailable';
}
export function timestampLabel(s:string) {
 const d=new Date(s);
 return Number.isFinite(d.getTime())?d.toLocaleString(undefined,{dateStyle:'medium',timeStyle:'long'}):'Unavailable';
}
