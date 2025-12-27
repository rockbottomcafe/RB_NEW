
import React from 'react';
import './OrderSummary.css';

const OrderSummary = ({ orderItems, onUpdateQuantity }) => {
  const calculateSubtotal = () => {
    return orderItems.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const subtotal = calculateSubtotal();
  const discount = 0;
  const total = subtotal - discount;

  return (
    <div className="order-summary">
      <h3>Current Order</h3>
      <div className="order-items-list">
        {orderItems.map(item => (
          <div key={item.id} className="order-item">
            <div className="item-info">
              <h4>{item.name}</h4>
              <p>₹{item.price.toFixed(2)}</p>
            </div>
            <div className="item-actions">
              <div className="quantity-control">
                <button onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}>-</button>
                <span>{item.quantity}</span>
                <button onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}>+</button>
              </div>
              <button className="delete-item-button" onClick={() => onUpdateQuantity(item.id, 0)}>🗑️</button>
            </div>
          </div>
        ))}
      </div>
      <div className="order-totals">
        <div className="total-row">
          <span>Subtotal</span>
          <span>₹{subtotal.toFixed(2)}</span>
        </div>
        <div className="total-row">
          <span>Discount</span>
          <span>₹{discount.toFixed(2)}</span>
        </div>
        <div className="total-row grand-total">
          <span>Total</span>
          <span>₹{total.toFixed(2)}</span>
        </div>
      </div>
      <div className="order-actions">
        <button className="place-order-button">Place / Update Order</button>
        <button className="print-bill-button">Print Bill</button>
        <button className="settle-payment-button">Settle Payment</button>
        <button className="clear-order-button">Clear Order</button>
      </div>
    </div>
  );
};

export default OrderSummary;
