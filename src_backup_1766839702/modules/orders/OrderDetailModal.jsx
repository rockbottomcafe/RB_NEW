import React from 'react';

const OrderDetailModal = ({ order, menuItems, onClose }) => {
  if (!order) return null;

  const calculateTotal = () => {
    return order.items.reduce((acc, itemName) => {
      const menuItem = menuItems.find(mi => mi.name === itemName);
      return acc + (menuItem ? menuItem.price : 0);
    }, 0);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button onClick={onClose} className="close-button">&times;</button>
        <h2>Order Details</h2>
        <p><strong>Order ID:</strong> #{order.id}</p>
        <p><strong>Table:</strong> {order.table}</p>
        <p><strong>Status:</strong> {order.status}</p>
        <p><strong>Payment:</strong> {order.paymentMethod}</p>
        <p><strong>Date:</strong> {new Date(order.date).toLocaleString()}</p>
        <h3>Items</h3>
        <ul>
          {order.items.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <p><strong>Total:</strong> ${calculateTotal().toFixed(2)}</p>
      </div>
    </div>
  );
};

export default OrderDetailModal;
