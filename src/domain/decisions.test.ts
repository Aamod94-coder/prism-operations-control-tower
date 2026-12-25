import { it, expect } from 'vitest';
import { seed } from './seed';
import { simulate } from './simulation';
import { recommend } from './ranking';
import { forecast } from './metrics';
it('exposes donor harm even when recipient improves', () => {
 const r=simulate(seed(),'Orion','Horizon',['W004']);
 expect(r.after.Horizon.days).toBeLessThan(r.before.Horizon.days!);
 expect(r.after.Orion.delay).toBeGreaterThan(r.before.Orion.delay!);
});
it('explains ranked decisions with donor and portfolio consequences', () => {
 const best=recommend(seed(),'Orion')[0];
 expect(best.explanation).toMatchObject({problem:expect.any(String),evidence:expect.any(String),tradeoffs:expect.any(String),assumptions:expect.any(String)});
});
it('does not round a floating point exact multiple into an extra day', () => {
 expect(forecast(0.07,0.01,'2026-12-21','2026-12-25').days).toBe(7);
});
