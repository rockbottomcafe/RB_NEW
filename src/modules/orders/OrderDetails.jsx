
import React from 'react';

const OrderDetails = ({ order, menuItems, onUpdateOrder, onClearOrder, onSettlePayment }) => {
  if (!order) {
    return <div>No items in the order yet.</div>;
  }

  const orderItemsWithPrices = order.items.map(itemName => {
    const menuItem = menuItems.find(mi => mi.name === itemName);
    return { name: itemName, price: menuItem ? menuItem.price : 0 };
  });

  const orderSummary = orderItemsWithPrices.reduce((acc, item) => {
    const existingItem = acc.find(i => i.name === item.name);
    if (existingItem) {
      existingItem.quantity++;
    } else {
      acc.push({ ...item, quantity: 1 });
    }
    return acc;
  }, []);

  const subtotal = orderSummary.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  return (
    <div className="order-details">
      <h3>Order Details</h3>
      <div className="order-items">
        {orderSummary.map(item => (
          <div key={item.name} className="order-item">
            <span>{item.name}</span>
            <div className="quantity-control">
              <button onClick={() => onUpdateOrder(item.name, item.quantity - 1)}>-</button>
              <span>{item.quantity}</span>
              <button onClick={() => onUpdateOrder(item.name, item.quantity + 1)}>+</button>
            </div>
            <span>${(item.price * item.quantity).toFixed(2)}</span>
          </div>
        ))}
      </div>
      <div className="order-summary">
        <p>Subtotal: ${subtotal.toFixed(2)}</p>
        {/* Add discount and tax logic here */}
        <p>Total: ${subtotal.toFixed(2)}</p>
      </div>
      <div className="order-actions">
        <button onClick={onClearOrder}>Clear</button>
        <button onClick={onSettlePayment}>Settle</button>
      </div>
    </div>
  );
};

export default OrderDetails;
