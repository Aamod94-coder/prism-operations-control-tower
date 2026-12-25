import { it, expect } from 'vitest';
import { seed } from './seed';
import { simulate, eligible } from './simulation';
import * as state from './state';
import * as ranking from './ranking';
import * as csv from './csv';
it('rejects duplicate and unqualified workers', () => {
  const p = seed();
  expect(eligible(p,'Horizon','Orion').map(w => w.id)).toEqual(['W001']);
  expect(() => simulate(p,'Horizon','Orion',['W001','W001'])).toThrow();
  expect(() => simulate(p,'Horizon','Orion',['W002'])).toThrow();
});
it('approves once and rejects stale previews', () => {
  const p = seed();
  const s = state.preview(p,'Horizon','Orion',['W001'],'decision-1');
  const next = state.resolve(p,s,'approved','2026-12-21T09:00:00Z');
  expect(next.history).toHaveLength(1);
  expect(p.revision).toBe(0);
  expect(() => state.resolve(next,s,'approved','2026-12-21T09:00:00Z')).toThrow();
  expect(state.resolve(p,s,'discarded','2026-12-21T09:00:00Z').allocations).toEqual(p.allocations);
  expect(state.reset(next).history).toHaveLength(0);
});
it('ranks an eligible improvement above no action', () => {
  expect(ranking.recommend(seed(),'Orion')[0].donor).toBe('Horizon');
});
it('rejects invalid CSV and accepts quoted project names', () => {
  expect(csv.importProjects('')).toHaveProperty('errors');
  const result = csv.importProjects('id,total,completed,due,skill,budget,spent,targetDefect\n"Atlas, East",100,20,2026-12-25,review,1000,100,3');
  expect(result.projects?.[0].id).toBe('Atlas, East');
  expect(csv.importProjects('id,total,completed,due,skill,budget,spent,targetDefect\nX,-1,0,2026-12-25,a,1,0,2').errors?.length).toBeGreaterThan(0);
});
