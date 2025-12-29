import React, { useState, useMemo, useEffect } from 'react';
import './CurrentOrder.css';
import { Search, X } from 'lucide-react';
import PaymentModal from './PaymentModal';

const CurrentOrder = ({ order, menuItems, onAddItemToOrder, onBackToFloorPlan, onUpdateOrderItem, onUpdateOrderDiscount, onClearOrder, onSettlePayment, onPlaceOrder, onPrintBill, onAddMiscCharge, onRemoveOrderItem, appSettings }) => {
    const [localOrder, setLocalOrder] = useState(order);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [duration, setDuration] = useState(0);
    const [isPaymentModalOpen, setPaymentModalOpen] = useState(false);

    useEffect(() => {
        setLocalOrder(order);
    }, [order]);

    const isBilled = localOrder?.status === 'Billed';
    const isPlaced = localOrder?.status === 'Placed';

    useEffect(() => {
        let interval = null;
        if (localOrder?.date && (isPlaced || isBilled)) {
            interval = setInterval(() => {
                const now = new Date();
                const orderDate = new Date(localOrder.date);
                const diff = Math.floor((now - orderDate) / 1000); // in seconds
                setDuration(diff);
            }, 1000);
        } else {
            setDuration(0);
        }
        return () => {
            if(interval) clearInterval(interval);
        };
    }, [localOrder?.date, isPlaced, isBilled]);

    const formatDuration = (seconds) => {
        const m = Math.floor(seconds / 60);
        return `${m} min`;
    };

    const subtotal = useMemo(() => {
        if (!localOrder) return 0;
        return localOrder.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    }, [localOrder]);

    const total = useMemo(() => {
        return subtotal - (localOrder?.discount || 0);
    }, [subtotal, localOrder]);

    const filteredMenuItems = useMemo(() => {
        return menuItems.filter(item =>
            (item.name.toLowerCase().includes(searchTerm.toLowerCase())) &&
            (selectedCategory === 'All' || item.category === selectedCategory)
        );
    }, [menuItems, searchTerm, selectedCategory]);

    const categories = useMemo(() => ['All', ...new Set(menuItems.map(item => item.category))], [menuItems]);

    const handleSettle = () => {
        if (isBilled) {
            setPaymentModalOpen(true);
        }
    };

    const handlePaymentSuccess = (paymentMethod) => {
        onSettlePayment(paymentMethod, localOrder);
        setPaymentModalOpen(false);
    };

    const handleUpdateOrder = () => {
        onPlaceOrder(localOrder);
    };

    const handleUpdateItem = (itemId, quantity) => {
        const updatedItems = localOrder.items.map(item => 
            item.id === itemId ? { ...item, quantity: Math.max(0, quantity) } : item
        ).filter(item => item.quantity > 0);
        setLocalOrder({ ...localOrder, items: updatedItems });
    };

    const handleRemoveItem = (itemId) => {
        const updatedItems = localOrder.items.filter(item => item.id !== itemId);
        setLocalOrder({ ...localOrder, items: updatedItems });
    };

    const handleDiscountChange = (discount) => {
        setLocalOrder({ ...localOrder, discount: discount });
    };

    const handleAddMiscCharge = () => {
        const durationInMinutes = Math.floor(duration / 60);
        const miscChargePrice = durationInMinutes * 2.5;
        const miscItem = localOrder.items.find(item => item.name === 'MISC');

        if (miscItem) {
            const updatedItems = localOrder.items.map(item =>
                item.name === 'MISC' ? { ...item, price: miscChargePrice } : item
            );
            setLocalOrder({ ...localOrder, items: updatedItems });
        } else {
            const miscCharge = {
                id: `misc-${Date.now()}`,
                name: 'MISC',
                price: miscChargePrice,
                quantity: 1
            };
            const updatedItems = [...localOrder.items, miscCharge];
            setLocalOrder({ ...localOrder, items: updatedItems });
        }
    };

    const renderOrderSummary = () => (
        <div className="order-summary-section">
            <div className="summary-header">
                <h3>{isBilled ? `Billed Order` : 'Current Order'} (Table {localOrder?.table})</h3>
            </div>
            <div className="order-items-list">
                {!localOrder || localOrder.items.length === 0 ? (
                    <p className="empty-order-message">No items in this order yet.</p>
                ) : (
                    localOrder.items.map((item) => (
                        <div key={item.id} className="order-item">
                            <div className="item-info">
                                <span className="item-name">{item.name}</span>
                                <span className="item-price">{appSettings.currencySymbol}{item.price.toFixed(2)}</span>
                            </div>
                            <div className="item-controls">
                                <button onClick={() => handleUpdateItem(item.id, item.quantity - 1)} disabled={isBilled}>-</button>
                                <span>{item.quantity}</span>
                                <button onClick={() => handleUpdateItem(item.id, item.quantity + 1)} disabled={isBilled}>+</button>
                                <button className="remove-item" onClick={() => handleRemoveItem(item.id)} disabled={isBilled}><X size={14} /></button>
                            </div>
                        </div>
                    ))
                )}
            </div>
            <div className="order-total-section">
                <div className="total-row">
                    <span>Subtotal</span>
                    <span>{appSettings.currencySymbol}{subtotal.toFixed(2)}</span>
                </div>
                <div className="total-row">
                    <span>Discount</span>
                    <input
                        type="number"
                        className="discount-input"
                        value={localOrder?.discount || 0}
                        onChange={(e) => handleDiscountChange(parseFloat(e.target.value))}
                        disabled={isBilled}
                    />
                </div>
                <div className="total-row final-total">
                    <span>Total</span>
                    <span>{appSettings.currencySymbol}{total.toFixed(2)}</span>
                </div>
                {(isPlaced || isBilled) && (
                    <div className="total-row duration-row">
                        <span>Duration</span>
                        <span>{formatDuration(duration)}</span>
                    </div>
                )}
            </div>
            <div className="order-actions">
                <button
                    className="action-button misc-charge-button"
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
                    <button className="action-button" onClick={handleSettle} disabled={!isBilled}>
                        Settle Payment
                    </button>
                </div>
                <button className="action-button danger" onClick={() => onClearOrder(true)} disabled={!localOrder || isBilled}>
                    Clear Order
                </button>
            </div>
        </div>
    );

    return (
        <div className="current-order-page">
            <div className={`menu-section`}>
                <div className="page-header">
                    <h2>Menu</h2>
                    <button onClick={onBackToFloorPlan} className="back-button">Back to Floor Plan</button>
                </div>
                <div className="menu-controls">
                    <div className="search-bar">
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="Search menu items..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="category-filters">
                        {categories.map(category => (
                            <button
                                key={category}
                                className={`category-button ${selectedCategory === category ? 'active' : ''}`}
                                onClick={() => setSelectedCategory(category)}
                            >
                                {category}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="menu-items-grid">
                    {filteredMenuItems.map(item => (
                        <div
                            key={item.id}
                            className={`menu-item-card`}
                            onClick={() => onAddItemToOrder(item.name)}
                        >
                            <span className="item-food-type">{item.foodType === 'Veg' ? '●' : '■'}</span>
                            <span className="item-name">{item.name}</span>
                            <span className="item-price">{appSettings.currencySymbol}{item.price.toFixed(2)}</span>
                        </div>
                    ))}
                </div>
            </div>
            {renderOrderSummary()}
            {isPaymentModalOpen && (
                <PaymentModal
                    totalAmount={total}
                    onClose={() => setPaymentModalOpen(false)}
                    onPaymentSuccess={handlePaymentSuccess}
                />
            )}
        </div>
    );
};

export default CurrentOrder;
