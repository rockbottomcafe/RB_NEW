
import React from 'react';
import './FloorPlan.css';
import Table from '../tables/Table';

const FloorPlan = ({ tables = [], onTableSelect, selectedTable, onUpdateTableStatus }) => {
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
      <div className="table-container">
        {tables.map(table => (
          <Table
            key={table.id}
            number={table.number}
            status={table.status}
            onClick={() => onTableSelect(table.number)}
            isSelected={table.number === selectedTable}
            onUpdateTableStatus={onUpdateTableStatus}
          />
        ))}
      </div>
    </div>
  );
};

export default FloorPlan;
