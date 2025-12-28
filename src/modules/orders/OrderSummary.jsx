
import React from 'react';
import './OrderSummary.css';
import OrderItem from './OrderItem';

const OrderSummary = ({ order, menuItems, onUpdateOrder, onClearOrder, onSettlePayment, onPlaceOrder, onPrintBill }) => {

    const getGroupedItems = () => {
        if (!order) return [];
        const itemCounts = order.items.reduce((acc, itemName) => {
            acc[itemName] = (acc[itemName] || 0) + 1;
            return acc;
        }, {});

        return Object.keys(itemCounts).map(itemName => {
            const itemDetails = menuItems.find(mi => mi.name === itemName);
            // If itemDetails is not found, it means the item might have been removed from the menu
            // but still exists in the order. We should handle this gracefully.
            if (!itemDetails) {
                return {
                    name: itemName,
                    quantity: itemCounts[itemName],
                    price: 0, // Default price to 0 if not found
                    isMissing: true // Flag to indicate the item is missing
                };
            }
            return {
                name: itemName,
                quantity: itemCounts[itemName],
                price: itemDetails.price
            };
        });
    };

    const getOrderTotal = () => {
        if (!order) return 0;
        return order.items.reduce((total, itemName) => {
            const item = menuItems.find(mi => mi.name === itemName);
            return total + (item ? item.price : 0);
        }, 0);
    };

    const groupedItems = getGroupedItems();
    const total = getOrderTotal();
    const isBilled = order && order.status === 'Billed';

    return (
        <div className="order-summary">
            <h2>Current Order</h2>
            <div className="order-items">
                {groupedItems.length > 0 ? (
                    groupedItems.map((item, index) => (
                        <OrderItem 
                            key={index} 
                            item={item} 
                            onUpdateOrder={onUpdateOrder}
                        />
                    ))
                ) : (
                    <p className="empty-order">No items added yet.</p>
                )}
            </div>
            <div className="order-total">
                <p>Subtotal: <span>₹{total.toFixed(2)}</span></p>
                <p>Discount: <span>₹0.00</span></p>
                <p className="total">Total: <span>₹{total.toFixed(2)}</span></p>
            </div>
            <div className="order-actions">
                <button className="action-button place-order" onClick={onPlaceOrder} disabled={!order || isBilled}>
                    Place / Update Order
                </button>
                <button className="action-button print-bill" onClick={onPrintBill} disabled={!isBilled}>
                    Print Bill
                </button>
                <button className="action-button settle-payment" onClick={onSettlePayment} disabled={!order || isBilled}>
                    Settle Payment
                </button>
                <button className="action-button clear-order" onClick={onClearOrder} disabled={!order}>
                    Clear Order
                </button>
            </div>
        </div>
    );
};

export default OrderSummary;
