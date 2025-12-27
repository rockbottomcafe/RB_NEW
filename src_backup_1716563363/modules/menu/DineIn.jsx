
import React from 'react';
import OrderDetails from '../orders/OrderDetails';
import Menu from './Menu';

const DineIn = ({
  selectedTable,
  menuItems,
  orders,
  onAddItemToOrder,
  onBackToFloorPlan,
  onUpdateOrder,
  onClearOrder,
  onSettlePayment
}) => {
  const currentOrder = orders.find(o => o.table === selectedTable && o.status !== 'Completed');

  return (
    <div className="dine-in-container">
      <div className="dine-in-left">
        <Menu menuItems={menuItems} onAddItemToOrder={onAddItemToOrder} />
      </div>
      <div className="dine-in-right">
        <button onClick={onBackToFloorPlan} className="back-button">Back to Floor Plan</button>
        <OrderDetails
          order={currentOrder}
          menuItems={menuItems}
          onUpdateOrder={onUpdateOrder}
          onClearOrder={onClearOrder}
          onSettlePayment={onSettlePayment}
        />
      </div>
    </div>
  );
};

export default DineIn;
