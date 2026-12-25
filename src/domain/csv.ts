import type { Project } from './model';
import { dateValue } from './metrics';
const columns = ['id','total','completed','due','skill','budget','spent','targetDefect'] as const;
function parse(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = [], field = '', quoted = false, closed = false;
  const input = text.replace(/^\uFEFF/,'').replace(/\r\n/g,'\n');
  for(let i=0;i<input.length;i++) {
    const c=input[i];
    if(quoted) {
      if(c === '"' && input[i+1] === '"') { field+='"'; i++; }
      else if(c === '"') { quoted=false; closed=true; }
      else field+=c;
    } else if(c === ',' || c === '\n') {
      row.push(field); field=''; closed=false;
      if(c === '\n') { rows.push(row); row=[]; }
    } else if(c === '"' && !field && !closed) quoted=true;
    else if(c === '"' || closed) throw new Error('Malformed quoted field near row '+(rows.length+1));
    else field+=c;
  }
  if(quoted) throw new Error('Unclosed quote near row '+(rows.length+1));
  if(field || row.length || closed) { row.push(field); rows.push(row); }
  return rows;
}
export function importProjects(text: string): { projects?: Project[]; errors: string[] } {
  let rows: string[][];
  try { rows=parse(text); } catch(e) { return {errors:[String(e)]}; }
  if(rows.length<2) return {errors:['Header and at least one project required']};
  const header=rows[0].map(s=>s.trim());
  if(columns.some(c=>!header.includes(c)) || new Set(header).size !== header.length) return {errors:['Missing or duplicate columns']};
  const errors: string[] = [], projects: Project[] = [], ids=new Set<string>();
  for(let i=1;i<rows.length;i++) {
    try {
      if(rows[i].length !== header.length) throw new Error('Column count mismatch');
      const get=(k: typeof columns[number])=>rows[i][header.indexOf(k)].trim();
      const num=(k: typeof columns[number])=>{const s=get(k), n=Number(s); if(!s || !Number.isFinite(n) || n<0 || n>1e9) throw new Error('Invalid '+k); return n;};
      const p: Project={id:get('id'),total:num('total'),completed:num('completed'),due:get('due'),skill:get('skill'),budget:num('budget'),spent:num('spent'),targetDefect:num('targetDefect')};
      dateValue(p.due);
      if(!p.id || !p.skill || ids.has(p.id) || p.completed>p.total || p.targetDefect>100) throw new Error('Invalid or duplicate project values');
      ids.add(p.id); projects.push(p);
    } catch(e) { errors.push('Row '+(i+1)+': '+String(e)); }
  }
  return errors.length ? {errors} : {projects,errors};
}
import type { Portfolio, Worker, Allocation } from './model';
import { validatePortfolio } from './validation';
function records(text: string, fields: string[]): Record<string,string>[] {
  const rows=parse(text);
  if(rows.length<2) throw new Error('Header and data required');
  const header=rows[0].map(x=>x.trim());
  if(fields.some(f=>!header.includes(f)) || new Set(header).size !== header.length) throw new Error('Missing or duplicate columns');
  return rows.slice(1).map((r,i)=>{
    if(r.length!==header.length) throw new Error('Row '+(i+2)+': column count mismatch');
    return Object.fromEntries(header.map((h,j)=>[h,r[j].trim()]));
  });
}
export function importPortfolio(projectText: string, workerText: string, allocationText: string, reference: string): {portfolio?: Portfolio; errors: string[]} {
  const result=importProjects(projectText);
  if(!result.projects) return {errors:result.errors};
  try {
    const workers: Worker[]=records(workerText,['id','skills','rate','hourlyCost','available']).map((r,i)=>{
      if(!r.id || !r.skills || !['true','false'].includes(r.available) || !r.rate || !r.hourlyCost) throw new Error('Worker row '+(i+2)+': invalid values');
      return {id:r.id,skills:r.skills.split('|'),rate:Number(r.rate),hourlyCost:Number(r.hourlyCost),available:r.available==='true'};
    });
    const allocations: Allocation[]=records(allocationText,['workerId','projectId']).map(r=>({workerId:r.workerId,projectId:r.projectId}));
    const portfolio: Portfolio={reference,projects:result.projects,workers,allocations,quality:[],revision:0,history:[]};
    validatePortfolio(portfolio);
    return {portfolio,errors:[]};
  } catch(e) { return {errors:[String(e)]}; }
}
