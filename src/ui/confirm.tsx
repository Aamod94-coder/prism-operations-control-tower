import { useEffect, useRef, type ReactNode } from 'react';
export function Confirm({title,children,onCancel,onConfirm,action='Confirm'}:{title:string;children:ReactNode;onCancel:()=>void;onConfirm:()=>void;action?:string}) {
 const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{const d=ref.current; d?.showModal(); return ()=>d?.close();},[]);
 return <dialog ref={ref} onCancel={e=>{e.preventDefault();onCancel();}}><h2>{title}</h2><div>{children}</div><div className="dialog-actions"><button onClick={onCancel} autoFocus>Cancel</button><button className="primary" onClick={onConfirm}>{action}</button></div></dialog>;
}
