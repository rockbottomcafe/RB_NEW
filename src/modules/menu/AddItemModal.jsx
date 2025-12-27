
import React, { useState } from 'react';
import './AddItemModal.css';

const AddItemModal = ({ isOpen, onClose, onAddItem }) => {
  const [itemName, setItemName] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [itemCategory, setItemCategory] = useState('Main Course');
  const [itemFoodType, setItemFoodType] = useState('Veg');

  const handleSubmit = (e) => {
    e.preventDefault();
    onAddItem({ 
      name: itemName, 
      price: parseFloat(itemPrice), 
      category: itemCategory,
      foodType: itemFoodType
    });
    setItemName('');
    setItemPrice('');
    setItemCategory('Main Course');
    setItemFoodType('Veg');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="add-item-modal-content" onClick={e => e.stopPropagation()}>
        <h2>Add New Menu Item</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Name</label>
              <input type="text" value={itemName} onChange={(e) => setItemName(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Price</label>
              <input type="number" value={itemPrice} onChange={(e) => setItemPrice(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select value={itemCategory} onChange={(e) => setItemCategory(e.target.value)}>
                <option value="Main Course">Main Course</option>
                <option value="Appetizer">Appetizer</option>
                <option value="Beverage">Beverage</option>
                <option value="Dessert">Dessert</option>
              </select>
            </div>
            <div className="form-group">
              <label>Food Type</label>
              <select value={itemFoodType} onChange={(e) => setItemFoodType(e.target.value)}>
                <option value="Veg">Veg</option>
                <option value="Non-Veg">Non-Veg</option>
              </select>
            </div>
          </div>
          <div className="modal-actions">
            <button type="submit" className="primary">Save</button>
            <button type="button" className="secondary" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddItemModal;
