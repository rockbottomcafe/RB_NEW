
import React, { useState, useMemo, useEffect } from 'react';
import './App.css';
import FloorPlan from './modules/floorplan/FloorPlan';
import Menu from './modules/menu/Menu';
import Orders from './modules/orders/Orders';
import Settings from './modules/settings/Settings';
import Sidebar from './modules/sidebar/Sidebar';
import AddItemModal from './modules/menu/AddItemModal.jsx';
import Dashboard from './modules/dashboard/Dashboard.jsx';
import TableSetup from './modules/tablesetup/TableSetup.jsx';
import AddEditTableModal from './modules/tablesetup/AddEditTableModal.jsx';
import DineIn from './modules/menu/DineIn.jsx';
import OrderDetailModal from './modules/orders/OrderDetailModal.jsx';
import Reports from './modules/reports/Reports.jsx';
import Profile from './modules/profile/Profile.jsx';
import { themes } from './themes';
import Toast from './components/toast/Toast.jsx';

function App() {
  const [activeTab, setActiveTab] = useState('reports');
  const [isAddItemModalOpen, setAddItemModalOpen] = useState(false);
  const [isAddEditTableModalOpen, setAddEditTableModalOpen] = useState(false);
  const [editingTable, setEditingTable] = useState(null);
  const [viewingOrder, setViewingOrder] = useState(null);
  const [toast, setToast] = useState({ show: false, message: '', type: '' });

  const showToast = (message, type) => {
    setToast({ show: true, message, type });
  };

  const [appSettings, setAppSettings] = useState(() => {
    const savedSettings = localStorage.getItem('appSettings');
    return savedSettings ? JSON.parse(savedSettings) : {
      theme: 'light',
      logo: null,
      invoiceHeader: 'Cafe Rock Bottom',
      invoiceFooter: 'Thank you for your visit!',
      currencySymbol: '₹',
      taxRate: '5',
      notificationEmail: 'admin@caferockbottom.com',
    };
  });

  const [previousSettings, setPreviousSettings] = useState(appSettings);

  useEffect(() => {
    const root = document.documentElement;
    const theme = themes[appSettings.theme] || themes.light;
    Object.keys(theme).forEach(key => {
      root.style.setProperty(key, theme[key]);
    });
  }, [appSettings.theme]);

  const handleAppSettingsChange = (newSettings, save) => {
    if (save) {
      setAppSettings(newSettings);
      localStorage.setItem('appSettings', JSON.stringify(newSettings));
      setPreviousSettings(newSettings);
      showToast('Settings saved successfully!', 'success');
    } else {
      setAppSettings(previousSettings);
    }
  };

  const handleThemeChange = (theme) => {
    setAppSettings(prev => ({ ...prev, theme }));
  };

  const [tables, setTables] = useState([
    { id: 1, number: 1, floor: 1 },
    { id: 2, number: 2, floor: 1 },
    { id: 3, number: 3, floor: 1 },
    { id: 4, number: 4, floor: 1 },
    { id: 5, number: 5, floor: 1 },
    { id: 6, number: 6, floor: 1 },
    { id: 7, number: 7, floor: 1 },
    { id: 8, number: 8, floor: 1 },
    { id: 9, number: 'C1', floor: 1 },
    { id: 10, number: 'C2', floor: 1 },
  ]);

  const [menuItems, setMenuItems] = useState(() => {
    const savedMenuItems = localStorage.getItem('menuItems');
    return savedMenuItems ? JSON.parse(savedMenuItems) : [
      { id: 1, name: 'Pizza', price: 59.00, category: 'Main Course', foodType: 'Veg' },
      { id: 2, name: 'Salad', price: 7.99, category: 'Appetizer', foodType: 'Veg' },
      { id: 3, name: 'Coke', price: 2.99, category: 'Beverage', foodType: 'Veg' },
    ];
  });

  const [orders, setOrders] = useState([
    { id: 1, table: 1, items: ['Pizza'], status: 'Billed', paymentMethod: 'Cash', date: '2025-12-26T14:07:02.000Z' },
    { id: 2, table: 3, items: ['Salad', 'Coke'], status: 'Pending', paymentMethod: 'UPI', date: '2025-12-26T12:31:17.000Z' },
    { id: 71, table: 'T5', items: ['Pizza', 'Salad'], total: 159.00, status: 'paid', payment: 'Split', date: '12/26/2025, 11:11:23 AM' },
  ]);
  const [selectedTable, setSelectedTable] = useState(null);

  useEffect(() => {
    localStorage.setItem('menuItems', JSON.stringify(menuItems));
  }, [menuItems]);

  const dashboardData = useMemo(() => {
    const completedOrders = orders.filter(o => o.status === 'Completed' || o.status === 'Billed' || o.status === 'paid');
    const totalSales = completedOrders.reduce((acc, order) => acc + order.items.reduce((itemAcc, itemName) => {
      const menuItem = menuItems.find(mi => mi.name === itemName);
      return itemAcc + (menuItem ? menuItem.price : 0);
    }, 0), 0);
    const totalInvoice = completedOrders.length;
    const activeTables = tables.filter(t => orders.some(o => o.table === t.number && o.status !== 'Completed' && o.status !== 'Billed' && o.status !== 'paid')).length;
    const liveOrders = orders.filter(o => o.status !== 'Completed' && o.status !== 'Billed' && o.status !== 'paid').length;
    const cashSales = completedOrders.filter(o => o.paymentMethod === 'Cash').reduce((acc, order) => acc + order.items.reduce((itemAcc, itemName) => {
      const menuItem = menuItems.find(mi => mi.name === itemName);
      return itemAcc + (menuItem ? menuItem.price : 0);
    }, 0), 0);
    const upiSales = completedOrders.filter(o => o.paymentMethod === 'UPI').reduce((acc, order) => acc + order.items.reduce((itemAcc, itemName) => {
      const menuItem = menuItems.find(mi => mi.name === itemName);
      return itemAcc + (menuItem ? menuItem.price : 0);
    }, 0), 0);
    const mostOrderedItems = orders.flatMap(o => o.items).reduce((acc, item) => {
      acc[item] = (acc[item] || 0) + 1;
      return acc;
    }, {});
    const mostOrderedItemsArray = Object.keys(mostOrderedItems).map(key => ({ name: key, count: mostOrderedItems[key] })).sort((a, b) => b.count - a.count);

    return {
      totalSales,
      totalInvoice,
      dineInSales: totalSales,
      upiSales,
      cashSales,
      cardSales: 0,
      activeTables,
      totalDiscount: 0,
      liveOrders,
      mostOrderedItems: mostOrderedItemsArray
    };
  }, [orders, tables, menuItems]);

  const handleOpenAddTableModal = () => {
    setEditingTable(null);
    setAddEditTableModalOpen(true);
  };

  const handleOpenEditTableModal = (table) => {
    setEditingTable(table);
    setAddEditTableModalOpen(true);
  };

  const handleCloseAddEditTableModal = () => {
    setAddEditTableModalOpen(false);
    setEditingTable(null);
  };

  const handleSaveTable = (savedTable) => {
    if (savedTable.id) {
      setTables(tables.map(t => (t.id === savedTable.id ? savedTable : t)));
    } else {
      setTables([...tables, { ...savedTable, id: tables.length > 0 ? Math.max(...tables.map(t => t.id)) + 1 : 1, status: 'available' }]);
    }
    handleCloseAddEditTableModal();
  };

  const handleDeleteTable = (tableId) => {
    setTables(tables.filter(t => t.id !== tableId));
  };
  
  const handleDeleteOrder = (orderId) => {
    setOrders(orders.filter(o => o.id !== orderId));
  };

  const handleDeleteMenuItem = (itemId) => {
    setMenuItems(menuItems.filter(item => item.id !== itemId));
  };

  const handleOpenAddItemModal = () => setAddItemModalOpen(true);
  const handleCloseAddItemModal = () => setAddItemModalOpen(false);

  const handleAddItem = (newItem) => {
    setMenuItems(prevItems => [...prevItems, { ...newItem, id: prevItems.length > 0 ? Math.max(...prevItems.map(o => o.id)) + 1 : 1 }]);
    handleCloseAddItemModal();
  };

  const handleBulkAdd = (newItems) => {
    setMenuItems(prevItems => {
      const updatedItems = [...prevItems];
      let maxId = updatedItems.length > 0 ? Math.max(...updatedItems.map(item => item.id)) : 0;

      newItems.forEach(newItem => {
        const existingItemIndex = updatedItems.findIndex(item => item.name.toLowerCase() === newItem.name.toLowerCase());
        if (existingItemIndex !== -1) {
          updatedItems[existingItemIndex] = { ...updatedItems[existingItemIndex], ...newItem };
        } else {
          maxId++;
          updatedItems.push({ ...newItem, id: maxId });
        }
      });

      return updatedItems;
    });
  };

  const handleTableSelect = (tableNumber) => {
    setSelectedTable(tableNumber);
    setActiveTab('dine-in');
  };

  const handleBackToFloorPlan = () => {
    setSelectedTable(null);
    setActiveTab('dine-in');
  };

  const handleAddItemToOrder = (itemName) => {
    if (!selectedTable) return;

    const existingOrderIndex = orders.findIndex(o => o.table === selectedTable && o.status !== 'Completed');
    
    if (existingOrderIndex > -1) {
      const updatedOrders = [...orders];
      updatedOrders[existingOrderIndex].items.push(itemName);
      setOrders(updatedOrders);
    } else {
      const newOrder = {
        id: orders.length > 0 ? Math.max(...orders.map(o => o.id)) + 1 : 1,
        table: selectedTable,
        items: [itemName],
        status: 'Pending',
        paymentMethod: ''
      };
      setOrders([...orders, newOrder]);
    }
  };

  const handleUpdateOrder = (itemName, newQuantity) => {
    if (!selectedTable) return;
    const existingOrderIndex = orders.findIndex(o => o.table === selected.table && o.status !== 'Completed');
    if (existingOrderIndex === -1) return;

    const updatedOrders = [...orders];
    const order = updatedOrders[existingOrderIndex];
    const existingItems = order.items.filter(item => item === itemName);

    if (newQuantity > existingItems.length) {
      const itemsToAdd = Array(newQuantity - existingItems.length).fill(itemName);
      order.items.push(...itemsToAdd);
    } else if (newQuantity < existingItems.length) {
      let itemsToRemove = existingItems.length - newQuantity;
      order.items = order.items.filter(item => {
        if (item === itemName && itemsToRemove > 0) {
          itemsToRemove--;
          return false;
        }
        return true;
      });
    }

    setOrders(updatedOrders);
  };

  const handleClearOrder = () => {
    if (!selectedTable) return;
    const updatedOrders = orders.filter(o => !(o.table === selectedTable && o.status !== 'Completed'));
    setOrders(updatedOrders);
  };

  const handleSettlePayment = () => {
    if (!selectedTable) return;
    const updatedOrders = orders.map(o => {
      if (o.table === selectedTable && o.status !== 'Completed') {
        return { ...o, status: 'Completed', paymentMethod: 'Cash', date: new Date().toISOString() }; // Default to Cash
      }
      return o;
    });
    setOrders(updatedOrders);
    setSelectedTable(null);
    setActiveTab('dashboard');
  };

  const handleUpdateOrderStatus = (orderId, newStatus) => {
    setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
  };

  const handleRemoveOrderItem = (orderId, itemToRemove) => {
    const updatedOrders = orders.map(order => {
      if (order.id === orderId) {
        return { ...order, items: order.items.filter(item => item !== itemToRemove) };
      }
      return order;
    });
    setOrders(updatedOrders);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard {...dashboardData} />;
      case 'dine-in':
        return selectedTable ? 
          <DineIn 
            selectedTable={selectedTable} 
            menuItems={menuItems}
            orders={orders}
            onAddItemToOrder={handleAddItemToOrder} 
            onBackToFloorPlan={handleBackToFloorPlan} 
            onUpdateOrder={handleUpdateOrder}
            onClearOrder={handleClearOrder}
            onSettlePayment={handleSettlePayment}
          /> : 
          <FloorPlan tables={tables} orders={orders} onTableSelect={handleTableSelect} />;
      case 'menu-items':
        return <Menu menuItems={menuItems} onOpenAddItemModal={handleOpenAddItemModal} onDeleteItem={handleDeleteMenuItem} onBulkAdd={handleBulkAdd} />;
      case 'table-setup':
        return <TableSetup tables={tables} onAddTable={handleOpenAddTableModal} onEditTable={handleOpenEditTableModal} onDeleteTable={handleDeleteTable} />;
      case 'order-history':
        return <Orders orders={orders} menuItems={menuItems} onDeleteOrder={handleDeleteOrder} onOpenViewOrderModal={setViewingOrder} />;
      case 'reports':
        return <Reports />;
      case 'settings':
        return <Settings appSettings={appSettings} onSettingsChange={handleAppSettingsChange} onThemeChange={handleThemeChange} showToast={showToast} />;
      case 'profile':
        return <Profile />;
      default:
        return <Dashboard {...dashboardData} />;
    }
  };

  return (
    <div className="app" data-theme={appSettings.theme}>
      {toast.show && <Toast message={toast.message} type={toast.type} onClose={() => setToast({ ...toast, show: false })} />}
      <Sidebar logo={appSettings.logo} activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="app-content">
        <header className="app-header">
          <div>POS System | Rock Bottom</div>
          <div className="time-display">{new Date().toLocaleTimeString()}</div>
        </header>
        <main className="app-main">
          {renderContent()}
        </main>
      </div>
      <AddItemModal 
        isOpen={isAddItemModalOpen}
        onClose={handleCloseAddItemModal}
        onAddItem={handleAddItem}
      />
      <AddEditTableModal
        isOpen={isAddEditTableModalOpen}
        onClose={handleCloseAddEditTableModal}
        onSave={handleSaveTable}
        table={editingTable}
      />
       {viewingOrder && 
        <OrderDetailModal 
          order={viewingOrder} 
          menuItems={menuItems}
          onClose={() => setViewingOrder(null)} 
        />
      }
    </div>
  );
}

export default App;
