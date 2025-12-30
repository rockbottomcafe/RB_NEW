
import React, { useState } from 'react';
import OrderCard from './OrderCard';
import './Orders.css';

const Orders = ({ orders, menuItems, onDeleteOrder, onOpenViewOrderModal, appSettings }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredOrders = orders.filter(order => {
    const searchTermLower = searchTerm.toLowerCase();
    
    // Safely get payment methods as a searchable string
    let paymentMethodString = '';
    if (order.paymentMethod) {
        if (typeof order.paymentMethod === 'object') {
            paymentMethodString = Object.keys(order.paymentMethod).join(', ').toLowerCase();
        } else {
            paymentMethodString = order.paymentMethod.toString().toLowerCase();
        }
    }

    const statusString = (order.status || '').toLowerCase();

    return (
      order.id.toString().includes(searchTerm) ||
      order.table.toString().toLowerCase().includes(searchTermLower) ||
      paymentMethodString.includes(searchTermLower) ||
      statusString.includes(searchTermLower)
    );
  });

  return (
    <div className="order-history-container">
      <div className="order-history-header">
        <h1>Order History</h1>
        <p>View and manage past orders.</p>
      </div>
      <input
        type="text"
        placeholder="Search by Order ID, Table, Payment, or Status..."
        className="search-bar"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
      <div className="order-grid">
        {filteredOrders.length > 0 ? (
          filteredOrders.map(order => (
            <OrderCard
              key={order.id}
              order={order}
              menuItems={menuItems}
              onOpenViewOrderModal={onOpenViewOrderModal}
              onDelete={onDeleteOrder}
              appSettings={appSettings}
            />
          ))
        ) : (
          <p className="no-orders-message">No past orders found.</p>
        )}
      </div>
    </div>
  );
};

export default Orders;
