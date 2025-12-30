
import React, { useState, useMemo } from 'react';
import './CurrentOrder.css';

const CurrentOrder = ({
  order,
  menuItems,
  onAddItemToOrder,
  onBackToFloorPlan,
  onUpdateOrderItem,
  onUpdateOrderDiscount,
  onClearOrder,
  onSettlePayment,
  onPlaceOrder,
  onPrintBill,
  onAddMiscCharge,
  onRemoveOrderItem,
  appSettings,
}) => {
  const [discount, setDiscount] = useState(order.discount || 0);
  const [miscCharges, setMiscCharges] = useState(order.miscCharges || 0);
  const [miscChargeNotes, setMiscChargeNotes] = useState(order.miscChargeNotes || '');
  const [searchTerm, setSearchTerm] = useState('');

  const subtotal = useMemo(() => 
    order.items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [order.items]
  );

  const total = subtotal - discount + miscCharges;

  const handleDiscountChange = (e) => {
    const newDiscount = parseFloat(e.target.value) || 0;
    setDiscount(newDiscount);
    onUpdateOrderDiscount(order.id, newDiscount);
  };

  const filteredMenuItems = menuItems.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="current-order-page">
      <div className="menu-section">
        <div className="menu-header">
          <h2>Menu</h2>
          <input 
            type="text" 
            placeholder="Search menu..." 
            className="menu-search" 
            value={searchTerm} 
            onChange={(e) => setSearchTerm(e.target.value)} 
          />
        </div>
        <div className="menu-list">
          {filteredMenuItems.map(item => (
            <div key={item.id} className="menu-item-card">
              <span>{item.name} - {appSettings.currencySymbol}{item.price.toFixed(2)}</span>
              <button onClick={() => onAddItemToOrder(order.id, item)}>Add</button>
            </div>
          ))}
        </div>
      </div>

      <div className="order-section">
        <div className="order-header">
          <button className="back-button" onClick={onBackToFloorPlan}>&larr;</button>
          <h1>Table {order.table}</h1>
          <span className={`order-status ${order.status.toLowerCase()}`}>{order.status}</span>
        </div>

        <div className="order-id">Order ID: {order.id}</div>

        <div className="order-items-list">
          {order.items.map(item => (
            <div key={item.id} className="order-item-card">
              <div className="item-info">
                <span>{item.name}</span>
                <span>{appSettings.currencySymbol}{item.price.toFixed(2)}</span>
              </div>
              <div className="item-controls">
                <button onClick={() => onUpdateOrderItem(order.id, item.id, item.quantity - 1)} disabled={item.quantity <= 1}>-</button>
                <span>{item.quantity}</span>
                <button onClick={() => onUpdateOrderItem(order.id, item.id, item.quantity + 1)}>+</button>
                <span className="item-total">{appSettings.currencySymbol}{(item.price * item.quantity).toFixed(2)}</span>
                <button className="remove-item" onClick={() => onRemoveOrderItem(order.id, item.id)}>x</button>
              </div>
            </div>
          ))}
        </div>

        <div className="order-summary">
          <div className="summary-row">
            <span>Subtotal</span>
            <span>{appSettings.currencySymbol}{subtotal.toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Discount</span>
            <input type="number" value={discount} onChange={handleDiscountChange} className="discount-input" />
          </div>
          <div className="summary-row">
            <span>Total</span>
            <span>{appSettings.currencySymbol}{total.toFixed(2)}</span>
          </div>
        </div>

        <div className="order-actions">
            <button className="secondary-button" onClick={() => onAddMiscCharge(order)}>Add MISC Charges</button>
        </div>
        
        <div className="order-footer">
          <button className="primary-button" onClick={() => onPlaceOrder(order.id)} disabled={order.status !== 'Pending'}>Place Order</button>
        </div>
      </div>
    </div>
  );
};

export default CurrentOrder;
