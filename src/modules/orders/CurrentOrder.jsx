
import React, { useState, useEffect, useMemo, useRef } from 'react';
import './CurrentOrder.css';
import OrderItem from './OrderItem';
import SettlePaymentModal from './SettlePaymentModal';
import SearchableMenu from '../menu/SearchableMenu';
import OrderTimer from './OrderTimer';

const MISC_ITEM_ID = 9999;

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
    appSettings
}) => {
    const [localOrder, setLocalOrder] = useState(order);
    const [isSettleModalOpen, setSettleModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('all');

    useEffect(() => {
        setLocalOrder(order);
    }, [order]);

    const orderTotal = useMemo(() => 
        localOrder.items.reduce((acc, item) => acc + item.price * item.quantity, 0), 
    [localOrder.items]);

    const finalTotal = orderTotal - (localOrder.discount || 0);

    const handleItemQuantityChange = (itemId, newQuantity) => {
        if (newQuantity >= 0) {
            onUpdateOrderItem(itemId, newQuantity);
        }
    };

    const handleRemoveItem = (itemId) => {
        onRemoveOrderItem(itemId);
    };

    const handleItemPriceChange = (itemId, newPrice) => {
        onUpdateOrderItem(itemId, undefined, newPrice);
    };

    const handleDiscountChange = (e) => {
        onUpdateOrderDiscount(parseFloat(e.target.value) || 0);
    };

    const handleUpdateOrder = () => {
        onPlaceOrder(localOrder);
    };

    const handleSettle = () => {
        setSettleModalOpen(true);
    };

    const handleConfirmSettle = (paymentInfo) => {
        onSettlePayment(paymentInfo, localOrder);
        setSettleModalOpen(false);
    };

    const handleAddMiscCharge = () => {
        if (localOrder.date) {
            const startTime = new Date(localOrder.date).getTime();
            const now = new Date().getTime();
            const durationInMinutes = Math.floor((now - startTime) / (1000 * 60));
            const miscCharge = durationInMinutes * 2.5;
            onAddMiscCharge(miscCharge);
        }
    };

    const isPlaced = localOrder && localOrder.status === 'Placed';
    const isBilled = localOrder && localOrder.status === 'Billed';

    const filteredMenuItems = useMemo(() => {
        if (activeTab === 'all') {
            return menuItems;
        }
        return menuItems.filter(item => item.category === activeTab);
    }, [menuItems, activeTab]);

    const categories = useMemo(() => ['all', ...new Set(menuItems.map(item => item.category))], [menuItems]);

    if (!localOrder) {
        return (
            <div className="current-order-container empty">
                <h2>Something went wrong.</h2>
                <button onClick={onBackToFloorPlan}>Go Back</button>
            </div>
        );
    }

    return (
        <div className="current-order-layout">
            {isSettleModalOpen && (
                <SettlePaymentModal
                    orderTotal={finalTotal}
                    onClose={() => setSettleModalOpen(false)}
                    onConfirmSettle={handleConfirmSettle}
                />
            )}
            <div className="menu-section">
                <SearchableMenu 
                    menuItems={filteredMenuItems} 
                    onAddItemToOrder={onAddItemToOrder} 
                    categories={categories}
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                />
            </div>
            <div className="order-details-section">
                <header className="order-header">
                    <button onClick={onBackToFloorPlan} className="back-button">←</button>
                    <div className="order-info">
                        <h1>Table {localOrder.table}</h1>
                        <span className="order-id">Order ID: {localOrder.id}</span>
                    </div>
                    <OrderTimer 
                        orderDate={localOrder.date}
                        orderStatus={localOrder.status}
                    />
                </header>
                <div className="order-items-container">
                    {localOrder.items.length === 0 ? (
                        <p className="empty-order-message">This order is empty. Add items from the menu.</p>
                    ) : (
                        localOrder.items.map(item => (
                            <OrderItem 
                                key={item.id}
                                item={item}
                                onQuantityChange={handleItemQuantityChange}
                                onRemoveItem={handleRemoveItem}
                                onPriceChange={handleItemPriceChange}
                                isMisc={item.id === MISC_ITEM_ID}
                                isBilled={isBilled}
                            />
                        ))
                    )}
                </div>
                <footer className="order-summary">
                    <div className="summary-row">
                        <span className="summary-label">Subtotal</span>
                        <span className="summary-value">{appSettings.currencySymbol}{orderTotal.toFixed(2)}</span>
                    </div>
                    <div className="summary-row discount-row">
                        <span className="summary-label">Discount</span>
                        <div className="discount-input">
                            <span>{appSettings.currencySymbol}</span>
                            <input 
                                type="number" 
                                value={localOrder.discount || ''}
                                onChange={handleDiscountChange}
                                placeholder="0.00"
                                disabled={isBilled}
                            />
                        </div>
                    </div>
                    <div className="summary-row total-row">
                        <span className="summary-label">Total</span>
                        <span className="summary-value">{appSettings.currencySymbol}{finalTotal.toFixed(2)}</span>
                    </div>
                </footer>
                 <div className="order-actions">
                    <button 
                        className="action-button timer-button" 
                        onClick={handleAddMiscCharge}
                        disabled={!(isPlaced || isBilled)}
                    >
                        Add MISC Charges
                    </button>
                    <button className="action-button primary" onClick={handleUpdateOrder} disabled={!localOrder || localOrder.items.length === 0 || isBilled}>
                        {isPlaced ? 'Update Order' : 'Place Order'}
                    </button>
                    <div className="secondary-actions">
                        <button className="action-button" onClick={() => onPrintBill(localOrder)} disabled={!(isPlaced || isBilled)}>
                            Print Bill
                        </button>
                        <button className="action-button" onClick={handleSettle} disabled={!(isPlaced || isBilled)}>
                            Settle Payment
                        </button>
                    </div>
                    <button className="action-button danger" onClick={() => onClearOrder(true)} disabled={!localOrder || isBilled}>
                        Clear Order
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CurrentOrder;
