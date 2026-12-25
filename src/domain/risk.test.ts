import { it, expect } from 'vitest';
import { seed } from './seed';
import { projectMetrics } from './calculations';
it('labels delivery and quality risks and distinguishes defect from yield', () => {
 const p=seed();
 expect(projectMetrics(p,'Orion').risks).toContain('delivery');
 expect(projectMetrics(p,'Phoenix').risks).toContain('quality');
 expect(projectMetrics(p,'Phoenix').qualityYield).toBe(91);
 expect(projectMetrics(p,'Orion').shortfall).toBe(4);
});
