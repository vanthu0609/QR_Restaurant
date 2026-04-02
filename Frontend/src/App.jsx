import React, { useState } from 'react';
import MenuPage from './pages/Customer/MenuPage';
import StaffPage from './pages/Staff/StaffPage';
import AdminPage from './pages/Admin/AdminPage';

const tabs = [
  { key: 'customer', label: 'Khách hàng' },
  { key: 'staff', label: 'Nhân viên' },
  { key: 'admin', label: 'Quản lý' }
];

const App = () => {
  const [active, setActive] = useState('customer');

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <span className="brand">SmartSeafood</span>
          <p className="brand-tag">Hệ thống đặt món hải sản & quản lý nhà hàng</p>
        </div>
        <nav className="role-tabs">
          {tabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActive(tab.key)}
              className={active === tab.key ? 'tab-button active' : 'tab-button'}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="app-main">
        {active === 'customer' && <MenuPage />}
        {active === 'staff' && <StaffPage />}
        {active === 'admin' && <AdminPage />}
      </main>
    </div>
  );
};

export default App;
