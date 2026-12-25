import { useEffect, useRef, useState } from 'react';
import type { Portfolio, Scenario } from '../domain/model';
import { load, save, resolve, reset } from '../domain/state';
const key='prism-v1';
export function useWorkspace() {
 const [initial]=useState(()=>load(window.localStorage));
 const [portfolio,setPortfolio]=useState(initial.portfolio);
 const [message,setMessage]=useState(initial.recovered?'Stored data was invalid. The demo dataset was restored in memory.':'');
 const current=useRef(portfolio);
 const raw=useRef<string|null>(window.localStorage.getItem(key));
 useEffect(()=>{
  const listener=(e:StorageEvent)=>{
   if(e.key!==key && e.key!==null) return;
   const next=load(window.localStorage);
   if(next.recovered) { setMessage('Another tab saved invalid data. Reload or reset to recover.'); return; }
   current.current=next.portfolio; setPortfolio(next.portfolio);
   raw.current=window.localStorage.getItem(key);
   setMessage('Workspace changed in another tab. Preview a new decision.');
  };
  window.addEventListener('storage',listener);
  return ()=>window.removeEventListener('storage',listener);
 },[]);
 function commit(fn:(p:Portfolio)=>Portfolio) {
  try {
   if(window.localStorage.getItem(key)!==raw.current) throw new Error('Workspace changed in another tab. Reload before continuing.');
   const next=fn(current.current);
   save(window.localStorage,next);
   raw.current=window.localStorage.getItem(key);
   current.current=next; setPortfolio(next); setMessage('');
   return true;
  } catch(e) {setMessage(e instanceof Error?e.message:'Unable to save workspace.');return false;}
 }
 return {portfolio,message,setMessage,commit,
  decide:(s:Scenario,outcome:'approved'|'discarded',rationale?:string)=>commit(p=>resolve(p,s,outcome,new Date().toISOString(),rationale)),
  reset:()=>commit(reset),
  replace:(p:Portfolio)=>commit(old=>({...p,revision:old.revision+1,history:[]}))};
}
