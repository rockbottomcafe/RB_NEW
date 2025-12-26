
import React from 'react';
import './FloorPlan.css';
import Table from '../tables/Table';

const FloorPlan = () => {
  // Placeholder data for tables
  const tables = [
    { id: 1, number: 1, status: 'available' },
    { id: 2, number: 2, status: 'occupied' },
    { id: 3, number: 3, status: 'reserved' },
    { id: 4, number: 4, status: 'available' },
  ];

  return (
    <div className="floor-plan">
      <h2>Floor Plan</h2>
      <div className="table-container">
        {tables.map(table => (
          <Table key={table.id} number={table.number} status={table.status} />
        ))}
      </div>
    </div>
  );
};

export default FloorPlan;
