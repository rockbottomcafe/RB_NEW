
import React, { useState } from 'react';
import './CurrentOrder.css';
import MenuGrid from './MenuGrid';
import OrderSummary from './OrderSummary';

const CurrentOrder = ({
  selectedTable,
  menuItems,
  orders,
  onAddItemToOrder,
  onBackToFloorPlan,
  onUpdateOrder,
  onClearOrder,
  onSettlePayment
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const currentOrder = orders.find(
    o => o.table === selectedTable && o.status !== 'Completed'
  );

  const categories = ['All', ...new Set(menuItems.map(item => item.category))];

  const filteredMenuItems = menuItems.filter(item => {
    const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="current-order-page">
      <div className="co-header">
        <h1>Table: {selectedTable}</h1>
        <button className="back-button" onClick={onBackToFloorPlan}>
          &larr; Back to Floor Plan
        </button>
      </div>
      <div className="co-content">
        <div className="menu-section">
          <div className="menu-filters">
            <input
              type="search"
              placeholder="Search menu..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
            <div className="category-filters">
              {categories.map(category => (
                <button
                  key={category}
                  className={activeCategory === category ? 'active' : ''}
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
          <MenuGrid menuItems={filteredMenuItems} onAddItem={onAddItemToOrder} />
        </div>
        <OrderSummary 
          order={currentOrder} 
          menuItems={menuItems} 
          onUpdateOrder={onUpdateOrder}
          onClearOrder={onClearOrder}
          onSettlePayment={onSettlePayment}
        />
      </div>
    </div>
  );
};

export default CurrentOrder;
