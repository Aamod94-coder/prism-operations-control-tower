import { it, expect } from 'vitest';
import { seed } from './seed';
import { simulate } from './simulation';
import { recommend } from './ranking';
import { projectMetrics } from './calculations';
import { validatePortfolio } from './validation';
import { importPortfolio } from './csv';
import { readFileSync } from 'node:fs';
it('bills full forecast days and adds historical expenditure once', () => {
 const r=simulate(seed(),'Horizon','Orion',['W001']);
 expect(r.before.Orion.forecastSpend!+r.before.Horizon.forecastSpend!).toBe(22300);
 expect(r.after.Orion.forecastSpend!+r.after.Horizon.forecastSpend!).toBe(22300);
});
it('prefers no action when no eligible donor exists', () => {
 expect(recommend(seed(),'Atlas')[0].donor).toBeNull();
});
it('imports the fictional sample files', () => {
 const read=(name:string)=>readFileSync('samples/'+name+'.csv','utf8');
 const result=importPortfolio(read('projects'),read('workers'),read('allocations'),'2026-12-21');
 expect(result.errors).toEqual([]); expect(result.portfolio?.workers).toHaveLength(3);
});
it('rejects duplicate assignments and invalid quality counts', () => {
 const p=seed(); p.allocations.push({...p.allocations[0]});
 expect(()=>validatePortfolio(p)).toThrow();
 const q=seed(); q.quality[0].defective=101;
 expect(()=>validatePortfolio(q)).toThrow();
});
it('preserves unknown forecasts and rejects invalid inputs', () => {
 const p=seed(); p.allocations=p.allocations.filter(a=>a.projectId!=='Orion');
 expect(projectMetrics(p,'Orion').forecastSpend).toBeNull();
 p.projects[1].completed=201;
 expect(()=>projectMetrics(p,'Orion')).toThrow();
});
it('rejects simulation on a corrupt allocation snapshot', () => {
 const p=seed(); p.allocations.push({...p.allocations[5]});
 expect(()=>simulate(p,'Horizon','Orion',['W001'])).toThrow();
});
