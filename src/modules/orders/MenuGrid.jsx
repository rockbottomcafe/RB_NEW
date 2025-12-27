
import React from 'react';
import './MenuGrid.css';

const MenuItemCard = ({ item, onAddItem }) => {
  const foodTypeClass = item.foodType === 'Veg' ? 'veg' : 'non-veg';

  return (
    <div className="menu-item-card">
      <div className="menu-item-card-header">
        <h3>{item.name}</h3>
        <span className={`menu-item-food-type ${foodTypeClass}`}></span>
      </div>
      <div className="menu-item-card-body">
        <p>{item.category}</p>
      </div>
      <div className="menu-item-card-footer">
        <span className="price">₹{item.price.toFixed(2)}</span>
        <button className="add-button" onClick={() => onAddItem(item.name)}>
          Add
        </button>
      </div>
    </div>
  );
};

const MenuGrid = ({ menuItems, onAddItem }) => {
  return (
    <div className="menu-grid">
      {menuItems.map(item => (
        <MenuItemCard key={item.id} item={item} onAddItem={onAddItem} />
      ))}
    </div>
  );
};

export default MenuGrid;
