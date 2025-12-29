import React, { useState, useEffect } from 'react';
import './Table.css';

const Table = ({ table, order, menuItems, onTableSelect }) => {
  const [duration, setDuration] = useState(0);

  useEffect(() => {
      let interval = null;
      if (order?.date) {
          interval = setInterval(() => {
              const now = new Date();
              const orderDate = new Date(order.date);
              const diff = Math.floor((now - orderDate) / 1000); // in seconds
              setDuration(diff);
          }, 1000);
      } else {
          setDuration(0);
      }
      return () => {
          if(interval) clearInterval(interval);
      };
  }, [order?.date]);

  const formatDuration = (seconds) => {
      const m = Math.floor(seconds / 60);
      return `${m} Min`;
  };

  const getOrderTotal = () => {
    if (!order) return 0;
    if (order.items.length > 0 && typeof order.items[0] === 'object') {
        return order.items.reduce((total, item) => {
            return total + (item.price * item.quantity);
        }, 0) - (order.discount || 0);
    }
    return order.items.reduce((total, itemName) => {
      const menuItem = menuItems.find(mi => mi.name === itemName);
      return total + (menuItem ? menuItem.price : 0);
    }, 0);
  };

  const getStatus = () => {
    if (!order) return 'available';
    if (order.status === 'Billed') return 'billed';
    return 'occupied';
  };

  const status = getStatus();
  const orderTotal = getOrderTotal();

  return (
    <div 
      className={`table-card ${status}`}
      onClick={() => onTableSelect(table.number)}
    >
      <div className="table-card-header">
        <span className="table-number">{table.number}</span>
      </div>
      <div className="table-card-body">
        <span className="table-status">{status === 'available' ? 'Vacant' : status.charAt(0).toUpperCase() + status.slice(1)}</span>
        {status !== 'available' && (
          <>
            <span className="table-bill">₹{orderTotal.toFixed(2)}</span>
            {duration > 0 && <span className="table-time">{formatDuration(duration)}</span>}
          </>
        )}
      </div>
    </div>
  );
};

export default Table;
