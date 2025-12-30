
import React, { useState } from 'react';
import './SettlePaymentModal.css';

const SettlePaymentModal = ({ orderTotal, onClose, onConfirmSettle }) => {
    const [paymentMethod, setPaymentMethod] = useState('Cash');
    const [cashReceived, setCashReceived] = useState('');
    const [change, setChange] = useState(0);

    const handleCashChange = (e) => {
        const value = e.target.value;
        setCashReceived(value);
        if (paymentMethod === 'Cash' && parseFloat(value) >= orderTotal) {
            setChange(parseFloat(value) - orderTotal);
        } else {
            setChange(0);
        }
    };

    const handleSettle = () => {
        onConfirmSettle({ method: paymentMethod, amount: orderTotal });
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content settle-payment-modal">
                <h2>Settle Payment</h2>
                <div className="order-total">
                    <span>Total:</span>
                    <span>₹{orderTotal.toFixed(2)}</span>
                </div>
                <div className="payment-methods">
                    <button 
                        className={`method-button ${paymentMethod === 'Cash' ? 'active' : ''}`}
                        onClick={() => setPaymentMethod('Cash')}
                    >
                        Cash
                    </button>
                    <button 
                        className={`method-button ${paymentMethod === 'Card' ? 'active' : ''}`}
                        onClick={() => setPaymentMethod('Card')}
                    >
                        Card
                    </button>
                    <button 
                        className={`method-button ${paymentMethod === 'UPI' ? 'active' : ''}`}
                        onClick={() => setPaymentMethod('UPI')}
                    >
                        UPI
                    </button>
                </div>
                {paymentMethod === 'Cash' && (
                    <div className="cash-details">
                        <div className="input-group">
                            <label>Cash Received:</label>
                            <input 
                                type="number" 
                                value={cashReceived}
                                onChange={handleCashChange} 
                                placeholder="Enter amount"
                            />
                        </div>
                        {change > 0 && (
                            <div className="change-display">
                                <span>Change:</span>
                                <span>₹{change.toFixed(2)}</span>
                            </div>
                        )}
                    </div>
                )}
                <div className="modal-actions">
                    <button className="action-button secondary" onClick={onClose}>Cancel</button>
                    <button className="action-button primary" onClick={handleSettle}>Settle</button>
                </div>
            </div>
        </div>
    );
};

export default SettlePaymentModal;
