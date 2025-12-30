
import React from 'react';
import './PrintableInvoice.css';

const PrintableInvoice = React.forwardRef(({ order, settings }, ref) => {
    if (!order) {
        return null;
    }

    const { logo, currencySymbol } = settings;

    const subtotal = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const discount = order.discount || 0;
    const total = subtotal - discount;

    return (
        <div className="invoice-container" ref={ref}>
            <div className="invoice-header">
                {logo && <img src={logo} alt="logo" className="invoice-logo" />}
                <div className="cafe-name">Cafe Rock Bottom</div>
                <div className="cafe-tagline">Bold and True, only for You..!!</div>
                <div className="cafe-address">41, Mangalmurti Sq, Jaitala road, Nagpur-440022</div>
                <div className="cafe-fssai">FSSAI No - 21524078002234</div>
            </div>

            <div className="order-details">
                <span>Order #{order.id ? order.id.slice(-5) : 'N/A'}</span> | <span>Table: {order.table}</span>
                <div>{new Date(order.date).toLocaleString()}</div>
            </div>

            <div className="invoice-items">
                <table>
                    <thead>
                        <tr>
                            <th>Item</th>
                            <th>Qty</th>
                            <th>Price</th>
                        </tr>
                    </thead>
                    <tbody>
                        {order.items.map((item, index) => (
                            <tr key={index}>
                                <td>{item.name}</td>
                                <td>{item.quantity}</td>
                                <td>{currencySymbol}{item.price.toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="invoice-summary">
                <div className="summary-item">
                    <span>Subtotal:</span>
                    <span>{currencySymbol}{subtotal.toFixed(2)}</span>
                </div>
                <div className="summary-item">
                    <span>Discount:</span>
                    <span>-{currencySymbol}{discount.toFixed(2)}</span>
                </div>
                <div className="summary-item total">
                    <span>TOTAL:</span>
                    <span>{currencySymbol}{total.toFixed(2)}</span>
                </div>
            </div>

            <div className="invoice-footer">
                <div>* Use Code "RB10" next time for discount *</div>
                <div>We arrange B'day parties at our spacious cafe..!!</div>
                <div className="thank-you">Thank you for your visit!</div>
            </div>
        </div>
    );
});

export default PrintableInvoice;
