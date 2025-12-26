
import React from 'react';
import './FloorPlan.css';
import Table from '../tables/Table';

const FloorPlan = ({ tables = [], onTableSelect, selectedTable, onUpdateTableStatus }) => {
  return (
    <div className="floor-plan">
      <h2>Floor Plan</h2>
      <div className="table-container">
        {tables.map(table => (
          <Table
            key={table.id}
            number={table.number}
            status={table.status}
            onClick={() => onTableSelect(table.number)}
            isSelected={table.number === selectedTable}
            onUpdateStatus={onUpdateTableStatus}
          />
        ))}
      </div>
    </div>
  );
};

export default FloorPlan;
