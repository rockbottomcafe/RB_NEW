
import React from 'react';
import './MenuGrid.css';

const MenuGrid = ({ items, onAddItem }) => {
  return (
    <div className="menu-grid">
      {items.map(item => (
        <div key={item.id} className="menu-item-card">
          <div>
            <div className="item-header">
              <h4 className="item-name">{item.name}</h4>
              <span className={`food-type-indicator ${item.foodType && item.foodType.toLowerCase()}`}></span>
            </div>
            <div className="item-details">
              <p className="item-price">₹{item.price.toFixed(2)}</p>
              <p className="item-category">{item.category}</p>
            </div>
          </div>
          <button className="add-to-order-button" onClick={() => onAddItem(item)}>
            Add
          </button>
        </div>
      ))}
    </div>
  );
};

export default MenuGrid;
