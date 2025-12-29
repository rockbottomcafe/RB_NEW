
import React from 'react';
import './Sidebar.css';

const Sidebar = ({ activeTab, setActiveTab, appSettings }) => {
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        {appSettings.logo && <img src={appSettings.logo} alt="Logo" className="sidebar-logo" />}
        <span className="sidebar-title">Rock Bottom</span>
      </div>
      <ul className="sidebar-menu">
        <li className={activeTab === 'dashboard' ? 'active' : ''} onClick={() => setActiveTab('dashboard')}>Dashboard</li>
        <li className={activeTab === 'dine-in' ? 'active' : ''} onClick={() => setActiveTab('dine-in')}>Dine In</li>
        <li className={activeTab === 'menu-items' ? 'active' : ''} onClick={() => setActiveTab('menu-items')}>Menu Items</li>
        <li className={activeTab === 'table-setup' ? 'active' : ''} onClick={() => setActiveTab('table-setup')}>Table Setup</li>
        <li className={activeTab === 'order-history' ? 'active' : ''} onClick={() => setActiveTab('order-history')}>Order History</li>
        <li className={activeTab === 'reports' ? 'active' : ''} onClick={() => setActiveTab('reports')}>Reports</li>
        <li className={activeTab === 'settings' ? 'active' : ''} onClick={() => setActiveTab('settings')}>Settings</li>
        <li className={activeTab === 'profile' ? 'active' : ''} onClick={() => setActiveTab('profile')}>Profile</li>
        <li className={activeTab === 'help' ? 'active' : ''} onClick={() => setActiveTab('help')}>Help</li>
      </ul>
    </div>
  );
};

export default Sidebar;
