import WeeklyReport from '../../components/WeeklyReport';
import { useWeeklyCtx } from '../WeeklyDataContext';
import Spinner from '../../components/Spinner';

export default function OnlineWeekly() {
  const data = useWeeklyCtx();
  if (data.loading) return <Spinner label="Loading Online/Ecom weekly data…" />;
  if (data.error)   return <div style={{ color: '#cc2200', padding: 20 }}>Error: {data.error}</div>;
  return <WeeklyReport cat="Online/Ecom" title="Online / Ecom" data={data} />;
}
