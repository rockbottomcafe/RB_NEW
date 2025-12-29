import React, { useState, useEffect } from 'react';
import './Table.css';

const Table = ({ table, order, onTableSelect, appSettings }) => {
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

    const getStatus = () => {
        if (!order) return 'available';
        if (order.status === 'Billed') return 'billed';
        return 'occupied';
    };

    const status = getStatus();
    const orderTotal = order ? order.items.reduce((acc, item) => acc + (item.price * item.quantity), 0) - (order.discount || 0) : 0;

    return (
        <div className={`table-card ${status}`} onClick={() => onTableSelect(table.number)}>
            <div className="table-number">{table.number}</div>
            <div className="table-card-body">
                {status === 'available' ? (
                    <div className="table-status">Available</div>
                ) : (
                    <>
                        <div className="table-status">{status.charAt(0).toUpperCase() + status.slice(1)}</div>
                        <div className="table-bill">{appSettings.currencySymbol}{orderTotal.toFixed(2)}</div>
                        {duration > 0 && <div className="table-time">{formatDuration(duration)}</div>}
                    </>
                )}
            </div>
        </div>
    );
};

export default Table;
