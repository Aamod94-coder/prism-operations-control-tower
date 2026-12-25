import type { Portfolio } from './model';
import { forecast, nonnegative, workingDays } from './metrics';
export function projectMetrics(p: Portfolio, id: string) {
  const project = p.projects.find(x => x.id === id);
  if (!project) throw new Error('Unknown project');
  nonnegative(project.total); nonnegative(project.completed);
  if (project.completed > project.total) throw new Error('Completed exceeds total');
  const workers = p.allocations.filter(a => a.projectId === id).map(a => { const w = p.workers.find(w => w.id === a.workerId); if (!w) throw new Error('Unknown worker'); return w; }).filter(w => w.available);
  const capacity = workers.reduce((s,w) => s + nonnegative(w.rate),0);
  const dailyCost = workers.reduce((s,w) => s + nonnegative(w.hourlyCost)*8,0);
  const remaining = project.total - project.completed;
  const daysLeft = workingDays(p.reference,project.due);
  const required = remaining === 0 ? 0 : daysLeft ? remaining / daysLeft : null;
  const f = forecast(remaining,capacity,p.reference,project.due);
  const q = p.quality.find(x => x.projectId === id);
  const defectRate = q && q.inspected > 0 ? 100*q.defective/q.inspected : null;
  const risks: string[] = [];
  if (remaining > 0 && (f.delay === null || f.delay > 0 || p.reference > project.due)) risks.push('delivery');
  if (defectRate !== null && defectRate > project.targetDefect) risks.push('quality');
  if (required !== null && required > capacity) risks.push('workforce');
  return {...f, risks, qualityYield:defectRate === null ? null : 100-defectRate, capacity, remaining, required, shortfall:required === null ? null : Math.max(0,required-capacity),
    completion:project.total ? 100*project.completed/project.total : 100,
    defectRate, qualityVariance:defectRate === null ? null : defectRate-project.targetDefect,
    budgetUtilization:project.budget ? 100*project.spent/project.budget : null,
    forecastSpend:f.days === null ? null : project.spent + dailyCost*f.days };
}
export function portfolioMetrics(p: Portfolio) {
  const projects = Object.fromEntries(p.projects.map(x => [x.id,projectMetrics(p,x.id)]));
  const values = Object.values(projects);
  const unknown = values.filter(x => x.delay === null).length;
  return {projects, delay:unknown ? null : values.reduce((s,x) => s+(x.delay ?? 0),0), unknown,
    critical:values.filter(x => x.delay === null || x.delay >= 3).length,
    risks:values.filter(x => x.delay !== null && x.delay > 0).length,
    spend:values.some(x => x.forecastSpend === null) ? null : values.reduce((s,x) => s+(x.forecastSpend ?? 0),0)};
}
