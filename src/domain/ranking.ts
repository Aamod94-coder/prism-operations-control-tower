import type { Portfolio } from './model';
import { eligible, simulate } from './simulation';
import { portfolioMetrics } from './calculations';
export function recommend(p: Portfolio, recipient: string) {
  const base = portfolioMetrics(p);
  const explain = (donor: string|null, metrics: typeof base, count: number) => ({
    problem: recipient+' delivery forecast and portfolio risk',
    evidence: 'Portfolio delay '+String(base.delay ?? 'unknown')+' to '+String(metrics.delay ?? 'unknown')+' project-days',
    intervention: donor ? 'Move '+count+' qualified workers from '+donor+' to '+recipient : 'Maintain current allocations',
    benefit: recipient+' delay '+String(base.projects[recipient]?.delay ?? 'unknown')+' to '+String(metrics.projects[recipient]?.delay ?? 'unknown')+' days; critical projects '+base.critical+' to '+metrics.critical,
    donor: donor ? donor+' delay '+String(base.projects[donor].delay ?? 'unknown')+' to '+String(metrics.projects[donor].delay ?? 'unknown')+' days' : 'No donor impact',
    portfolio: 'Unforecastable projects '+base.unknown+' to '+metrics.unknown,
    additionalExpenditure: base.spend === null || metrics.spend === null ? null : metrics.spend-base.spend,
    tradeoffs: donor ? 'Donor capacity decreases; review its forecast and cost' : 'No transfer cost or donor impact',
    assumptions: 'Constant daily rates, weekday calendar and full-day labor billing; bounded worker search'
  });
  const candidates = [{donor:null as string|null,workerIds:[] as string[],metrics:base, newRisks:0, explanation:explain(null,base,0)}];
  for (const donor of p.projects.map(x => x.id).filter(x => x !== recipient).sort()) {
    const workers = eligible(p,donor,recipient).sort((a,b) => b.rate-a.rate || a.id.localeCompare(b.id));
    for (let n=1;n<=workers.length;n++) {
      const ids = workers.slice(0,n).map(w => w.id);
      const result = simulate(p,donor,recipient,ids);
      const metrics = result.portfolioAfter;
      const newRisks = Object.keys(metrics.projects).filter(id => (metrics.projects[id].delay ?? Infinity)>0 && result.before[id].delay === 0).length;
      candidates.push({donor,workerIds:ids,metrics,newRisks,explanation:explain(donor,metrics,n)});
    }
  }
  const score = (c: typeof candidates[number]) => [c.metrics.unknown,c.metrics.critical,c.metrics.delay ?? Infinity,
    c.newRisks,c.metrics.spend ?? Infinity,c.workerIds.length];
  return candidates.sort((a,b) => {
    const x=score(a), y=score(b);
    for(let i=0;i<x.length;i++) if(x[i] !== y[i]) return x[i]<y[i] ? -1 : 1;
    return (a.donor ?? '').localeCompare(b.donor ?? '') || a.workerIds.join().localeCompare(b.workerIds.join());
  });
}
