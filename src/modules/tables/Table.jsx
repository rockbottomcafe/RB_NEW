
import React from 'react';
import './Table.css';

const Table = ({ table, order, menuItems, onTableSelect }) => {
  const getOrderTotal = () => {
    if (!order) return 0;
    return order.items.reduce((total, itemName) => {
      const menuItem = menuItems.find(mi => mi.name === itemName);
      return total + (menuItem ? menuItem.price : 0);
    }, 0);
  };

  const status = order ? 'occupied' : 'available';
  const orderTotal = getOrderTotal();
  // The time elapsed feature will be implemented in a future update.
  const timeElapsed = order ? '55 min' : null;

  return (
    <div 
      className={`table-card ${status}`}
      onClick={() => onTableSelect(table.number)}
    >
      <div className="table-card-header">
        <span className="table-number">{table.number}</span>
      </div>
      <div className="table-card-body">
        <span className="table-status">{status === 'occupied' ? 'Occupied' : 'Vacant'}</span>
        {status === 'occupied' && (
          <>
            <span className="table-bill">₹{orderTotal.toFixed(2)}</span>
            <span className="table-time">{timeElapsed}</span>
          </>
        )}
      </div>
    </div>
  );
};

export default Table;
