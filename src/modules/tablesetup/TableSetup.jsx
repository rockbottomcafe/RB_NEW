
import React from 'react';
import './TableSetup.css';

const TableSetup = ({ tables, onAddTable, onEditTable, onDeleteTable }) => {
  return (
    <div className="table-setup">
      <div className="table-setup-header">
        <h2>Table Management</h2>
        <button className="add-table-button" onClick={onAddTable}>+ Add Table</button>
      </div>
      <table className="table-management-table">
        <thead>
          <tr>
            <th>Table Name</th>
            <th>Floor</th>
            <th>Status</th>
            <th>Order Value</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {tables.map(table => (
            <tr key={table.id}>
              <td>{typeof table.number === 'string' && table.number.startsWith('C') ? table.number : `T${table.number}`}</td>
              <td>{table.floor}</td>
              <td>Vacant</td>
              <td>-</td>
              <td className="actions-cell">
                <button onClick={() => onEditTable(table)}>✏️</button>
                <button onClick={() => onDeleteTable(table.id)}>🗑️</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TableSetup;
