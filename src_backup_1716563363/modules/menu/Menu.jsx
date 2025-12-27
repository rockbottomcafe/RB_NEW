
import React from 'react';
import './Menu.css';

const Menu = ({ menuItems = [], onAddItemToOrder }) => {
  return (
    <div className="menu">
      <h2>Menu</h2>
      <div className="menu-list">
        {menuItems.map(item => (
          <div key={item.id} className="menu-item">
            <div className="item-details">
              <span className="item-name">{item.name}</span>
              <span className="item-price">${item.price.toFixed(2)}</span>
            </div>
            <div className="item-category">{item.category}</div>
            <button className="add-to-order-btn" onClick={() => onAddItemToOrder(item.name)}>
              Add to Order
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Menu;
