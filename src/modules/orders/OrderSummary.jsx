
import React from 'react';
import './OrderSummary.css';

const OrderSummary = ({ 
  order, 
  menuItems, 
  onUpdateOrder, 
  onClearOrder, 
  onSettlePayment 
}) => {

  const getOrderTotal = () => {
    if (!order) return 0;
    return order.items.reduce((total, itemName) => {
      const item = menuItems.find(mi => mi.name === itemName);
      return total + (item ? item.price : 0);
    }, 0);
  };

  const getGroupedItems = () => {
    if (!order) return [];
    return order.items.reduce((acc, itemName) => {
      const existingItem = acc.find(i => i.name === itemName);
      if (existingItem) {
        existingItem.quantity++;
      } else {
        const itemDetails = menuItems.find(mi => mi.name === itemName);
        if (itemDetails) {
          acc.push({ name: itemName, quantity: 1, price: itemDetails.price });
        }
      }
      return acc;
    }, []);
  };

  const groupedItems = getGroupedItems();

  return (
    <div className="order-summary">
      <h2>Current Order</h2>
      <div className="order-items-list">
        {groupedItems.length === 0 ? (
          <p>No items added yet.</p>
        ) : (
          groupedItems.map(item => (
            <div key={item.name} className="order-item">
              <div className="order-item-details">
                <h4>{item.name}</h4>
                <p>₹{item.price.toFixed(2)}</p>
              </div>
              <div className="order-item-actions">
                <div className="quantity-control">
                  <button onClick={() => onUpdateOrder(item.name, item.quantity - 1)}>-</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => onUpdateOrder(item.name, item.quantity + 1)}>+</button>
                </div>
                <button 
                  className="delete-item-button"
                  onClick={() => onUpdateOrder(item.name, 0)}
                >
                  &#x1F5D1;
                </button>
              </div>
            </div>
          ))
        )}
      </div>
      
      {order && (
        <div className="order-summary-footer">
          <div className="summary-row">
            <span>Subtotal</span>
            <span>₹{getOrderTotal().toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Discount</span>
            <span>₹0.00</span>
          </div>
          <div className="summary-row total">
            <span>Total</span>
            <span>₹{getOrderTotal().toFixed(2)}</span>
          </div>
          <div className="order-actions">
            <button className="primary" onClick={onSettlePayment}>Place / Update Order</button>
            <button className="tertiary">Print Bill</button>
            <button className="secondary">Settle Payment</button>
            <button className="danger" onClick={onClearOrder}>Clear Order</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderSummary;
