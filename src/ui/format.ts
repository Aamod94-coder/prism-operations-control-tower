export const num=(n:number|null|undefined, digits=1)=>n == null || !Number.isFinite(n) ? 'Unavailable' : n.toLocaleString('en-US',{maximumFractionDigits:digits});
export const money=(n:number|null|undefined)=>n == null ? 'Unavailable' : num(n,2)+' CU';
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
