
import React, { useState } from 'react';
import './TableSetup.css';
import AddEditTableModal from './AddEditTableModal';

const TableSetup = ({ tables, onAddTable, onEditTable, onDeleteTable }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTable, setEditingTable] = useState(null);

  const handleAddClick = () => {
    setEditingTable(null);
    setIsModalOpen(true);
  };

  const handleEditClick = (table) => {
    setEditingTable(table);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTable(null);
  };

  const handleSave = (tableData) => {
    if (editingTable) {
      onEditTable(tableData);
    } else {
      onAddTable(tableData);
    }
    handleCloseModal();
  };

  return (
    <div className="table-setup">
      <div className="table-setup-header">
        <h2>Table Management</h2>
        <button className="add-table-button" onClick={handleAddClick}>+ Add Table</button>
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
                <button onClick={() => handleEditClick(table)}>✏️</button>
                <button onClick={() => onDeleteTable(table.id)}>🗑️</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <AddEditTableModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSave={handleSave}
        table={editingTable}
      />
    </div>
  );
};

export default TableSetup;
