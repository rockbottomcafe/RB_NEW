
import React from 'react';
import './FloorPlan.css';
import Table from '../tables/Table';

const FloorPlan = ({ tables = [], orders = [], onTableSelect }) => {

  const regularTables = tables.filter(t => typeof t.number === 'number').sort((a,b) => a.number - b.number);
  const counterTables = tables.filter(t => typeof t.number === 'string').sort((a,b) => a.number.localeCompare(b.number));

  return (
    <div className="floor-plan">
      <div className="floor-plan-header">
        <h2>Floor Plan</h2>
        <div className="floor-plan-controls">
          <div className="legend">
            <div className="legend-item"><span className="dot vacant"></span>Vacant</div>
            <div className="legend-item"><span className="dot occupied"></span>Occupied</div>
            <div className="legend-item"><span className="dot billed"></span>Billed</div>
          </div>
        </div>
      </div>
      <div className="table-layout-container">
        <div className="table-group regular-tables">
          {regularTables.map(table => {
            const order = orders.find(o => o.table === table.number && o.status !== 'Completed');
            return (
              <Table
                key={table.id}
                table={table}
                order={order}
                onTableSelect={onTableSelect}
              />
            );
          })}
        </div>
        <div className="table-group counter-tables">
          {counterTables.map(table => {
            const order = orders.find(o => o.table === table.number && o.status !== 'Completed');
            return (
              <Table
                key={table.id}
                table={table}
                order={order}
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
