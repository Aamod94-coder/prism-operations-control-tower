import { it, expect } from 'vitest';
import * as csv from './csv';
import { seed } from './seed';
import { validatePortfolio } from './validation';
import { load, save } from './state';
import { forecast, workingDays, dateValue } from './metrics';
import { projectMetrics, portfolioMetrics } from './calculations';
it('validates seed and demonstrates quality and labor forecasts', () => {
 const p=seed(); validatePortfolio(p);
 expect(p.projects).toHaveLength(5); expect(p.workers).toHaveLength(60);
 expect(projectMetrics(p,'Phoenix').qualityVariance).toBe(6);
 expect(portfolioMetrics(p).spend).toBeGreaterThan(0);
});
it('handles calendar boundaries and invalid dates', () => {
 expect(workingDays('2026-12-26','2026-12-28')).toBe(1);
 expect(forecast(8,8,'2026-12-26','2026-12-28').finish).toBe('2026-12-28');
 expect(forecast(0,0,'2026-12-21','2026-12-25').days).toBe(0);
 expect(()=>dateValue('2026-02-30')).toThrow();
 expect(()=>forecast(-1,8,'2026-12-21','2026-12-25')).toThrow();
});
it('round trips storage and recovers invalid data', () => {
 const store=new Map<string,string>();
 const adapter={getItem:(k:string)=>store.get(k)??null,setItem:(k:string,v:string)=>{store.set(k,v);}};
 save(adapter,seed()); expect(load(adapter).portfolio.workers).toHaveLength(60);
 store.set('prism-v1','{}'); expect(load(adapter).recovered).toBe(true);
});
it('rejects invalid cross-file worker assignments', () => {
 const result=csv.importPortfolio(
 'id,total,completed,due,skill,budget,spent,targetDefect\nP,10,0,2026-12-25,build,100,0,3',
 'id,skills,rate,hourlyCost,available\nW,build,8,12.5,true',
 'workerId,projectId\nW,missing','2026-12-21');
 expect(result.errors.length).toBeGreaterThan(0); expect(result.portfolio).toBeUndefined();
});
