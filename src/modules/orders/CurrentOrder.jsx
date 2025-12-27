
import React, { useState } from 'react';
import './CurrentOrder.css';
import MenuGrid from './MenuGrid';
import OrderSummary from './OrderSummary';

const CurrentOrder = ({ menuItems, onBack, table }) => {
  const [currentOrder, setCurrentOrder] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const handleAddItemToOrder = (item) => {
    const existingItem = currentOrder.find(orderItem => orderItem.id === item.id);
    if (existingItem) {
      setCurrentOrder(currentOrder.map(orderItem =>
        orderItem.id === item.id ? { ...orderItem, quantity: orderItem.quantity + 1 } : orderItem
      ));
    } else {
      setCurrentOrder([...currentOrder, { ...item, quantity: 1 }]);
    }
  };

  const handleUpdateQuantity = (itemId, newQuantity) => {
    if (newQuantity <= 0) {
      setCurrentOrder(currentOrder.filter(item => item.id !== itemId));
    } else {
      setCurrentOrder(currentOrder.map(item =>
        item.id === itemId ? { ...item, quantity: newQuantity } : item
      ));
    }
  };
  
  const categories = ['All', ...new Set(menuItems.map(item => item.category))];

  const filteredMenuItems = menuItems.filter(item =>
    (activeCategory === 'All' || item.category === activeCategory) &&
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="current-order-page">
      <div className="menu-section">
        <div className="page-header">
          <h2>Table: {table.number}</h2>
          <button className="back-button" onClick={onBack}>Back to Floor Plan</button>
        </div>
        <div className="menu-controls">
          <input
            type="text"
            placeholder="Search menu..."
            className="search-menu-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <div className="category-filters">
            {categories.map(category => (
              <button
                key={category}
                className={`category-filter-button ${activeCategory === category ? 'active' : ''}`}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
        <MenuGrid
          items={filteredMenuItems}
          onAddItem={handleAddItemToOrder}
        />
      </div>
      <div className="order-summary-section">
        <OrderSummary
          orderItems={currentOrder}
          onUpdateQuantity={handleUpdateQuantity}
        />
      </div>
    </div>
  );
};

export default CurrentOrder;
