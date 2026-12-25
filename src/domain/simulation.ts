import type { Portfolio } from './model';
import { portfolioMetrics } from './calculations';
import { validatePortfolio } from './validation';
export function eligible(p: Portfolio, donor: string, recipient: string) {
  const target = p.projects.find(x => x.id === recipient);
  if (!target || !p.projects.some(x => x.id === donor) || donor === recipient) return [];
  return p.workers.filter(w => w.available && w.skills.includes(target.skill) && p.allocations.some(a => a.workerId === w.id && a.projectId === donor));
}
export function simulate(p: Portfolio, donor: string, recipient: string, ids: string[]) {
  validatePortfolio(p);
  const allowed = new Set(eligible(p,donor,recipient).map(w => w.id));
  if (!ids.length || new Set(ids).size !== ids.length || ids.some(id => !allowed.has(id))) throw new Error('Invalid or ineligible transfer');
  const selected = new Set(ids);
  const proposed = {...p, allocations:p.allocations.map(a => selected.has(a.workerId) ? {...a,projectId:recipient} : {...a})};
  const b = portfolioMetrics(p), a = portfolioMetrics(proposed);
  return {proposed,before:b.projects,after:a.projects,portfolioBefore:b,portfolioAfter:a};
}
