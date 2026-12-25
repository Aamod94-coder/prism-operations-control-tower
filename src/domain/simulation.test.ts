import { it, expect } from 'vitest';
import * as sim from './simulation';
import { seed } from './seed';
it('transfers a qualified worker without mutating the portfolio', () => {
  const p = seed();
  const before = JSON.stringify(p);
  const result = sim.simulate(p, 'Horizon', 'Orion', ['W001']);
  expect(result.before.Orion.days).toBe(7);
  expect(result.after.Orion.days).toBe(5);
  expect(result.before.Horizon.days).toBe(3);
  expect(result.after.Horizon.days).toBe(4);
  expect(result.portfolioBefore.delay).toBe(2);
  expect(result.portfolioAfter.delay).toBe(0);
  expect(JSON.stringify(p)).toBe(before);
});
