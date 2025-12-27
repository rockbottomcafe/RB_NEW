
import React from 'react';
import './FloorPlan.css';
import Table from '../tables/Table';

const FloorPlan = ({ tables = [], orders = [], menuItems = [], onTableSelect }) => {
  return (
    <div className="floor-plan">
      <div className="floor-plan-header">
        <h2>Floor Plan</h2>
        <div className="floor-plan-controls">
          <span>Rearrange Mode</span>
          {/* Add a toggle switch here later */}
          <div className="legend">
            <div className="legend-item"><span className="dot vacant"></span>Vacant</div>
            <div className="legend-item"><span className="dot occupied"></span>Occupied</div>
            <div className="legend-item"><span className="dot billed"></span>Billed</div>
          </div>
        </div>
      </div>
      <div className="table-layout">
        <div className="table-group-left">
          {tables.slice(0, 8).map(table => {
            const order = orders.find(o => o.table === table.number && o.status !== 'Completed');
            return (
              <Table
                key={table.id}
                table={table}
                order={order}
                menuItems={menuItems}
                onTableSelect={onTableSelect}
              />
            );
          })}
        </div>
        <div className="table-group-right">
          {tables.slice(8, 10).map(table => {
            const order = orders.find(o => o.table === table.number && o.status !== 'Completed');
            return (
              <Table
                key={table.id}
                table={table}
                order={order}
                menuItems={menuItems}
                onTableSelect={onTableSelect}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default FloorPlan;
