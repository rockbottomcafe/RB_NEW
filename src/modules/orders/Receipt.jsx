
import React from 'react';
import './Receipt.css';

const Receipt = ({ order, menuItems, appSettings }) => {

  const getGroupedItems = () => {
    if (!order) return [];
    const itemCounts = order.items.reduce((acc, itemName) => {
      acc[itemName] = (acc[itemName] || 0) + 1;
      return acc;
    }, {});

    return Object.keys(itemCounts).map(itemName => {
      const itemDetails = menuItems.find(mi => mi.name === itemName);
      return {
        name: itemName,
        quantity: itemCounts[itemName],
        price: itemDetails ? itemDetails.price : 0,
      };
    });
  };

  const getOrderTotal = () => {
    if (!order) return 0;
    return order.items.reduce((total, itemName) => {
      const item = menuItems.find(mi => mi.name === itemName);
      return total + (item ? item.price : 0);
    }, 0);
  };

  const groupedItems = getGroupedItems();
  const subtotal = getOrderTotal();
  const tax = subtotal * (parseFloat(appSettings.taxRate) / 100);
  const total = subtotal + tax;

  return (
    <div className="receipt">
        <div className="receipt-header">
            <h1>{appSettings.invoiceHeader}</h1>
            <p>Table: {order.table}</p>
            <p>{new Date(order.date).toLocaleString()}</p>
        </div>
        <div className="receipt-body">
            <table>
                <thead>
                    <tr>
                        <th>Item</th>
                        <th>Qty</th>
                        <th>Price</th>
                        <th>Total</th>
                    </tr>
                </thead>
                <tbody>
                    {groupedItems.map(item => (
                        <tr key={item.name}>
                            <td>{item.name}</td>
                            <td>{item.quantity}</td>
                            <td>{appSettings.currencySymbol}{item.price.toFixed(2)}</td>
                            <td>{appSettings.currencySymbol}{(item.price * item.quantity).toFixed(2)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
        <div className="receipt-footer">
            <div className="totals">
                <p>Subtotal: <span>{appSettings.currencySymbol}{subtotal.toFixed(2)}</span></p>
                <p>Tax ({appSettings.taxRate}%): <span>{appSettings.currencySymbol}{tax.toFixed(2)}</span></p>
                <p className="total">Total: <span>{appSettings.currencySymbol}{total.toFixed(2)}</span></p>
            </div>
            <p className="thank-you">{appSettings.invoiceFooter}</p>
        </div>
    </div>
  );
};

export default Receipt;
