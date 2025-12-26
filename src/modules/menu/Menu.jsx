import React from 'react';
import './Menu.css';

const Menu = () => {
  // Placeholder data for menu items
  const menuItems = [
    { id: 1, name: 'Pizza Margherita', price: 12.50, category: 'Main' },
    { id: 2, name: 'Caesar Salad', price: 8.00, category: 'Appetizer' },
    { id: 3, name: 'Spaghetti Carbonara', price: 15.00, category: 'Main' },
    { id: 4, name: 'Tiramisu', price: 6.50, category: 'Dessert' },
  ];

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
          </div>
        ))}
      </div>
    </div>
  );
};

export default Menu;
