
import React from 'react';

const Orders = ({ orders, onUpdateStatus, onRemoveItem }) => {
  return (
    <div className="orders-container">
      <h2>All Orders</h2>
      <div className="order-list">
        {orders.map(order => (
          <div key={order.id} className="order-card">
            <div className="order-card-header">
              <span>Table {order.table}</span>
              <span>Order #{order.id}</span>
            </div>
            <div className="order-card-body">
              <ul>
                {order.items.map((item, index) => (
                  <li key={index}>
                    {item}
                    <button onClick={() => onRemoveItem(order.id, item)}>Remove</button>
                  </li>
                ))}
              </ul>
            </div>
            <div className="order-card-footer">
              <select value={order.status} onChange={(e) => onUpdateStatus(order.id, e.target.value)}>
                <option value="Pending">Pending</option>
                <option value="Billed">Billed</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Orders;
