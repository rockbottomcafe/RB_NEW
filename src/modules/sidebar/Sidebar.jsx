
import React from 'react';
import './Sidebar.css';

const Sidebar = ({ activeTab, onNavigate, appSettings }) => {
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        {appSettings.logo && <img src={appSettings.logo} alt="Logo" className="sidebar-logo" />}
        <span className="sidebar-title">Rock Bottom</span>
      </div>
      <ul className="sidebar-menu">
        <li className={activeTab === 'dashboard' ? 'active' : ''} onClick={() => onNavigate('dashboard')}>Dashboard</li>
        <li className={activeTab === 'dine-in' ? 'active' : ''} onClick={() => onNavigate('dine-in')}>Dine In</li>
        <li className={activeTab === 'menu-items' ? 'active' : ''} onClick={() => onNavigate('menu-items')}>Menu Items</li>
        <li className={activeTab === 'table-setup' ? 'active' : ''} onClick={() => onNavigate('table-setup')}>Table Setup</li>
        <li className={activeTab === 'order-history' ? 'active' : ''} onClick={() => onNavigate('order-history')}>Order History</li>
        <li className={activeTab === 'reports' ? 'active' : ''} onClick={() => onNavigate('reports')}>Reports</li>
        <li className={activeTab === 'settings' ? 'active' : ''} onClick={() => onNavigate('settings')}>Settings</li>
        <li className={activeTab === 'profile' ? 'active' : ''} onClick={() => onNavigate('profile')}>Profile</li>
        <li className={activeTab === 'help' ? 'active' : ''} onClick={() => onNavigate('help')}>Help</li>
      </ul>
    </div>
  );
};

export default Sidebar;
