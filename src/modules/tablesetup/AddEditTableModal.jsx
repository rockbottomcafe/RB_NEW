
import React, { useState, useEffect } from 'react';
import './AddEditTableModal.css';

const AddEditTableModal = ({ isOpen, onClose, onSave, table }) => {
  const [tableNumber, setTableNumber] = useState('');
  const [floor, setFloor] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (table) {
        setTableNumber(table.number || '');
        setFloor(table.floor || '');
      } else {
        setTableNumber('');
        setFloor('');
      }
    }
  }, [table, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const numberValue = tableNumber.startsWith('C') ? tableNumber : parseInt(tableNumber, 10);
    onSave({ ...table, number: numberValue, floor: parseInt(floor, 10) });
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2>{table ? 'Edit Table' : 'Add Table'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="tableNumber">Table Name / Number</label>
              <input
                type="text"
                id="tableNumber"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                placeholder="e.g., 5 or C1 for counter"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="floor">Floor</label>
              <input
                type="number"
                id="floor"
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
                placeholder="e.g., 1"
                required
              />
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="cancel-button" onClick={onClose}>Cancel</button>
            <button type="submit">Save</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddEditTableModal;
