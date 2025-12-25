import { useState } from 'react';
import './App.css';
import FloorPlan from './modules/floorplan/FloorPlan';
import Menu from './modules/menu/Menu';
import Orders from './modules/orders/Orders';
import Settings from './modules/settings/Settings';

function App() {
  const [activeTab, setActiveTab] = useState('floorplan');

  const renderContent = () => {
    switch (activeTab) {
      case 'floorplan':
        return <FloorPlan />;
      case 'menu':
        return <Menu />;
      case 'orders':
        return <Orders />;
      case 'settings':
        return <Settings />;
      default:
        return <FloorPlan />;
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Restaurant Floor Plan Management</h1>
        <nav>
          <button onClick={() => setActiveTab('floorplan')}>Floor Plan</button>
          <button onClick={() => setActiveTab('menu')}>Menu</button>
          <button onClick={() => setActiveTab('orders')}>Orders</button>
          <button onClick={() => setActiveTab('settings')}>Settings</button>
        </nav>
      </header>
      <main className="app-main">
        {renderContent()}
      </main>
    </div>
  );
}

export default App;
