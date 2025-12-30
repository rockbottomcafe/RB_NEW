
import React, { useRef } from 'react';
import * as XLSX from 'xlsx';
import './Menu.css';

const Menu = ({ menuItems, onOpenAddItemModal, onEditItem, onDeleteItem, onBulkAdd }) => {
  const fileInputRef = useRef(null);

  const handleBulkUpload = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const data = new Uint8Array(event.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const json = XLSX.utils.sheet_to_json(worksheet);
      onBulkAdd(json);
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  const handleExport = () => {
    const worksheet = XLSX.utils.json_to_sheet(menuItems);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Menu Items');
    XLSX.writeFile(workbook, 'menu-items.xlsx');
  };

  return (
    <div className="menu-items-page">
      <div className="menu-items-header">
        <h1>Menu Items</h1>
        <div className="header-actions">
          <input type="text" placeholder="Search menu items..." className="search-bar" />
          <div className="header-buttons">
            <input type="file" ref={fileInputRef} onChange={handleFileChange} style={{ display: 'none' }} accept=".xlsx, .xls" />
            <button className="action-button" onClick={handleBulkUpload}><span>&#8679;</span> Bulk Upload</button>
            <button className="action-button" onClick={handleExport}><span>&#8681;</span> Export</button>
            <button className="action-button primary" onClick={onOpenAddItemModal}><span>+</span> Add Item</button>
          </div>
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
                <span className={`food-type-badge ${item.foodType.toLowerCase()}`}>
                    <span className="food-type-indicator"></span>
                    {item.foodType}
                </span>
              </td>
              <td className="actions-cell">
                <button className="action-icon" onClick={() => onEditItem(item)}>✏️</button>
                <button className="action-icon delete" onClick={() => onDeleteItem(item.id)}>🗑️</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Menu;
