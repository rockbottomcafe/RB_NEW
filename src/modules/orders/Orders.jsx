
import React from 'react';
import './Orders.css';

const Orders = ({ orders = [], onUpdateStatus, onRemoveItem }) => {
  return (
    <div className="orders">
      <div className="order-list">
        {orders.map(order => (
          <div key={order.id} className={`order-card ${order.status.toLowerCase()}`}>
            <div className="order-header">
              <h3>Order #{order.id} - Table {order.table}</h3>
              <span className="order-status">{order.status}</span>
            </div>
            <ul className="order-items">
              {order.items.map((item, index) => (
                <li key={index}>
                  {item}
                  <button className="remove-item-btn" onClick={() => onRemoveItem(order.id, item)}>
                    Remove
                  </button>
                </li>
              ))}
            </ul>
            <div className="order-actions">
              {order.status === 'Pending' && (
                <button onClick={() => onUpdateStatus(order.id, 'In Progress')}>
                  Mark as In Progress
                </button>
              )}
              {order.status === 'In Progress' && (
                <button onClick={() => onUpdateStatus(order.id, 'Completed')}>
                  Mark as Completed
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Orders;
