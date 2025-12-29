
import React from 'react';
import './Receipt.css';

const Receipt = ({ order, menuItems, appSettings }) => {
    const groupedItems = order.items.reduce((acc, item) => {
        acc[item] = (acc[item] || 0) + 1;
        return acc;
    }, {});

    const orderTotal = Object.entries(groupedItems).reduce((total, [itemName, quantity]) => {
        const menuItem = menuItems.find(mi => mi.name === itemName);
        return total + (menuItem ? menuItem.price * quantity : 0);
    }, 0);

    return (
        <div className="receipt-container">
            <div className="receipt-header">
                <h2>{appSettings.invoiceHeader}</h2>
                <p>Date: {new Date(order.date).toLocaleString()}</p>
                <p>Table: {order.table}</p>
                <p>Order ID: {order.id}</p>
            </div>

            <table className="receipt-table">
                <thead>
                    <tr>
                        <th className="col-item">Item</th>
                        <th className="col-qty">Qty</th>
                        <th className="col-price">Price</th>
                    </tr>
                </thead>
                <tbody>
                    {Object.entries(groupedItems).map(([itemName, quantity]) => {
                        const menuItem = menuItems.find(mi => mi.name === itemName);
                        return (
                            <tr key={itemName}>
                                <td>{itemName}</td>
                                <td className="col-qty">{quantity}</td>
                                <td className="col-price">{appSettings.currencySymbol}{(menuItem.price * quantity).toFixed(2)}</td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>

            <div className="receipt-total">
                <div className="total-row">
                    <span>Subtotal</span>
                    <span>{appSettings.currencySymbol}{orderTotal.toFixed(2)}</span>
                </div>
                <div className="total-row final-total">
                    <span>Total</span>
                    <span>{appSettings.currencySymbol}{orderTotal.toFixed(2)}</span>
                </div>
            </div>

            <div className="receipt-footer">
                <p>{appSettings.invoiceFooter}</p>
            </div>
        </div>
    );
};

export default Receipt;
