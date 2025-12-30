
import React, { useRef } from 'react';
import Draggable from 'react-draggable';
import './FloorPlan.css';

// Sub-component for a single draggable table to properly use refs
const DraggableTable = ({ table, status, order, appSettings, isRearrangeMode, onUpdateTablePosition, handleClick }) => {
  const nodeRef = useRef(null);

  let orderValue = 0;
  if (order && order.items) {
    orderValue = order.items.reduce((acc, item) => acc + (item.price * item.quantity), 0) - (order.discount || 0);
  }

  return (
    <Draggable
      nodeRef={nodeRef} // Pass the ref to Draggable
      key={table.id}
      handle=".table-handle"
      defaultPosition={{ x: table.x || 50, y: table.y || 50 }}
      position={{ x: table.x || 50, y: table.y || 50 }}
      onStop={(e, data) => onUpdateTablePosition(table.id, { x: data.x, y: data.y })}
      bounds="parent"
      disabled={!isRearrangeMode}
      grid={[25, 25]} // Enable grid snapping with a larger grid
    >
      <div
        ref={nodeRef} // Attach the ref to the div
        className={`table-card ${status}`}
        onClick={(e) => handleClick(e, table)}
      >
        <div className={`table-handle ${isRearrangeMode ? 'draggable-handle' : ''}`}>
          <span className="table-number">{typeof table.number === 'string' && table.number.startsWith('C') ? table.number : `T${table.number}`}</span>
        </div>
        <div className="table-status-text">{status.charAt(0).toUpperCase() + status.slice(1)}</div>
        {order && order.date && (
          <>
            <div className="table-order-value">{appSettings.currencySymbol}{orderValue.toFixed(2)}</div>
            <div className="table-order-time">{Math.floor((new Date() - new Date(order.date)) / 60000)} Min</div>
          </>
        )}
      </div>
    </Draggable>
  );
};

const FloorPlan = ({ tables, orders, onTableSelect, onUpdateTablePosition, isOrderActive, isRearrangeMode, onToggleRearrangeMode, appSettings = { currencySymbol: '₹' } }) => {

  const getTableStatus = (table) => {
    const order = orders.find(o => o.table === table.number && isOrderActive(o));
    if (order) {
      if (order.status === 'Billed') return 'billed';
      return 'occupied';
    }
    return 'vacant';
  };

  const getOrderForTable = (tableNumber) => {
    return orders.find(o => o.table === tableNumber && isOrderActive(o));
  };

  const handleClick = (e, table) => {
    if (!isRearrangeMode) {
      onTableSelect(table.number);
    }
  }

  return (
    <div className={`floor-plan-container ${isRearrangeMode ? 'rearrange-mode-active' : ''}`}>
      <div className="floor-plan">
        <div className="floor-plan-header">
          <div className="floor-plan-legend">
            <span className="legend-item"><span className="legend-color vacant"></span> Vacant</span>
            <span className="legend-item"><span className="legend-color occupied"></span> Occupied</span>
            <span className="legend-item"><span className="legend-color billed"></span> Billed</span>
          </div>
          <div className="rearrange-toggle-container">
            <span>Rearrange Mode</span>
            <label className="switch">
              <input type="checkbox" checked={isRearrangeMode} onChange={onToggleRearrangeMode} />
              <span className="slider round"></span>
            </label>
          </div>
        </div>
        {tables.map(table => {
          const status = getTableStatus(table);
          const order = getOrderForTable(table.number);

          return (
            <DraggableTable
              key={table.id}
              table={table}
              status={status}
              order={order}
              appSettings={appSettings}
              isRearrangeMode={isRearrangeMode}
              onUpdateTablePosition={onUpdateTablePosition}
              handleClick={handleClick}
            />
          );
        })}
      </div>
    </div>
  );
};

export default FloorPlan;
