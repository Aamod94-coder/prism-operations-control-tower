import { describe, it, expect } from 'vitest';
import * as metrics from './metrics';
describe('forecast', () => {
  it('forecasts 100 units at 16 per day over seven weekdays', () => {
    expect(metrics.forecast(100, 16, '2026-12-21', '2026-12-25')).toMatchObject({ days: 7, finish: '2026-12-29', delay: 2 });
  });
  it('reports unavailable capacity without infinity', () => {
    expect(metrics.forecast(10, 0, '2026-12-21', '2026-12-25')).toMatchObject({ days: null, finish: null, delay: null });
  });
});
