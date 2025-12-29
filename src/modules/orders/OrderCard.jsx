
import React from 'react';
import { FiEye, FiPrinter, FiTrash } from 'react-icons/fi';
import './OrderCard.css';

const OrderCard = ({ order, onOpenViewOrderModal, onPrint, onDelete, menuItems }) => {

  const calculateTotal = (order) => {
    if (order.total) return order.total;
    // This logic should be aligned with how totals are calculated elsewhere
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

  const total = calculateTotal(order);

  return (
    <div className="order-card">
      <div className="order-card-header">
        <span className="order-id">#{order.id}</span>
        <span className={`order-status status-${order.status?.toLowerCase()}`}>{order.status}</span>
      </div>
      <div className="order-card-body">
        <p><strong>Table:</strong> {order.table}</p>
        <p><strong>Total:</strong> ₹{total.toFixed(2)}</p>
        <p><strong>Payment:</strong> {order.paymentMethod || order.payment}</p>
        <p><strong>Date:</strong> {new Date(order.date).toLocaleString()}</p>
      </div>
      <div className="order-card-footer">
        <button onClick={() => onOpenViewOrderModal(order)} className="action-button"><FiEye /></button>
        <button onClick={() => onPrint(order)} className="action-button"><FiPrinter /></button>
        <button onClick={() => onDelete(order.id)} className="action-button delete-button"><FiTrash /></button>
      </div>
    </div>
  );
};

export default OrderCard;
