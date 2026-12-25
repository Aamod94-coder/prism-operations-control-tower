import { it, expect } from 'vitest';
import { seed } from './seed';
import { preview, resolve } from './state';
import { compareChange } from './comparison';
it('formats unknown, zero baseline and directional changes honestly', () => {
 expect(compareChange(0,2,'lower')).toMatchObject({delta:2,percent:null,tone:'worse'});
 expect(compareChange(2,0,'lower')).toMatchObject({delta:-2,percent:-100,tone:'better'});
 expect(compareChange(null,2,'lower').tone).toBe('unknown');
 expect(compareChange(3,3,'higher').tone).toBe('unchanged');
});
it('stores optional human rationale and historical project impact', () => {
 const p=seed(), s=preview(p,'Horizon','Orion',['W001'],'rationale');
 const next=resolve(p,s,'approved','2026-12-21T12:00:00Z','  Review coverage  ');
 expect(next.history[0]).toMatchObject({rationale:'Review coverage',impact:{recipient:{beforeDelay:2,afterDelay:0},donor:{beforeDays:3,afterDays:4}}});
 expect(()=>resolve(p,s,'approved','2026-12-21T12:00:00Z','x'.repeat(501))).toThrow();
});
