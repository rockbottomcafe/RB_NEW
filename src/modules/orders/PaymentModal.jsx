import React, { useState, useEffect } from 'react';
import './PaymentModal.css';

const PaymentModal = ({ totalAmount, onClose, onPaymentSuccess }) => {
    const [paymentMethod, setPaymentMethod] = useState('Cash');
    const [splitAmounts, setSplitAmounts] = useState({ Cash: 0, Card: 0, UPI: 0 });
    const [remainingAmount, setRemainingAmount] = useState(totalAmount);

    useEffect(() => {
        const totalSplit = Object.values(splitAmounts).reduce((acc, val) => acc + (parseFloat(val) || 0), 0);
        setRemainingAmount(totalAmount - totalSplit);
    }, [splitAmounts, totalAmount]);

    const handleSplitAmountChange = (method, value) => {
        setSplitAmounts(prev => ({ ...prev, [method]: value }));
    };

    const handleSettle = () => {
        if (paymentMethod === 'Split') {
            if (remainingAmount.toFixed(2) !== '0.00') {
                alert('The split amounts must equal the total amount.');
                return;
            }
            onPaymentSuccess(splitAmounts);
        } else {
            onPaymentSuccess(paymentMethod);
        }
    };

    return (
        <div className="modal-overlay">
            <div className="payment-modal">
                <h2>Settle Payment</h2>
                <div className="total-amount-display">
                    <span>Total Amount:</span>
                    <span className="amount">₹{totalAmount.toFixed(2)}</span>
                </div>
                <div className="payment-methods">
                    <button className={`method-button ${paymentMethod === 'Cash' ? 'active' : ''}`} onClick={() => setPaymentMethod('Cash')}>Cash</button>
                    <button className={`method-button ${paymentMethod === 'Card' ? 'active' : ''}`} onClick={() => setPaymentMethod('Card')}>Card</button>
                    <button className={`method-button ${paymentMethod === 'UPI' ? 'active' : ''}`} onClick={() => setPaymentMethod('UPI')}>UPI</button>
                    <button className={`method-button ${paymentMethod === 'Split' ? 'active' : ''}`} onClick={() => setPaymentMethod('Split')}>Split</button>
                </div>
                
                {paymentMethod === 'Split' && (
                    <div className="split-payment-section">
                        <h4>Split Payment</h4>
                        <div className="split-input-group">
                            <label>Cash</label>
                            <input type="number" value={splitAmounts.Cash} onChange={e => handleSplitAmountChange('Cash', e.target.value)} />
                        </div>
                        <div className="split-input-group">
                            <label>Card</label>
                            <input type="number" value={splitAmounts.Card} onChange={e => handleSplitAmountChange('Card', e.target.value)} />
                        </div>
                        <div className="split-input-group">
                            <label>UPI</label>
                            <input type="number" value={splitAmounts.UPI} onChange={e => handleSplitAmountChange('UPI', e.target.value)} />
                        </div>
                        <div className="remaining-amount">
                            Remaining: ₹{remainingAmount.toFixed(2)}
                        </div>
                    </div>
                )}

                <div className="modal-actions">
                    <button className="close-btn" onClick={onClose}>Close</button>
                    <button className="settle-btn" onClick={handleSettle}>Settle</button>
                </div>
            </div>
        </div>
    );
};

export default PaymentModal;
