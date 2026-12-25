import { it, expect } from 'vitest';
import { seed } from './seed';
import { explainRisks, portfolioPriorities } from './riskIntelligence';
it('keeps material quality visible alongside delivery and capacity', () => {
 const p=seed(); p.quality.find(q=>q.projectId==='Orion')!.defective=12;
 expect(explainRisks(p,'Orion').map(r=>r.kind)).toEqual(['delivery','quality','capacity']);
});
it('flags financial exposure only with a known forecast and budget', () => {
 const p=seed(); p.projects[0].budget=100;
 expect(explainRisks(p,'Atlas').map(r=>r.kind)).toContain('financial');
 p.projects[0].budget=0;
 expect(explainRisks(p,'Atlas').map(r=>r.kind)).not.toContain('financial');
 expect(portfolioPriorities(p).length).toBeGreaterThan(0);
});
