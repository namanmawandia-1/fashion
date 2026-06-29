import { NavLink, Outlet } from 'react-router-dom';

const NAV = [
  { label: 'Fashion GV',   items: [
    { to: '/fashion/d0',     label: 'D0 Live' },
    { to: '/fashion/d1',     label: 'D1 Summary' },
    { to: '/fashion/weekly', label: 'Weekly WoW' },
  ]},
  { label: 'D2C ROI',     items: [
    { to: '/d2c/weekly',     label: 'Weekly WoW' },
  ]},
  { label: 'Online / Ecom', items: [
    { to: '/online/weekly',  label: 'Weekly WoW' },
  ]},
];

export default function Layout() {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: "-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif" }}>
      {/* Sidebar */}
      <aside style={{ width: 200, background: '#1a1f2e', color: '#fff', flexShrink: 0, display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '18px 16px', borderBottom: '1px solid #2a3042' }}>
          <div style={{ fontWeight: 800, fontSize: 14, letterSpacing: '.3px' }}>📊 Reports</div>
          <div style={{ fontSize: 10, color: '#6b7594', marginTop: 2 }}>magicpin analytics</div>
        </div>
        <nav style={{ padding: '12px 0', flex: 1 }}>
          {NAV.map(group => (
            <div key={group.label} style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 9, fontWeight: 700, color: '#6b7594', letterSpacing: '1px', textTransform: 'uppercase', padding: '0 16px 6px' }}>
                {group.label}
              </div>
              {group.items.map(item => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  style={({ isActive }) => ({
                    display: 'block', padding: '7px 16px', fontSize: 12.5,
                    color: isActive ? '#fff' : '#a0a8c0',
                    background: isActive ? '#2d3554' : 'transparent',
                    textDecoration: 'none', borderLeft: isActive ? '3px solid #4f8ef7' : '3px solid transparent',
                    transition: 'all .15s',
                  })}
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div style={{ padding: '12px 16px', borderTop: '1px solid #2a3042', fontSize: 10, color: '#6b7594' }}>
          {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, background: '#eef0f3', padding: 16, overflowY: 'auto' }}>
        <Outlet />
      </main>
    </div>
  );
}
