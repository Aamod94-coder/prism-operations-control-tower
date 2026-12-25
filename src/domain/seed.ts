import type { Portfolio, Worker } from './model';
export function seed(reference = '2026-12-21'): Portfolio {
  const projects = [
    { id:'Atlas', total:500, completed:300, due:'2026-12-25', skill:'review' },
    { id:'Orion', total:200, completed:100, due:'2026-12-25', skill:'build' },
    { id:'Phoenix', total:500, completed:200, due:'2026-12-25', skill:'quality' },
    { id:'Nova', total:400, completed:200, due:'2026-12-25', skill:'plan' },
    { id:'Horizon', total:100, completed:40, due:'2026-12-25', skill:'support' }
  ].map(p => ({...p, budget:50000, spent:10000, targetDefect:3}));
  const workers: Worker[] = [];
  const allocations: Portfolio['allocations'] = [];
  const groups: [string,number,string][] = [['Horizon',3,'support'],['Orion',2,'build'],['Atlas',20,'review'],['Phoenix',20,'quality'],['Nova',15,'plan']];
  for (const [projectId, count, skill] of groups) for (let i=0;i<count;i++) {
    const id = 'W' + String(workers.length+1).padStart(3,'0');
    workers.push({ id, skills: id === 'W001' ? [skill,'build'] : id === 'W004' ? [skill,'support'] : [skill], rate: workers.length < 5 ? 8 : 6 + workers.length % 5, hourlyCost:12.5 + (workers.length < 5 ? 0 : workers.length % 4), available:true });
    allocations.push({workerId:id,projectId});
  }
  return {reference, projects, workers, allocations, quality:projects.map(p => ({projectId:p.id, inspected:100, defective:p.id === 'Phoenix' ? 9 : 2})), revision:0, history:[]};
}
