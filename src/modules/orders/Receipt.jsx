
import React from 'react';
import './Receipt.css';

const Receipt = React.forwardRef(({ order, appSettings }, ref) => {
    if (!order) return null;

    const subtotal = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const total = subtotal - (order.discount || 0);

    return (
        <div ref={ref} className="receipt-container">
            <div className="receipt-header">
                {appSettings.logo && <img src={appSettings.logo} alt="Logo" className="receipt-logo" />}
                <h1>Cafe Rock Bottom</h1>
                <p>123 Rock Street, Music City</p>
                <p>Phone: (123) 456-7890</p>
            </div>
            <div className="receipt-info">
                <p><strong>Table:</strong> {order.table}</p>
                <p><strong>Order ID:</strong> {order.id}</p>
                <p><strong>Date:</strong> {new Date(order.date).toLocaleString()}</p>
            </div>
            <table className="receipt-items">
                <thead>
                    <tr>
                        <th>Item</th>
                        <th>Qty</th>
                        <th>Price</th>
                        <th>Total</th>
                    </tr>
                </thead>
                <tbody>
                    {order.items.map(item => (
                        <tr key={item.id}>
                            <td>{item.name}</td>
                            <td>{item.quantity}</td>
                            <td>{appSettings.currencySymbol}{item.price.toFixed(2)}</td>
                            <td>{appSettings.currencySymbol}{(item.price * item.quantity).toFixed(2)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <div className="receipt-summary">
                <div className="summary-row">
                    <span>Subtotal</span>
                    <span>{appSettings.currencySymbol}{subtotal.toFixed(2)}</span>
                </div>
                <div className="summary-row">
                    <span>Discount</span>
                    <span>-{appSettings.currencySymbol}{(order.discount || 0).toFixed(2)}</span>
                </div>
                <div className="summary-row total">
                    <span>Total</span>
                    <span>{appSettings.currencySymbol}{total.toFixed(2)}</span>
                </div>
            </div>
            <div className="receipt-footer">
                <p>Thank you for your visit!</p>
                <p>Please come again.</p>
            </div>
        </div>
    );
});

export default Receipt;
