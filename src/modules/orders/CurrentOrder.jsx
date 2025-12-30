
import React, { useState, useMemo, useEffect } from 'react';
import './CurrentOrder.css';
import { toast } from 'react-toastify';

const FoodTypeIcon = ({ foodType }) => {
    const typeClass = foodType === 'veg' ? 'veg' : 'non-veg';
    return <div className={`food-type-icon ${typeClass}`}></div>;
};

const EditablePrice = ({ item, orderId, onUpdatePrice, currencySymbol }) => {
    const [price, setPrice] = useState(item.price);

    const handlePriceChange = (e) => {
        setPrice(e.target.value);
    };

    const handlePriceBlur = () => {
        onUpdatePrice(orderId, item.id, price);
    };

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
  onAddItemToOrder,
  onBackToFloorPlan,
  onUpdateOrderItem,
  onUpdateOrderDiscount,
  onClearOrder,
  onSettlePayment,
  onPlaceOrder,
  onPrintBill,
  onRemoveOrderItem,
  onAddOrUpdateMiscCharge,
  onUpdateOrderItemPrice,
  appSettings,
}) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [discount, setDiscount] = useState(order.discount || 0);
    const [duration, setDuration] = useState(0);

    useEffect(() => {
        if (order.date) {
            const interval = setInterval(() => {
                const now = new Date();
                const orderDate = new Date(order.date);
                setDuration(Math.floor((now - orderDate) / 60000)); // in minutes
            }, 1000);
            return () => clearInterval(interval);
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
        order.items.reduce((sum, item) => sum + item.price * item.quantity, 0),
        [order.items]
    );

    const total = useMemo(() => 
        subtotal - discount,
        [subtotal, discount]
    );

    const handleDiscountChange = (e) => {
        const newDiscount = parseFloat(e.target.value) || 0;
        setDiscount(newDiscount);
    };

    const handleDiscountBlur = () => {
        onUpdateOrderDiscount(order.id, discount);
        toast.info("Discount updated.");
    };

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
              <div key={item.id} className="co-menu-item-card">
                <div className="item-info">
                    <span>{item.name}</span>
                    <FoodTypeIcon foodType={item.foodType} />
                </div>
                <div className="co-item-price">{appSettings.currencySymbol}{item.price.toFixed(2)}</div>
                <div className="co-item-category">{item.category}</div>
                <button className="co-add-button" onClick={() => onAddItemToOrder(order.id, item)}>Add</button>
              </div>
            ))}
          </div>
        </div>

        <div className="co-order-section">
            <h2 className="co-current-order-header">Current Order</h2>
            <div className="co-order-items">
                {order.items.map(item => (
                    <div key={item.id} className="co-order-item">
                        <div className="co-order-item-name">{item.name}</div>
                        <div className="co-quantity-controls">
                            <button className="co-quantity-btn" onClick={() => onUpdateOrderItem(order.id, item.id, item.id === 'misc-charge' ? 1 : item.quantity - 1)}>-</button>
                            <span>{item.quantity}</span>
                            <button className="co-quantity-btn" onClick={() => onUpdateOrderItem(order.id, item.id, item.quantity + 1)}>+</button>
                        </div>
                        {item.id === 'misc-charge' ? 
                            <EditablePrice item={item} orderId={order.id} onUpdatePrice={onUpdateOrderItemPrice} currencySymbol={appSettings.currencySymbol} /> :
                            <span>{appSettings.currencySymbol}{(item.price * item.quantity).toFixed(2)}</span>
                        }
                        <button className="co-delete-btn" onClick={() => onRemoveOrderItem(order.id, item.id)}>&times;</button>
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
                        onChange={handleDiscountChange}
                        onBlur={handleDiscountBlur}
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
                <button className="co-action-button misc" onClick={() => onAddOrUpdateMiscCharge(order)}>Add MISC Charges</button>
                <button className="co-action-button place-order" onClick={() => onPlaceOrder(order.id)}>Place / Update Order</button>
                <div className="row">
                    <button className="co-action-button print" onClick={() => onPrintBill(order.id)}>Print Bill</button>
                    <button className="co-action-button settle" onClick={() => onSettlePayment(order)}>Settle Payment</button>
                </div>
                <button className="co-action-button clear" onClick={() => onClearOrder(order)}>Clear Order</button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default CurrentOrder;
