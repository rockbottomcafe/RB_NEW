
import React, { useState, useMemo } from 'react';
import './CurrentOrder.css';
import '../menu/MenuList.css';

const CurrentOrder = ({ order, menuItems, onAddItemToOrder, onBackToFloorPlan, onUpdateOrderItem, onUpdateOrderDiscount, onClearOrder, onSettlePayment, onPlaceOrder, onPrintBill, onAddMiscCharge, onRemoveOrderItem, appSettings }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [activeCategory, setActiveCategory] = useState('All');

    const categories = useMemo(() => ['All', ...new Set(menuItems.map(item => item.category))], [menuItems]);

    const filteredMenuItems = useMemo(() => {
        return menuItems.filter(item => {
            const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
            const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
            return matchesCategory && matchesSearch;
        });
    }, [menuItems, searchTerm, activeCategory]);

    if (!order) {
        return <div className="current-order-container">No order selected.</div>;
    }

    const orderSubtotal = order.items.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const orderTotal = orderSubtotal - order.discount + (order.miscCharges || 0);

    const timeSincePlaced = order.date ? Math.floor((new Date() - new Date(order.date)) / 60000) : null;
    const isPlaced = order.status === 'Placed' || order.status === 'Billed';

    return (
        <div className="current-order-container">
            <div className="menu-side">
                <div className="menu-search-bar">
                    <input
                        type="text"
                        placeholder="Search menu..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="menu-category-tabs">
                    {categories.map(category => (
                        <button
                            key={category}
                            className={`category-tab ${activeCategory === category ? 'active' : ''}`}
                            onClick={() => setActiveCategory(category)}
                        >
                            {category}
                        </button>
                    ))}
                </div>
                <div className="menu-list-container">
                    {filteredMenuItems.map(item => (
                        <div key={item.id} className="menu-list-item">
                            <div>
                                <div className="menu-item-name">{item.name} {item.isVeg ? <span className="veg-indicator"></span> : <span className="non-veg-indicator"></span>}</div>
                                <div className="menu-item-price">{appSettings.currencySymbol}{item.price.toFixed(2)}</div>
                            </div>
                            <button className="add-item-button" onClick={() => onAddItemToOrder(order.id, item)}>Add</button>
                        </div>
                    ))}
                </div>
            </div>

            <div className="order-details-side">
                <div className="order-header">
                    <button className="back-button" onClick={onBackToFloorPlan}>&larr;</button>
                    <h2>Table {order.table}</h2>
                    <div className={`order-status-chip ${order.status.toLowerCase()}`}>
                        {order.status === 'Pending' ? 'Not Yet Placed' : order.status}
                        {timeSincePlaced !== null && ` (${timeSincePlaced} min)`}
                    </div>
                </div>
                <div className="order-id-chip">Order ID: {order.id}</div>
                
                <div className="order-items-list">
                    {order.items.length === 0 ? (
                        <p className="empty-order-message">No items added yet. Click on the menu to add items.</p>
                    ) : (
                        order.items.map(item => (
                            <div key={item.id} className="order-item">
                                <div className="item-info">
                                    <span className="item-name">{item.name}</span>
                                    <span className="item-price">{appSettings.currencySymbol}{item.price.toFixed(2)}</span>
                                </div>
                                <div className="item-actions">
                                    <div className="quantity-control">
                                        <button onClick={() => onUpdateOrderItem(order.id, item.id, item.quantity - 1)} disabled={item.quantity <= 1}>-</button>
                                        <span>{item.quantity}</span>
                                        <button onClick={() => onUpdateOrderItem(order.id, item.id, item.quantity + 1)}>+</button>
                                    </div>
                                    <span className="item-total">{appSettings.currencySymbol}{(item.price * item.quantity).toFixed(2)}</span>
                                    <button className="remove-item-button" onClick={() => onRemoveOrderItem(order.id, item.id)}>&times;</button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="order-summary">
                    <div className="summary-row">
                        <span>Subtotal</span>
                        <span>{appSettings.currencySymbol}{orderSubtotal.toFixed(2)}</span>
                    </div>
                    <div className="summary-row discount-row">
                        <span>Discount</span>
                        <div className="discount-input">
                            <span>{appSettings.currencySymbol}</span>
                            <input type="number" value={order.discount} onChange={(e) => onUpdateOrderDiscount(order.id, parseFloat(e.target.value) || 0)} />
                        </div>
                    </div>
                    {order.miscCharges > 0 && (
                         <div className="summary-row">
                            <span>{order.miscChargeNotes || 'MISC Charges'}</span>
                            <span>{appSettings.currencySymbol}{order.miscCharges.toFixed(2)}</span>
                        </div>
                    )}
                    <div className="summary-row total-row">
                        <span>Total</span>
                        <span>{appSettings.currencySymbol}{orderTotal.toFixed(2)}</span>
                    </div>
                </div>
                <div className="order-actions">
                    <button className="action-button secondary" onClick={() => onAddMiscCharge(order)} disabled={!isPlaced}>Add MISC Charges</button>
                    <button className="action-button primary" onClick={() => onPlaceOrder(order.id)} disabled={order.items.length === 0 || isPlaced}>
                        Place Order
                    </button>
                    <button className="action-button secondary" onClick={() => onPrintBill(order.id)} disabled={!isPlaced}>Print Bill</button>
                    <button className="action-button success" onClick={() => onSettlePayment(order)} disabled={!isPlaced}>Settle Payment</button>
                    <button className="action-button danger" onClick={() => onClearOrder(order)}>Clear Order</button>
                </div>
            </div>
        </div>
    );
};

export default CurrentOrder;
