
import React, { useState, useEffect, useRef } from 'react';
import Draggable from 'react-draggable';
import './FloorPlan.css';

// A single table component
const Table = ({ table, order, onTableSelect, onUpdatePosition, isRearrangeMode, appSettings }) => {
    const nodeRef = useRef(null); // Create a ref for Draggable to avoid findDOMNode warnings
    const [duration, setDuration] = useState(0);

    // Effect to calculate and update the duration of an order every minute
    useEffect(() => {
        if (order && order.date) {
            const calculateDuration = () => {
                const orderDate = new Date(order.date);
                const now = new Date();
                setDuration(Math.floor((now - orderDate) / 60000)); // in minutes
            };

            calculateDuration();
            const interval = setInterval(calculateDuration, 60000);
            return () => clearInterval(interval);
        } else {
            setDuration(0);
        }
    }, [order]);

    // Determine table status and apply corresponding class
    const getStatus = () => {
        if (!order || order.status === 'Pending') return 'vacant';
        if (order.status === 'Placed') return 'occupied';
        if (order.status === 'Billed') return 'billed';
        return 'vacant'; // Default to vacant for any other status
    };
    
    const status = getStatus();
    const tableClass = `table-card ${status}`;

    // Calculate the total value of the order
    const orderValue = order ? order.items.reduce((acc, item) => acc + item.price * item.quantity, 0) - (order.discount || 0) : 0;

    return (
        <Draggable
            nodeRef={nodeRef} // Use nodeRef to pass the ref to Draggable
            onStop={(e, data) => onUpdatePosition(table.id, { x: data.x, y: data.y })}
            defaultPosition={{ x: table.x, y: table.y }}
            disabled={!isRearrangeMode}
            bounds=".floor-plan-grid"
            handle=".table-card"
        >
            <div 
                ref={nodeRef} // Attach the ref to the DOM element
                className={tableClass}
                onClick={() => !isRearrangeMode && onTableSelect(table.number)}
                style={{ cursor: isRearrangeMode ? 'move' : 'pointer' }}
            >
                <div className="table-card-header">
                    <div className="table-name">{table.name}</div>
                    <div className="table-number">#{table.number}</div>
                </div>
                
                {/* Content for vacant tables */}
                {status === 'vacant' && (
                    <div className="table-status-text">{status.charAt(0).toUpperCase() + status.slice(1)}</div>
                )}
                
                {/* Content for occupied or billed tables */}
                {(status === 'occupied' || status === 'billed') && (
                    <div className="table-details">
                        <div className="table-status-text">{status.charAt(0).toUpperCase() + status.slice(1)}</div>
                        <div className="table-order-value">{appSettings.currencySymbol}{orderValue.toFixed(2)}</div>
                        <div className="table-order-time">{duration} min</div>
                    </div>
                )}
            </div>
        </Draggable>
    );
};

// The main FloorPlan component
const FloorPlan = ({ 
    tables, 
    orders, 
    onTableSelect, 
    onUpdateTablePosition,
    appSettings, 
    isOrderActive,
    isRearrangeMode,
    onToggleRearrangeMode
}) => {
    
    const getOrderForTable = (tableNumber) => {
        return orders.find(o => o.table === tableNumber && isOrderActive(o));
    };

    return (
        <div className={`floor-plan-container ${isRearrangeMode ? 'rearrange-mode-active' : ''}`}>
            <div className="floor-plan-header">
                <div className="header-left">
                    <h2>Floor Plan</h2>
                    <label className="rearrange-toggle">
                        <input type="checkbox" checked={isRearrangeMode} onChange={onToggleRearrangeMode} />
                        <span className="slider"></span>
                        <span className="toggle-label">Rearrange Mode</span>
                    </label>
                </div>
                <div className="floor-plan-legend">
                    <div className="legend-item"><span className="legend-color vacant"></span>Vacant</div>
                    <div className="legend-item"><span className="legend-color occupied"></span>Occupied</div>
                    <div className="legend-item"><span className="legend-color billed"></span>Billed</div>
                </div>
            </div>
            <div className="floor-plan-grid">
                {tables.map(table => (
                    <Table 
                        key={table.id} 
                        table={table} 
                        order={getOrderForTable(table.number)}
                        onTableSelect={onTableSelect} 
                        onUpdatePosition={onUpdateTablePosition}
                        isRearrangeMode={isRearrangeMode}
                        appSettings={appSettings}
                    />
                ))}
            </div>
        </div>
    );
};

export default FloorPlan;
