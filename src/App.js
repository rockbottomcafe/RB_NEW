
import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/sidebar/Sidebar';
import Topbar from './components/topbar/Topbar';
import Dashboard from './modules/dashboard/Dashboard';
import DineIn from './modules/dinein/DineIn';
import Menu from './modules/menu/Menu';
import TableSetup from './modules/table-setup/TableSetup';
import OrderHistory from './modules/order-history/OrderHistory';
import Reports from './modules/reports/Reports';
import { menuItems as initialMenuItems, tables as initialTables } from './data';
import './App.css';

const App = () => {
  const [menuItems, setMenuItems] = useState(initialMenuItems);
  const [tables, setTables] = useState(initialTables);

  return (
    <Router>
      <div className="app">
        <Sidebar />
        <div className="main-content">
          <Topbar />
          <div className="page-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/dine-in" element={<DineIn tables={tables} menuItems={menuItems} />} />
              <Route path="/menu-items" element={<Menu menuItems={menuItems} />} />
              <Route path="/table-setup" element={<TableSetup tables={tables} setTables={setTables} />} />
              <Route path="/order-history" element={<OrderHistory />} />
              <Route path="/reports" element={<Reports />} />
            </Routes>
          </div>
        </div>
      </div>
    </Router>
  );
};

export default App;
