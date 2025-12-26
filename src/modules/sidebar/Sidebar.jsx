import React from 'react';
import './Sidebar.css';

const Sidebar = ({ activeTab, setActiveTab }) => {
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>Cafe Rock Bottom</h2>
        <span>COFFEE HOUSE</span>
      </div>
      <nav className="sidebar-nav">
        <a href="#" className={activeTab === 'dashboard' ? 'active' : ''} onClick={() => setActiveTab('dashboard')}>
          Dashboard
        </a>
        <a href="#" className={activeTab === 'floorplan' ? 'active' : ''} onClick={() => setActiveTab('floorplan')}>
          Dine In
        </a>
        <a href="#" className={activeTab === 'menu' ? 'active' : ''} onClick={() => setActiveTab('menu')}>
          Menu Items
        </a>
        <a href="#" className={activeTab === 'orders' ? 'active' : ''} onClick={() => setActiveTab('orders')}>
          Order History
        </a>
        <a href="#" className={activeTab === 'settings' ? 'active' : ''} onClick={() => setActiveTab('settings')}>
          Settings
        </a>
      </nav>
    </div>
  );
};

export default Sidebar;