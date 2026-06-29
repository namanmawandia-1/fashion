import WeeklyReport from '../../components/WeeklyReport';
import { useWeeklyCtx } from '../WeeklyDataContext';
import Spinner from '../../components/Spinner';

export default function D2CWeekly() {
  const data = useWeeklyCtx();
  if (data.loading) return <Spinner label="Loading D2C weekly data…" />;
  if (data.error)   return <div style={{ color: '#cc2200', padding: 20 }}>Error: {data.error}</div>;
  return <WeeklyReport cat="D2C ROI" title="D2C ROI" data={data} />;
}
