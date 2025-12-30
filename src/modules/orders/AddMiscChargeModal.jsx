
import React, { useState } from 'react';
import './AddMiscChargeModal.css';

const AddMiscChargeModal = ({ order, onClose, onAddMiscCharge }) => {
  const [amount, setAmount] = useState(order.miscCharges || '');
  const [notes, setNotes] = useState(order.miscChargeNotes || '');

  const handleSave = () => {
    const chargeAmount = parseFloat(amount);
    if (isNaN(chargeAmount) || chargeAmount < 0) {
        // Basic validation
        return;
    }
    onAddMiscCharge(order.id, chargeAmount, notes);
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>Add/Edit Misc. Charge</h2>
          <button onClick={onClose} className="modal-close-button">&times;</button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label htmlFor="charge-amount">Amount</label>
            <input 
              id="charge-amount"
              type="number" 
              value={amount} 
              onChange={(e) => setAmount(e.target.value)} 
              placeholder="Enter amount"
            />
          </div>
          <div className="form-group">
            <label htmlFor="charge-notes">Notes</label>
            <input 
              id="charge-notes"
              type="text" 
              value={notes} 
              onChange={(e) => setNotes(e.target.value)} 
              placeholder="(Optional) e.g., Service Charge"
            />
          </div>
        </div>
        <div className="modal-footer">
          <button onClick={onClose} className="modal-button secondary">Cancel</button>
          <button onClick={handleSave} className="modal-button primary">Save</button>
        </div>
      </div>
    </div>
  );
};

export default AddMiscChargeModal;
