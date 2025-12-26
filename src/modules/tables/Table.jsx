
import React, { useState } from 'react';
import './Table.css';

const Table = ({ number, status, onClick, isSelected, onUpdateStatus }) => {
  const [contextMenu, setContextMenu] = useState({ visible: false, x: 0, y: 0 });

  const handleContextMenu = (e) => {
    e.preventDefault();
    setContextMenu({ visible: true, x: e.pageX, y: e.pageY });
  };

  const handleCloseContextMenu = () => {
    setContextMenu({ ...contextMenu, visible: false });
  };

  const handleStatusChange = (newStatus) => {
    onUpdateStatus(number, newStatus);
    handleCloseContextMenu();
  };

  return (
    <div className={`table ${status} ${isSelected ? 'selected' : ''}`} onClick={() => onClick(number)} onContextMenu={handleContextMenu}>
      <span className="table-number">{number}</span>
      {contextMenu.visible && (
        <div className="context-menu" style={{ top: contextMenu.y, left: contextMenu.x }}>
          <div className="context-menu-item" onClick={() => handleStatusChange('available')}>Available</div>
          <div className="context-menu-item" onClick={() => handleStatusChange('occupied')}>Occupied</div>
          <div className="context-menu-item" onClick={() => handleStatusChange('reserved')}>Reserved</div>
        </div>
      )}
    </div>
  );
};

export default Table;
