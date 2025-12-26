import React, { useState } from 'react';
import './App.css';
import FloorPlan from './modules/floorplan/FloorPlan';
import Menu from './modules/menu/Menu';
import Orders from './modules/orders/Orders';
import Settings from './modules/settings/Settings';
import Sidebar from './modules/sidebar/Sidebar';

function App() {
  const [activeTab, setActiveTab] = useState('floorplan');
  const [theme, setTheme] = useState('light'); // Add theme state

  // Add state for tables, menu, orders, etc.
  const [tables, setTables] = useState([
    { id: 1, number: 1, status: 'available' },
    { id: 2, number: 2, status: 'occupied' },
    { id: 3, number: 3, status: 'available' },
    { id: 4, number: 4, status: 'reserved' },
  ]);
  const [menuItems, setMenuItems] = useState([
    { id: 1, name: 'Pizza', price: 12.99, category: 'Main Course' },
    { id: 2, name: 'Salad', price: 7.99, category: 'Appetizer' },
    { id: 3, name: 'Coke', price: 2.99, category: 'Beverage' },
  ]);
  const [orders, setOrders] = useState([
    { id: 1, table: 2, items: ['Pizza', 'Coke'], status: 'Pending' },
  ]);
  const [selectedTable, setSelectedTable] = useState(null);

  // Handlers to update state
  const handleTableSelect = (tableNumber) => {
    setSelectedTable(tableNumber);
  };

  const handleUpdateTableStatus = (tableNumber, newStatus) => {
    setTables(tables.map(t => t.number === tableNumber ? { ...t, status: newStatus } : t));
  };

  const handleAddItemToOrder = (itemName) => {
    // A simple example of adding an item to the first order
    if (orders.length > 0) {
      const updatedOrders = [...orders];
      updatedOrders[0].items.push(itemName);
      setOrders(updatedOrders);
    }
  };
  
  const handleUpdateOrderStatus = (orderId, newStatus) => {
    setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
  };
  
  const handleRemoveOrderItem = (orderId, itemToRemove) => {
    const updatedOrders = orders.map(order => {
      if (order.id === orderId) {
        return {
          ...order,
          items: order.items.filter(item => item !== itemToRemove),
        };
      }
      return order;
    });
    setOrders(updatedOrders);
  };


  const renderContent = () => {
    switch (activeTab) {
      case 'floorplan':
        return <FloorPlan tables={tables} selectedTable={selectedTable} onTableSelect={handleTableSelect} onUpdateTableStatus={handleUpdateTableStatus} />;
      case 'menu':
        return <Menu menuItems={menuItems} onAddItemToOrder={handleAddItemToOrder} />;
      case 'orders':
        return <Orders orders={orders} onUpdateStatus={handleUpdateOrderStatus} onRemoveItem={handleRemoveOrderItem} />;
      case 'settings':
        return <Settings theme={theme} onThemeChange={setTheme} />;
      default:
        return <FloorPlan tables={tables} selectedTable={selectedTable} onTableSelect={handleTableSelect} onUpdateTableStatus={handleUpdateTableStatus} />;
    }
  };

  return (
    <div className="app" data-theme={theme}>
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="app-content">
        <header className="app-header">
          {/* Clock and user profile can be added here later */}
        </header>
        <main className="app-main">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

export default App;