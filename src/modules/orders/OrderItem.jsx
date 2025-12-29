
import React from 'react';
import './OrderItem.css';

const OrderItem = ({ item, onUpdateOrder }) => {
    const handleIncrease = () => {
        onUpdateOrder(item.name, item.quantity + 1);
    };

    const handleDecrease = () => {
        if (item.quantity > 0) {
            onUpdateOrder(item.name, item.quantity - 1);
        }
    };

    const handleRemove = () => {
        onUpdateOrder(item.name, 0);
    };

    if (item.isMissing) {
        return (
            <div className="order-item item-missing">
                <p>{item.name} (Not on menu)</p>
            </div>
        )
    }

    return (
        <div className="order-item">
            <div className="item-details">
                <p className="item-name">{item.name}</p>
                <p className="item-price">₹{item.price.toFixed(2)}</p>
            </div>
            <div className="item-quantity">
                <button onClick={handleDecrease} className="quantity-control">-</button>
                <span className="quantity-display">{item.quantity}</span>
                <button onClick={handleIncrease} className="quantity-control">+</button>
            </div>
            <button onClick={handleRemove} className="remove-item">🗑️</button>
        </div>
    );
};

export default OrderItem;
