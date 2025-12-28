
import React from 'react';
import Menu from '../menu/Menu';
import OrderSummary from './OrderSummary';
import './CurrentOrder.css';

const CurrentOrder = ({ 
    selectedTable, 
    menuItems,
    orders,
    onAddItemToOrder,
    onBackToFloorPlan,
    onUpdateOrder,
    onClearOrder,
    onSettlePayment,
    onPlaceOrder,
    onPrintBill
}) => {

    const currentOrder = orders.find(o => o.table === selectedTable && o.status !== 'Completed' && o.status !== 'Billed');

    return (
        <div className="current-order-view">
            <div className="current-order-header">
                <h1>Table: {selectedTable}</h1>
                <button className="back-button" onClick={onBackToFloorPlan}>← Back to Floor Plan</button>
            </div>
            <div className="current-order-body">
                <div className="menu-grid-container">
                    <Menu menuItems={menuItems} onAddItemToOrder={onAddItemToOrder} />
                </div>
                <div className="order-summary-container">
                    <OrderSummary 
                        order={currentOrder} 
                        menuItems={menuItems} 
                        onUpdateOrder={onUpdateOrder} 
                        onClearOrder={onClearOrder}
                        onSettlePayment={onSettlePayment}
                        onPlaceOrder={onPlaceOrder}
                        onPrintBill={onPrintBill}
                    />
                </div>
            </div>
        </div>
    );
};

export default CurrentOrder;
