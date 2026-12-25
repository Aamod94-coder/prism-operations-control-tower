import type { Portfolio } from './model';
import { dateValue, nonnegative } from './metrics';
const nonempty = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
export function validatePortfolio(value: unknown): asserts value is Portfolio {
  if (!value || typeof value !== 'object') throw new Error('Invalid portfolio');
  const p = value as Portfolio;
  if (!Array.isArray(p.projects) || !Array.isArray(p.workers) || !Array.isArray(p.allocations) || !Array.isArray(p.quality) || !Array.isArray(p.history)) throw new Error('Invalid collections');
  dateValue(p.reference); nonnegative(p.revision);
  const projects = new Set<string>(), workers = new Set<string>(), assigned = new Set<string>();
  for (const x of p.projects) {
    if (!nonempty(x.id) || projects.has(x.id) || !nonempty(x.skill)) throw new Error('Invalid project ID or skill');
    projects.add(x.id); dateValue(x.due);
    for (const n of [x.total,x.completed,x.budget,x.spent,x.targetDefect]) nonnegative(n);
    if (x.completed > x.total || x.targetDefect > 100) throw new Error('Invalid project values');
  }
  for (const w of p.workers) {
    if (!nonempty(w.id) || workers.has(w.id) || !Array.isArray(w.skills) || w.skills.some(s => !nonempty(s)) || typeof w.available !== 'boolean') throw new Error('Invalid worker');
    workers.add(w.id); nonnegative(w.rate); nonnegative(w.hourlyCost);
  }
  for (const a of p.allocations) {
    if (!projects.has(a.projectId) || !workers.has(a.workerId) || assigned.has(a.workerId)) throw new Error('Invalid allocation');
    assigned.add(a.workerId);
    const w = p.workers.find(w => w.id === a.workerId)!;
    const project = p.projects.find(x => x.id === a.projectId)!;
    if (!w.skills.includes(project.skill)) throw new Error('Unqualified assignment');
  }
  for (const q of p.quality) {
    nonnegative(q.inspected); nonnegative(q.defective);
    if (!projects.has(q.projectId) || q.defective > q.inspected) throw new Error('Invalid quality observation');
  }
  const ids = new Set<string>();
  for (const d of p.history) {
    if (!nonempty(d.scenario?.id) || ids.has(d.scenario.id) || !['approved','discarded'].includes(d.outcome) || typeof d.at !== 'string' || !Number.isFinite(Date.parse(d.at)) || !Array.isArray(d.scenario.workerIds) || !projects.has(d.scenario.donor) || !projects.has(d.scenario.recipient)) throw new Error('Invalid decision history');
    if (!Number.isInteger(d.scenario.revision) || d.scenario.revision < 0 || d.scenario.workerIds.some(id => !nonempty(id) || !workers.has(id)) || (d.rationale !== undefined && typeof d.rationale !== 'string')) throw new Error('Invalid decision fields');
    ids.add(d.scenario.id);
  }
}
