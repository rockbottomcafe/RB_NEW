
import React from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './Dashboard.css';

const Dashboard = ({
  totalSales,
  totalInvoice,
  dineInSales,
  upiSales,
  cashSales,
  cardSales,
  activeTables,
  totalDiscount,
  liveOrders,
  mostOrderedItems,
  appSettings
}) => {

  const orderTypeData = [
    { name: 'Dine-in', value: dineInSales },
    { name: 'Pickup', value: 0 }, // Assuming no pickup sales for now
  ];

  const COLORS = ['#d9363e', '#f5a623'];

  return (
    <div className="dashboard">
      <div className="dashboard-header">Dashboard</div>
      <div className="dashboard-grid">
        <div className="dashboard-card">Total Sales<br/>{appSettings.currencySymbol}{totalSales.toFixed(2)}</div>
        <div className="dashboard-card">Total Invoice<br/>{totalInvoice}</div>
        <div className="dashboard-card">Dine In Sales<br/>{appSettings.currencySymbol}{dineInSales.toFixed(2)}</div>
        <div className="dashboard-card">UPI Payment Sales<br/>{appSettings.currencySymbol}{upiSales.toFixed(2)}</div>
        <div className="dashboard-card">Cash Payment Sales<br/>{appSettings.currencySymbol}{cashSales.toFixed(2)}</div>
        <div className="dashboard-card">Card Payment Sales<br/>{appSettings.currencySymbol}{cardSales.toFixed(2)}</div>
        <div className="dashboard-card primary">Active Table<br/>{activeTables}</div>
        <div className="dashboard-card primary">Total Given Discount<br/>{appSettings.currencySymbol}{totalDiscount.toFixed(2)}</div>
        <div className="dashboard-card primary">Live Total No. of Orders<br/>{liveOrders}</div>
      </div>
      <div className="dashboard-charts">
        <div className="chart-container">
          <h3>Most Order Items</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={mostOrderedItems}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#d9363e" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="chart-container">
          <h3>Order Type Sale Summary</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={orderTypeData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                fill="#8884d8"
                paddingAngle={5}
                dataKey="value"
              >
                {orderTypeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
