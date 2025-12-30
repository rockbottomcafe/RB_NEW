
import React from 'react';
import './SettlePaymentModal.css';

const SettlePaymentModal = ({ order, onSettle, onClose, appSettings }) => {
    if (!order) return null;

    const subtotal = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const total = subtotal - (order.discount || 0);

    const handlePayment = (method) => {
        onSettle(order, method);
        onClose();
    };

    return (
        <div className="spm-modal-overlay">
            <div className="spm-modal">
                <div className="spm-modal-header">
                    <h2>Settle Payment for Table {order.table}</h2>
                    <button onClick={onClose} className="spm-close-button">&times;</button>
                </div>
                <div className="spm-modal-body">
                    <div className="spm-order-summary">
                        <h3>Order Summary</h3>
                        <div className="spm-summary-item">
                            <span>Subtotal</span>
                            <span>{appSettings.currencySymbol}{subtotal.toFixed(2)}</span>
                        </div>
                        <div className="spm-summary-item">
                            <span>Discount</span>
                            <span>-{appSettings.currencySymbol}{(order.discount || 0).toFixed(2)}</span>
                        </div>
                        <div className="spm-summary-item total">
                            <span>Total</span>
                            <span>{appSettings.currencySymbol}{total.toFixed(2)}</span>
                        </div>
                    </div>
                    <div className="spm-payment-options">
                        <h3>Choose Payment Method</h3>
                        <div className="spm-payment-buttons">
                            <button onClick={() => handlePayment('Cash')} className="spm-payment-button cash">
                                Cash
                            </button>
                            <button onClick={() => handlePayment('Card')} className="spm-payment-button card">
                                Card
                            </button>
                            <button onClick={() => handlePayment('UPI')} className="spm-payment-button upi">
                                UPI
                            </button>
                            <button onClick={() => handlePayment('Split')} className="spm-payment-button split">
                                Split
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SettlePaymentModal;
