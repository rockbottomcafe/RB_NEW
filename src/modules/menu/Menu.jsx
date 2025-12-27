
import React from 'react';
import './Menu.css';

const Menu = ({ menuItems, onAddItem, onEditItem, onDeleteItem }) => {
  return (
    <div className="menu-items-page">
      <div className="menu-items-header">
        <h2>Menu Items</h2>
        <div className="header-actions">
          <input type="text" placeholder="Search menu items..." className="search-bar" />
          <button className="action-button">Bulk Upload</button>
          <button className="action-button">Export</button>
          <button className="action-button primary" onClick={onAddItem}>+ Add Item</button>
        </div>
      </div>
      <table className="menu-items-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Category</th>
            <th>Price</th>
            <th>Food Type</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {menuItems.map(item => (
            <tr key={item.id}>
              <td>{item.name}</td>
              <td>{item.category}</td>
              <td>₹{item.price.toFixed(2)}</td>
              <td className="food-type-cell">
                <span className={`food-type-indicator ${item.foodType.toLowerCase()}`}></span>
                {item.foodType}
              </td>
              <td className="actions-cell">
                <button onClick={() => onEditItem(item)}>✏️</button>
                <button onClick={() => onDeleteItem(item.id)}>🗑️</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Menu;
