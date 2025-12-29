
import React, { useState } from 'react';
import OrderCard from './OrderCard';
import './Orders.css';

const Orders = ({ orders, menuItems, onDeleteOrder, onOpenViewOrderModal }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const calculateTotal = (order) => {
    if (order.total) return order.total;
    if (order.items.length > 0 && typeof order.items[0] === 'object') {
        return order.items.reduce((total, item) => {
            return total + (item.price * item.quantity);
        }, 0) - (order.discount || 0);
    }
    return order.items.reduce((acc, itemName) => {
      const menuItem = menuItems.find(mi => mi.name === itemName);
      return acc + (menuItem ? menuItem.price : 0);
    }, 0);
  };

  const filteredOrders = orders.filter(order =>
    order.id.toString().includes(searchTerm) ||
    order.table.toString().toLowerCase().includes(searchTerm.toLowerCase()) ||
    (order.paymentMethod && order.paymentMethod.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handlePrint = (order) => {
    const printContent = `
      <html>
        <head>
          <title>Order #${order.id}</title>
          <style>
            body { font-family: sans-serif; }
            .invoice-box { max-width: 800px; margin: auto; padding: 30px; border: 1px solid #eee; box-shadow: 0 0 10px rgba(0, 0, 0, .15); font-size: 16px; line-height: 24px; color: #555; }
            .invoice-box table { width: 100%; line-height: inherit; text-align: left; }
            .invoice-box table td { padding: 5px; vertical-align: top; }
            .invoice-box table tr.top table td { padding-bottom: 20px; }
            .invoice-box table tr.heading td { background: #eee; border-bottom: 1px solid #ddd; font-weight: bold; }
            .invoice-box table tr.item td { border-bottom: 1px solid #eee; }
            .invoice-box table tr.total td:nth-child(2) { border-top: 2px solid #eee; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="invoice-box">
            <table>
              <tr class="top">
                <td colspan="2">
                  <table>
                    <tr>
                      <td>
                        Invoice #: ${order.id}<br>
                        Created: ${new Date(order.date).toLocaleDateString()}<br>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
              <tr class="heading">
                <td>Item</td>
                <td>Price</td>
              </tr>
              ${order.items.map(item => {
                const isObject = typeof item === 'object' && item !== null;
                const itemName = isObject ? item.name : item;
                const quantity = isObject ? ` x ${item.quantity}` : '';
                const menuItem = menuItems.find(mi => mi.name === itemName);
                const price = isObject ? item.price : (menuItem ? menuItem.price : 0);
                return `
                  <tr class="item">
                    <td>${itemName}${quantity}</td>
                    <td>₹${price.toFixed(2)}</td>
                  </tr>
                `;
              }).join('')}
              <tr class="total">
                <td></td>
                <td>Total: ₹${calculateTotal(order).toFixed(2)}</td>
              </tr>
            </table>
          </div>
        </body>
      </html>
    `;
    const printWindow = window.open('', '_blank');
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div className="order-history-container">
      <div className="order-history-header">
        <h1>Order History</h1>
        <p>View and manage past orders.</p>
      </div>
      <input
        type="text"
        placeholder="Search by Order ID, Table, or Payment Method..."
        className="search-bar"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
      <div className="order-grid">
        {filteredOrders.map(order => (
          <OrderCard
            key={order.id}
            order={order}
            menuItems={menuItems}
            onOpenViewOrderModal={onOpenViewOrderModal}
            onPrint={handlePrint}
            onDelete={onDeleteOrder}
          />
        ))}
      </div>
    </div>
  );
};

export default Orders;
