
import React, { useState, useMemo, useEffect } from 'react';
import './CurrentOrder.css';
import { toast } from 'react-toastify';

const FoodTypeIcon = ({ foodType }) => {
    const typeClass = foodType === 'veg' ? 'veg' : 'non-veg';
    return <div className={`food-type-icon ${typeClass}`}></div>;
};

const EditablePrice = ({ item, onUpdatePrice, currencySymbol }) => {
    const [price, setPrice] = useState(item.price);

    const handlePriceChange = (e) => {
        setPrice(e.target.value);
    };

    const handlePriceBlur = () => {
        onUpdatePrice(item.id, parseFloat(price) || 0);
    };

    useEffect(() => {
        setPrice(item.price);
    }, [item.price]);

    return (
        <div className="co-editable-price-wrapper">
            <span>{currencySymbol}</span>
            <input 
                type="number"
                className="co-editable-price"
                value={price}
                onChange={handlePriceChange}
                onBlur={handlePriceBlur}
            />
        </div>
    );
};

const CurrentOrder = ({
  order,
  menuItems,
  onBackToFloorPlan,
  onPlaceOrder,
  onCancelOrder,
  onSettlePayment,
  onPrintBill,
  appSettings,
}) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [localItems, setLocalItems] = useState([]);
    const [discount, setDiscount] = useState(0);
    const [duration, setDuration] = useState(0);

    useEffect(() => {
        setLocalItems(order.items || []);
        setDiscount(order.discount || 0);
    }, [order]);

    useEffect(() => {
        if (order.date) {
            const interval = setInterval(() => {
                const orderDate = new Date(order.date);
                const now = new Date();
                setDuration(Math.floor((now - orderDate) / 60000)); 
            }, 1000);
            return () => clearInterval(interval);
        } else {
            setDuration(0);
        }
    }, [order.date]);

    const categories = useMemo(() => 
        ['All', ...new Set(menuItems.map(item => item.category))],
        [menuItems]
    );

    const filteredMenuItems = useMemo(() => {
        return menuItems.filter(item => {
            const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
            const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesCategory && matchesSearch;
        });
    }, [menuItems, searchQuery, selectedCategory]);

    const subtotal = useMemo(() => 
        localItems.reduce((sum, item) => sum + (item.price * item.quantity), 0),
        [localItems]
    );

    const total = useMemo(() => 
        subtotal - discount,
        [subtotal, discount]
    );

    const handleAddItem = (item) => {
        const existingItem = localItems.find(i => i.id === item.id);
        let updatedItems;
        if (existingItem) {
            updatedItems = localItems.map(i => 
                i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
            );
        } else {
            updatedItems = [...localItems, { ...item, quantity: 1 }];
        }
        setLocalItems(updatedItems);
    };

    const handleUpdateItemQuantity = (itemId, newQuantity) => {
        if (newQuantity <= 0) {
            handleRemoveItem(itemId);
        } else {
            const updatedItems = localItems.map(i => 
                i.id === itemId ? { ...i, quantity: newQuantity } : i
            );
            setLocalItems(updatedItems);
        }
    };

    const handleRemoveItem = (itemId) => {
        const updatedItems = localItems.filter(i => i.id !== itemId);
        setLocalItems(updatedItems);
    };

    const handleUpdateItemPrice = (itemId, newPrice) => {
        const updatedItems = localItems.map(item => {
            if (item.id === itemId) {
                return { ...item, price: newPrice };
            }
            return item;
        });
        setLocalItems(updatedItems);
    };

    const handleAddMiscCharge = () => {
        if (order.status === 'Pending' || !order.date) {
            toast.error("Cannot add MISC charge to an unplaced order. Please place the order first.");
            return;
        }

        const orderDate = new Date(order.date);
        const now = new Date();
        const currentDuration = Math.floor((now - orderDate) / 60000);
        const miscPrice = currentDuration * 2.5;

        const existingMiscItemIndex = localItems.findIndex(i => i.id === 'misc-charge');

        let newItems = [...localItems];

        if (existingMiscItemIndex > -1) {
            newItems[existingMiscItemIndex] = { ...newItems[existingMiscItemIndex], price: miscPrice };
            toast.info(`MISC charge updated to ${appSettings.currencySymbol}${miscPrice.toFixed(2)}.`);
        } else {
            const miscItem = {
                id: 'misc-charge',
                name: 'MISC',
                price: miscPrice,
                quantity: 1,
                category: 'Misc',
                foodType: 'veg',
            };
            newItems.push(miscItem);
            toast.success(`MISC charge of ${appSettings.currencySymbol}${miscPrice.toFixed(2)} added.`);
        }
        setLocalItems(newItems);
    };
    
    const isPlaceOrderDisabled = localItems.length === 0;
    const isPrintSettleDisabled = order.status === 'Pending' || localItems.length === 0;

    return (
        <div className="current-order-container">
            <div className="co-header">
                <div className="co-table-info">Table: {order.table}</div>
                <button className="co-back-button" onClick={onBackToFloorPlan}>&larr; Back to Floor Plan</button>
            </div>

            <div className="co-main">
                <div className="co-menu-section">
                    <div className="co-search-filter-bar">
                        <input
                            type="text"
                            placeholder="Search menu..."
                            className="co-search-input"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="co-category-filters">
                        {categories.map(category => (
                            <button 
                                key={category}
                                className={`co-category-button ${selectedCategory === category ? 'active' : ''}`}
                                onClick={() => setSelectedCategory(category)}>{category}
                            </button>
                        ))}
                    </div>
                    <div className="co-menu-grid">
                        {filteredMenuItems.map(item => (
                            <div key={item.id} className="co-menu-item-card" onClick={() => handleAddItem(item)}>
                                <div className="item-info">
                                    <FoodTypeIcon foodType={item.foodType} />
                                    <span>{item.name}</span>
                                </div>
                                <div className="co-item-price">{appSettings.currencySymbol}{item.price.toFixed(2)}</div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="co-order-section">
                    <h2 className="co-current-order-header">Current Order</h2>
                    <div className="co-order-items">
                        {localItems.map(item => (
                            <div key={item.id} className="co-order-item">
                                <div className="co-order-item-name">{item.name}</div>
                                <div className="co-quantity-controls">
                                    <button className="co-quantity-btn" onClick={() => handleUpdateItemQuantity(item.id, item.quantity - 1)}>-</button>
                                    <span>{item.quantity}</span>
                                    <button className="co-quantity-btn" onClick={() => handleUpdateItemQuantity(item.id, item.quantity + 1)}>+</button>
                                </div>
                                {item.id === 'misc-charge' ? 
                                    <EditablePrice item={item} onUpdatePrice={handleUpdateItemPrice} currencySymbol={appSettings.currencySymbol} /> :
                                    <span>{appSettings.currencySymbol}{(item.price * item.quantity).toFixed(2)}</span>
                                }
                                <button className="co-delete-btn" onClick={() => handleRemoveItem(item.id)}>&times;</button>
                            </div>
                        ))}
                    </div>
                    <div className="co-summary-section">
                        <div className="co-summary-row">
                            <span>Subtotal</span>
                            <span>{appSettings.currencySymbol}{subtotal.toFixed(2)}</span>
                        </div>
                        <div className="co-summary-row">
                            <span>Discount</span>
                            <input 
                                type="number" 
                                className="co-discount-input" 
                                value={discount} 
                                onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                            />
                        </div>
                        <div className="co-summary-row">
                            <span>Total</span>
                            <span className="total">{appSettings.currencySymbol}{total.toFixed(2)}</span>
                        </div>
                        <div className="co-summary-row">
                            <span>Duration</span>
                            <span>{duration} min</span>
                        </div>
                    </div>
                    <div className="co-actions">
                        <button className="co-action-button misc" onClick={handleAddMiscCharge}>Add MISC Charges</button>
                        <button className="co-action-button place-order" onClick={() => onPlaceOrder(order, localItems, discount)} disabled={isPlaceOrderDisabled}>Place / Update Order</button>
                        <div className="row">
                            <button className="co-action-button print" onClick={() => onPrintBill(order)} disabled={isPrintSettleDisabled}>Print Bill</button>
                            <button className="co-action-button settle" onClick={() => onSettlePayment(order)} disabled={isPrintSettleDisabled}>Settle Payment</button>
                        </div>
                        <button className="co-action-button clear" onClick={() => onCancelOrder(order)} disabled={localItems.length === 0}>Cancel Order</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CurrentOrder;
