
import React from 'react';

const TableSetup = ({ tables, onAddTable, onEditTable, onDeleteTable }) => {
  return (
    <div className="table-setup">
      <div className="table-setup-header">
        <h2>Table Setup</h2>
        <button onClick={onAddTable}>Add Table</button>
      </div>
      <div className="table-list">
        {tables.map(table => (
          <div key={table.id} className="table-list-item">
            <span>Table {table.number} - Floor {table.floor}</span>
            <div className="table-actions">
              <button onClick={() => onEditTable(table)}>Edit</button>
              <button onClick={() => onDeleteTable(table.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TableSetup;
