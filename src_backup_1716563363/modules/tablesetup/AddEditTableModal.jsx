
import React, { useState, useEffect } from 'react';

const AddEditTableModal = ({ isOpen, onClose, onSave, table }) => {
  const [tableNumber, setTableNumber] = useState('');
  const [tableFloor, setTableFloor] = useState(1);

  useEffect(() => {
    if (table) {
      setTableNumber(table.number);
      setTableFloor(table.floor);
    } else {
      setTableNumber('');
      setTableFloor(1);
    }
  }, [table]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ ...table, number: tableNumber, floor: tableFloor });
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2>{table ? 'Edit Table' : 'Add Table'}</h2>
        <form onSubmit={handleSubmit}>
          <label>Table Number</label>
          <input type="text" value={tableNumber} onChange={(e) => setTableNumber(e.target.value)} required />
          <label>Floor</label>
          <input type="number" value={tableFloor} onChange={(e) => setTableFloor(e.target.value)} required />
          <div className="modal-actions">
            <button type="submit">Save</button>
            <button type="button" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddEditTableModal;
