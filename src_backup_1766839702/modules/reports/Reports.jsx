
import React, { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import './Reports.css';
import SalesDataTable from './SalesDataTable';

// Mock sales data - in a real app, this would come from an API
const mockSalesData = [
  { id: 1, date: '2025-12-26T14:07:02.000Z', table: 1, items: ['Pizza'], total: 59.00, paymentMethod: 'Cash' },
  { id: 2, date: '2025-12-25T12:31:17.000Z', table: 3, items: ['Salad', 'Coke'], total: 10.98, paymentMethod: 'UPI' },
  { id: 3, date: '2025-12-20T10:00:00.000Z', table: 2, items: ['Coffee'], total: 5.00, paymentMethod: 'Card' },
  { id: 4, date: '2025-11-30T18:45:00.000Z', table: 5, items: ['Burger', 'Fries'], total: 15.50, paymentMethod: 'Cash' },
  { id: 5, date: '2025-11-15T19:20:00.000Z', table: 4, items: ['Steak'], total: 25.00, paymentMethod: 'Card' },
];

const Reports = () => {
  const [filteredData, setFilteredData] = useState([]);
  const [activeFilter, setActiveFilter] = useState('Monthly');
  const [dateRange, setDateRange] = useState({ from: '', to: '' });
  const [email, setEmail] = useState('');

  useEffect(() => {
    let data = [];
    const now = new Date();
    
    if (activeFilter === 'Monthly') {
      const oneMonthAgo = new Date(now.setMonth(now.getMonth() - 1));
      data = mockSalesData.filter(d => new Date(d.date) >= oneMonthAgo);
    } else if (activeFilter === 'Weekly') {
      const oneWeekAgo = new Date(now.setDate(now.getDate() - 7));
      data = mockSalesData.filter(d => new Date(d.date) >= oneWeekAgo);
    } else if (activeFilter === 'Custom' && dateRange.from && dateRange.to) {
        const fromDate = new Date(dateRange.from);
        const toDate = new Date(dateRange.to);
        toDate.setHours(23, 59, 59, 999); // Include the whole end day
        data = mockSalesData.filter(d => {
            const orderDate = new Date(d.date);
            return orderDate >= fromDate && orderDate <= toDate;
        });
    }
    setFilteredData(data);
  }, [activeFilter, dateRange]);

  const handleFilterClick = (filter) => {
    setActiveFilter(filter);
    setDateRange({ from: '', to: '' });
  };

  const handleDateChange = (e, type) => {
    setActiveFilter('Custom');
    setDateRange(prev => ({ ...prev, [type]: e.target.value }));
  };

  const handleDownload = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sales Report');
    XLSX.writeFile(workbook, 'sales-report.xlsx');
  };

  const handleSendEmail = () => {
    if (email) {
      // Placeholder for email functionality
      alert(`Sales report sent to ${email}`);
    } else {
      alert('Please enter an email address.');
    }
  };

  return (
    <div className="reports-page">
      <h1>Reports</h1>
      <div className="reports-container">
        <div className="reports-header">
          <div className="filter-options">
            <button className={`filter-button ${activeFilter === 'Monthly' ? 'active' : ''}`} onClick={() => handleFilterClick('Monthly')}>Monthly</button>
            <button className={`filter-button ${activeFilter === 'Weekly' ? 'active' : ''}`} onClick={() => handleFilterClick('Weekly')}>Weekly</button>
            <div className="date-range-filter">
              <input type="date" value={dateRange.from} onChange={(e) => handleDateChange(e, 'from')} />
              <span>to</span>
              <input type="date" value={dateRange.to} onChange={(e) => handleDateChange(e, 'to')} />
            </div>
          </div>
          <div className="export-options">
            <input type="email" placeholder="Enter email to send" value={email} onChange={(e) => setEmail(e.target.value)} />
            <button className="action-button" onClick={handleSendEmail}>Send</button>
            <button className="action-button primary" onClick={handleDownload}>Download</button>
          </div>
        </div>
        <div className="reports-content">
          <SalesDataTable salesData={filteredData} />
        </div>
      </div>
    </div>
  );
};

export default Reports;
