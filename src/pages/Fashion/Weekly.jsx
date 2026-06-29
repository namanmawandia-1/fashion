import WeeklyReport from '../../components/WeeklyReport';
import { useWeeklyCtx } from '../WeeklyDataContext';
import Spinner from '../../components/Spinner';

export default function FashionWeekly() {
  const data = useWeeklyCtx();
  if (data.loading) return <Spinner label="Loading Fashion weekly data…" />;
  if (data.error)   return <div style={{ color: '#cc2200', padding: 20 }}>Error: {data.error}</div>;
  return <WeeklyReport cat="Fashion Offline" title="Fashion Offline GV" data={data} />;
}
