
import React from 'react';
import * as XLSX from 'xlsx';
import './Menu.css';

const BulkAddModal = ({ onClose, onBulkAdd }) => {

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
      onClose(); 
    };
    reader.readAsArrayBuffer(file);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Bulk Add Menu Items</h2>
        <p>Upload an Excel file (.xlsx or .xls) with the following columns: name, category, price, foodType</p>
        <input type="file" onChange={handleFileChange} accept=".xlsx, .xls" />
        <div className="modal-actions">
          <button className="secondary-button" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
};

export default BulkAddModal;
