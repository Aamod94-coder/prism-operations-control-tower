import { it, expect } from 'vitest';
import { seed } from './seed';
import * as risk from './riskIntelligence';
import { preview, resolve } from './state';
it('explains Phoenix quality without claiming a transfer fixes defects', () => {
 const r=risk.explainRisks(seed(),'Phoenix');
 expect(r[0]).toMatchObject({kind:'quality',destination:'quality'});
 expect(r[0].evidence).toContain('9%');
 expect(r[0].evidence).toContain('3%');
 expect(r[0].evidence).toContain('6 pp');
 expect(r[0].evidence).toContain('91%');
});
it('prioritizes delivery and exposes concurrent capacity risk', () => {
 expect(risk.explainRisks(seed(),'Orion').map(x=>x.kind)).toEqual(['delivery','capacity']);
});
it('identifies quality as portfolio priority after approval', () => {
 const p=seed(), s=preview(p,'Horizon','Orion',['W001'],'uat');
 const next=resolve(p,s,'approved','2026-12-21T12:00:00Z');
 expect(risk.portfolioPriorities(next)[0]).toMatchObject({project:'Phoenix',kind:'quality'});
});
it('reports capacity surplus separately from shortfall', () => {
 expect(risk.capacityBalance(seed(),'Phoenix')).toMatchObject({surplus:100,shortfall:0});
});
it('leaves healthy projects without intervention advice', () => {
 expect(risk.explainRisks(seed(),'Atlas')).toEqual([]);
});

