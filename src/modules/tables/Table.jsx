
import React from 'react';
import './Table.css';

const Table = ({ number, status }) => {
  return (
    <div className={`table ${status}`}>
      <span className="table-number">{number}</span>
    </div>
  );
};

export default Table;
