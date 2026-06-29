import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout    from './components/Layout';
import { WeeklyDataProvider } from './pages/WeeklyDataContext';

import FashionD0     from './pages/Fashion/D0';
import FashionD1     from './pages/Fashion/D1';
import FashionWeekly from './pages/Fashion/Weekly';
import D2CWeekly     from './pages/D2C/Weekly';
import OnlineWeekly  from './pages/Online/Weekly';

export default function App() {
  return (
    <BrowserRouter>
      <WeeklyDataProvider>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Navigate to="/fashion/weekly" replace />} />
            <Route path="fashion/d0"     element={<FashionD0 />} />
            <Route path="fashion/d1"     element={<FashionD1 />} />
            <Route path="fashion/weekly" element={<FashionWeekly />} />
            <Route path="d2c/weekly"     element={<D2CWeekly />} />
            <Route path="online/weekly"  element={<OnlineWeekly />} />
          </Route>
        </Routes>
      </WeeklyDataProvider>
    </BrowserRouter>
  );
}
