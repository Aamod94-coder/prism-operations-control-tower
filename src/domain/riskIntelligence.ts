import type { Portfolio } from './model';
import { projectMetrics } from './calculations';
export type RiskKind='delivery'|'quality'|'capacity'|'financial';
export interface RiskInsight {
 project:string; kind:RiskKind; title:string; evidence:string; action:string; benefit:string; tradeoff:string; destination:'simulation'|'quality'|'capacity'|'financial'; severity:number;
}
const fmt=(n:number)=>Number(n.toFixed(2)).toString();
export function capacityBalance(p:Portfolio,id:string) {
 const m=projectMetrics(p,id);
 return {available:m.capacity,required:m.required,shortfall:m.shortfall,surplus:m.required===null?null:Math.max(0,m.capacity-m.required)};
}
export function explainRisks(p:Portfolio,id:string):RiskInsight[] {
 const project=p.projects.find(x=>x.id===id);
 if(!project) return [];
 const m=projectMetrics(p,id), out:RiskInsight[]=[];
 const add=(kind:RiskKind,title:string,evidence:string,action:string,benefit:string,tradeoff:string,destination:RiskInsight['destination'],severity:number)=>out.push({project:id,kind,title,evidence,action,benefit,tradeoff,destination,severity});
 if(m.risks.includes('delivery')) add('delivery',id+' faces a delivery risk',
  (m.delay===null?'Completion forecast unavailable':fmt(m.delay)+' working days projected delay')+'; '+fmt(m.capacity)+' units/day available'+(m.required===null?'; required throughput unavailable':', '+fmt(m.required)+' required, '+fmt(m.shortfall??0)+' units/day short'),
  'Review a feasible workforce transfer','Evaluate whether added capacity can reduce projected delay','Donor capacity may decrease','simulation',400+(m.delay??1000));
 if(m.risks.includes('quality') && m.defectRate!==null && m.qualityVariance!==null)
  add('quality',id+' exceeds its defect target',fmt(m.defectRate)+'% actual defects vs '+fmt(project.targetDefect)+'% target · +'+fmt(m.qualityVariance)+' pp · '+fmt(m.qualityYield??0)+'% quality yield',
   'Investigate quality deviations with targeted QA sampling or calibration review','Identify where further quality investigation is needed','Cause and effect require investigation; staffing changes have no demonstrated quality impact','quality',300+m.qualityVariance);
 if(m.risks.includes('workforce')) add('capacity',id+' has a capacity shortfall',fmt(m.capacity)+' units/day available vs '+fmt(m.required??0)+' required · '+fmt(m.shortfall??0)+' units/day short',
  'Investigate eligible additional resources','Assess options to close the capacity gap','Donor projects may lose capacity','capacity',200+(m.shortfall??0));
 if(m.forecastSpend!==null && project.budget>0 && m.forecastSpend>project.budget)
  add('financial',id+' has forecast budget exposure','Budget '+fmt(project.budget)+' CU · forecast '+fmt(m.forecastSpend)+' CU · '+fmt(m.forecastSpend-project.budget)+' CU over budget',
   'Review forecast expenditure','Clarify the projected budget gap','Forecast includes future labor under current assignments','financial',100+m.forecastSpend-project.budget);
 return out;
}
export function portfolioPriorities(p:Portfolio):RiskInsight[] {
 const order:Record<RiskKind,number>={delivery:0,quality:1,capacity:2,financial:3};
 return p.projects.flatMap(x=>explainRisks(p,x.id)).sort((a,b)=>order[a.kind]-order[b.kind] || b.severity-a.severity || a.project.localeCompare(b.project));
}
