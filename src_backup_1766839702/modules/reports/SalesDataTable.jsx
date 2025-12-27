
import React from 'react';
import './SalesDataTable.css';

const SalesDataTable = ({ salesData }) => {
  if (!salesData || salesData.length === 0) {
    return <p>No sales data available for the selected period.</p>;
  }

  return (
    <table className="sales-data-table">
      <thead>
        <tr>
          <th>Order ID</th>
          <th>Date</th>
          <th>Table</th>
          <th>Items</th>
          <th>Total</th>
          <th>Payment Method</th>
        </tr>
      </thead>
      <tbody>
        {salesData.map(order => (
          <tr key={order.id}>
            <td>{order.id}</td>
            <td>{new Date(order.date).toLocaleDateString()}</td>
            <td>{order.table}</td>
            <td>{order.items.join(', ')}</td>
            <td>₹{order.total.toFixed(2)}</td>
            <td>{order.paymentMethod}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default SalesDataTable;
