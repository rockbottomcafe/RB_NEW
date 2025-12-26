import React from 'react';
import './Orders.css';

const Orders = () => {
  // Placeholder data for orders
  const orders = [
    { id: 1, table: 2, items: ['Pizza Margherita', 'Coca-Cola'], status: 'Pending' },
    { id: 2, table: 4, items: ['Caesar Salad'], status: 'In Progress' },
    { id: 3, table: 1, items: ['Spaghetti Carbonara', 'Tiramisu'], status: 'Completed' },
  ];

  return (
    <div className="orders">
      <h2>Orders</h2>
      <div className="order-list">
        {orders.map(order => (
          <div key={order.id} className={`order-card ${order.status.toLowerCase()}`}>
            <div className="order-header">
              <h3>Order #{order.id} - Table {order.table}</h3>
              <span className="order-status">{order.status}</span>
            </div>
            <ul className="order-items">
              {order.items.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Orders;
