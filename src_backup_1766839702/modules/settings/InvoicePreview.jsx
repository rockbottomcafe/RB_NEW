
import React from 'react';
import './InvoicePreview.css';

const InvoicePreview = ({ settings }) => {
  const { logo, invoiceHeader, invoiceFooter, currencySymbol, taxRate } = settings;

  // Mock data for preview
  const order = {
    id: '#12345-678',
    date: new Date().toLocaleDateString(),
    time: new Date().toLocaleTimeString(),
    items: [
      { name: 'Espresso', quantity: 2, price: 2.50 },
      { name: 'Croissant', quantity: 1, price: 3.00 },
    ],
  };

  const subtotal = order.items.reduce((acc, item) => acc + item.quantity * item.price, 0);
  const tax = subtotal * (parseFloat(taxRate) / 100 || 0);
  const total = subtotal + tax;

  return (
    <div className="invoice-preview">
      <div className="receipt">
        {logo && <img src={logo} alt="Logo" className="receipt-logo" />}
        <div className="receipt-header">
            {invoiceHeader}
        </div>
        <div className="receipt-info">
            <span>Date: {order.date}</span>
            <span>Time: {order.time}</span>
            <span>Order: {order.id}</span>
        </div>
        <table className="receipt-table">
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
        <div className="receipt-totals">
            <div>
                <span>Subtotal:</span>
                <span>{currencySymbol}{subtotal.toFixed(2)}</span>
            </div>
            <div>
                <span>Tax ({taxRate || 0}%):</span>
                <span>{currencySymbol}{tax.toFixed(2)}</span>
            </div>
            <div className="total">
                <span>Total:</span>
                <span>{currencySymbol}{total.toFixed(2)}</span>
            </div>
        </div>
        <div className="receipt-footer">
            {invoiceFooter}
        </div>
      </div>
    </div>
  );
};

export default InvoicePreview;
