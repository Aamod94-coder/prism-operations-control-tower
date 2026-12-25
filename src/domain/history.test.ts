import { it, expect } from 'vitest';
import { seed } from './seed';
import { preview, resolve } from './state';
it('records actual before and after impacts for decision history', () => {
 const p=seed(), s=preview(p,'Horizon','Orion',['W001'],'ui-test');
 const next=resolve(p,s,'approved','2026-12-21T12:00:00Z');
 expect(next.history[0]).toMatchObject({impact:{beforeDelay:2,afterDelay:0}});
});
