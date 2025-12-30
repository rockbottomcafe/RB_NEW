
import React from 'react';
import './OrderItem.css';

const OrderItem = ({ item, onQuantityChange, onRemoveItem, onPriceChange, isMisc, isBilled }) => {
    const handleIncrease = () => {
        onQuantityChange(item.id, item.quantity + 1);
    };

    const handleDecrease = () => {
        onQuantityChange(item.id, item.quantity - 1);
    };

    const handleRemove = () => {
        onRemoveItem(item.id);
    };

    const handlePriceChange = (e) => {
        const newPrice = parseFloat(e.target.value);
        if (!isNaN(newPrice)) {
            onPriceChange(item.id, newPrice);
        }
    };

    return (
        <div className={`order-item ${isBilled ? 'billed' : ''}`}>
            <div className="item-details">
                <p className="item-name">{item.name}</p>
                {!isMisc && <p className="item-price">@ ₹{item.price.toFixed(2)}</p>}
                 {isMisc && (
                    <input
                        type="number"
                        className="item-price-input"
                        value={item.price}
                        onChange={handlePriceChange}
                        disabled={isBilled}
                    />
                )}
            </div>

            <div className="item-controls">
                <div className="quantity-control">
                    <button onClick={handleDecrease} disabled={isBilled || item.quantity <= 0}>-</button>
                    <span>{item.quantity}</span>
                    <button onClick={handleIncrease} disabled={isBilled}>+</button>
                </div>
                <p className="item-total">₹{(item.price * item.quantity).toFixed(2)}</p>
                <button onClick={handleRemove} className="remove-item-btn" disabled={isBilled}>🗑️</button>
            </div>
        </div>
    );
};

export default OrderItem;
