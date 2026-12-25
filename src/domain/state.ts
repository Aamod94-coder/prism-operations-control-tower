import type { Portfolio, Scenario } from './model';
import { simulate } from './simulation';
import { seed } from './seed';
import { validatePortfolio } from './validation';
export function preview(p: Portfolio, donor: string, recipient: string, workerIds: string[], id: string): Scenario {
  simulate(p,donor,recipient,workerIds);
  if (!id) throw new Error('Decision ID required');
  return {id,revision:p.revision,donor,recipient,workerIds:[...workerIds]};
}
export function resolve(p: Portfolio, s: Scenario, outcome: 'approved'|'discarded', at: string, rationale?:string): Portfolio {
  if (s.revision !== p.revision || p.history.some(d => d.scenario.id === s.id)) throw new Error('Stale or duplicate decision');
  if (!s.id || !['approved','discarded'].includes(outcome) || !Number.isFinite(Date.parse(at))) throw new Error('Invalid decision');
  if (rationale !== undefined && (typeof rationale !== 'string' || rationale.length > 500)) throw new Error('Rationale must be at most 500 characters');
  const result = simulate(p,s.donor,s.recipient,s.workerIds);
  const impactFor = (id:string) => ({beforeDays:result.before[id].days,afterDays:result.after[id].days,beforeDelay:result.before[id].delay,afterDelay:result.after[id].delay,beforeCapacity:result.before[id].capacity,afterCapacity:result.after[id].capacity});
  return {...(outcome === 'approved' ? result.proposed : p), revision:p.revision+1,
    history:[...p.history,{scenario:{...s,workerIds:[...s.workerIds]},outcome,at,...(rationale?.trim()?{rationale:rationale.trim()}:{}),impact:{recipient:impactFor(s.recipient),donor:impactFor(s.donor),beforeDelay:result.portfolioBefore.delay,afterDelay:result.portfolioAfter.delay,beforeSpend:result.portfolioBefore.spend,afterSpend:result.portfolioAfter.spend}}]};
}
export function reset(p: Portfolio): Portfolio { return {...seed(p.reference),revision:p.revision+1}; }
export interface StorageAdapter { getItem(key: string): string | null; setItem(key: string, value: string): void }
export function save(storage: StorageAdapter, p: Portfolio) {
  validatePortfolio(p);
  storage.setItem('prism-v1',JSON.stringify(p));
}
export function load(storage: StorageAdapter): { portfolio: Portfolio; recovered: boolean } {
  try {
    const raw = storage.getItem('prism-v1');
    if (!raw) return {portfolio:seed(),recovered:false};
    const p: unknown = JSON.parse(raw);
    validatePortfolio(p);
    return {portfolio:p,recovered:false};
  } catch { return {portfolio:seed(),recovered:true}; }
}
