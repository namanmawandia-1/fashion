import { createContext, useContext } from 'react';
import { useWeeklyData } from '../hooks/useWeeklyData';

const Ctx = createContext(null);

export function WeeklyDataProvider({ children }) {
  const data = useWeeklyData();
  return <Ctx.Provider value={data}>{children}</Ctx.Provider>;
}

export const useWeeklyCtx = () => useContext(Ctx);
