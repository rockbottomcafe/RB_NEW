
import React, { useState, useEffect } from 'react';
import './OrderTimer.css';

const OrderTimer = ({ orderDate, orderStatus }) => {
    const [duration, setDuration] = useState(0);

    useEffect(() => {
        let timer;
        if (orderDate && (orderStatus === 'Placed' || orderStatus === 'Billed')) {
            const startTime = new Date(orderDate).getTime();
            timer = setInterval(() => {
                const now = new Date().getTime();
                const newDuration = Math.floor((now - startTime) / 1000);
                setDuration(newDuration);
            }, 1000);
        }

        return () => clearInterval(timer);
    }, [orderDate, orderStatus]);

    const formatDuration = (seconds) => {
        const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
        const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
        const s = (seconds % 60).toString().padStart(2, '0');
        return `${h}:${m}:${s}`;
    };

    return (
        <div className="order-timer">
            {orderStatus === 'Placed' || orderStatus === 'Billed' ? (
                <span className="timer-active">Running: {formatDuration(duration)}</span>
            ) : (
                <span className="timer-inactive">Not Yet Placed</span>
            )}
        </div>
    );
};

export default OrderTimer;
