export function compareChange(before:number|null|undefined,after:number|null|undefined,preferred:'higher'|'lower'|'neutral') {
 if(before==null || after==null || !Number.isFinite(before) || !Number.isFinite(after)) return {delta:null,percent:null,tone:'unknown' as const};
 const delta=after-before, percent=before===0?null:100*delta/Math.abs(before);
 const tone=delta===0?'unchanged':preferred==='neutral'?'neutral':(delta>0)===(preferred==='higher')?'better':'worse';
 return {delta,percent,tone};
}
