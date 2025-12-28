
import React from 'react';
import './OrderItem.css';

const OrderItem = ({ item, onUpdateOrder }) => {

    const handleIncrease = () => {
        onUpdateOrder(item.name, item.quantity + 1);
    };

    const handleDecrease = () => {
        onUpdateOrder(item.name, item.quantity - 1);
    };

    const handleRemove = () => {
        onUpdateOrder(item.name, 0);
    };

    if (item.isMissing) {
        return (
            <div className="order-item missing-item">
                <span>{item.name} (Removed)</span>
                <button onClick={handleRemove} className="remove-item-btn">×</button>
            </div>
        )
    }

    return (
        <div className="order-item">
            <div className="item-info">
                <span className="item-name">{item.name}</span>
                <span className="item-price">₹{(item.price * item.quantity).toFixed(2)}</span>
            </div>
            <div className="item-controls">
                <button onClick={handleDecrease}>-</button>
                <span>{item.quantity}</span>
                <button onClick={handleIncrease}>+</button>
                <button onClick={handleRemove} className="remove-item-btn">🗑️</button>
            </div>
        </div>
    );
};

export default OrderItem;
