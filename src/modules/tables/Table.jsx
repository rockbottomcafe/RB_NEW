
import React, { useState, useEffect, useMemo } from 'react';
import './Table.css';

const Table = ({ table, order, onTableSelect }) => {

    const [duration, setDuration] = useState(0);

    const getStatus = () => {
        if (!order || order.status === 'Pending') return 'available';
        if (order.status === 'Billed') return 'billed';
        if (order.status === 'Placed') return 'occupied';
        return 'available';
    };

    const status = getStatus();

    useEffect(() => {
        let interval = null;
        if (status === 'occupied' || status === 'billed') {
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

    }, [status, order?.date]);

    const formatDuration = (seconds) => {
        const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
        const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
        const s = (seconds % 60).toString().padStart(2, '0');
        return `${h}:${m}:${s}`;
    };

    const orderTotal = useMemo(() => {
      if (!order) return 0;
      return order.items.reduce((total, item) => total + (item.price * item.quantity), 0) - (order.discount || 0);
    }, [order]);

    const getTableNumber = () => {
        if (typeof table.number === 'string') {
            return `C${table.number.slice(1)}`;
        }
        return `T${table.number}`;
    }

    return (
        <div 
          className={`table-card ${status}`}
          onClick={() => onTableSelect(table.number)}
        >
            <div className="table-number">{getTableNumber()}</div>
            {(status === 'occupied' || status === 'billed') ? (
                <>
                    <div className="table-bill">₹{orderTotal.toFixed(2)}</div>
                    <div className="table-time">{formatDuration(duration)}</div>
                </>
            ) : (
                <div className="table-status">Available</div>
            )}
        </div>
    );
};

export default Table;
