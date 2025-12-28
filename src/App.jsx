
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
import CurrentOrder from './modules/orders/CurrentOrder.jsx';
import OrderDetailModal from './modules/orders/OrderDetailModal.jsx';
import Reports from './modules/reports/Reports.jsx';
import Profile from './modules/profile/Profile.jsx';
import { themes } from './themes';
import Toast from './components/toast/Toast.jsx';
import Receipt from './modules/orders/Receipt.jsx';

function App() {
  const [activeTab, setActiveTab] = useState('dine-in');
  const [isAddItemModalOpen, setAddItemModalOpen] = useState(false);
  const [isAddEditTableModalOpen, setAddEditTableModalOpen] = useState(false);
  const [editingTable, setEditingTable] = useState(null);
  const [viewingOrder, setViewingOrder] = useState(null);
  const [toast, setToast] = useState({ show: false, message: '', type: '' });
  const [printing, setPrinting] = useState(false);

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

  const [orders, setOrders] = useState(() => {
    const savedOrders = localStorage.getItem('orders');
    return savedOrders ? JSON.parse(savedOrders) : [
      { id: 1, table: 1, items: ['Pizza'], status: 'Billed', paymentMethod: 'Cash', date: '2025-12-26T14:07:02.000Z' },
      { id: 2, table: 3, items: ['Salad', 'Coke'], status: 'Pending', paymentMethod: 'UPI', date: '2025-12-26T12:31:17.000Z' },
    ];
  });

  const [selectedTable, setSelectedTable] = useState(null);

  useEffect(() => {
    localStorage.setItem('menuItems', JSON.stringify(menuItems));
  }, [menuItems]);

  useEffect(() => {
    localStorage.setItem('orders', JSON.stringify(orders));
  }, [orders]);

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

    const existingOrderIndex = orders.findIndex(
      (o) => o.table === selectedTable && o.status !== 'Completed' && o.status !== 'Billed'
    );

    if (existingOrderIndex > -1) {
      const updatedOrders = orders.map((order, index) => {
        if (index === existingOrderIndex) {
          return { ...order, items: [...order.items, itemName], status: 'Pending' };
        }
        return order;
      });
      setOrders(updatedOrders);
    } else {
      const newOrder = {
        id: orders.length > 0 ? Math.max(...orders.map((o) => o.id)) + 1 : 1,
        table: selectedTable,
        items: [itemName],
        status: 'Pending',
        paymentMethod: '',
        date: new Date().toISOString()
      };
      setOrders([...orders, newOrder]);
    }
  };

  const handleUpdateOrder = (itemName, newQuantity) => {
    if (!selectedTable) return;

    const orderIndex = orders.findIndex(
      (o) => o.table === selectedTable && o.status !== 'Completed' && o.status !== 'Billed'
    );

    if (orderIndex === -1) return;

    const updatedOrders = orders.map((order, index) => {
      if (index === orderIndex) {
        const otherItems = order.items.filter((item) => item !== itemName);
        const updatedItemInstances = Array.from({ length: newQuantity }, () => itemName);
        if (otherItems.length === 0 && updatedItemInstances.length === 0) {
          return null; // This will be filtered out later
        }
        return { ...order, items: [...otherItems, ...updatedItemInstances] };
      }
      return order;
    }).filter(Boolean); // remove null entries

    setOrders(updatedOrders);
  };

  const handlePlaceOrder = () => {
    if (!selectedTable) return;
    const orderIndex = orders.findIndex(o => o.table === selectedTable && o.status === 'Pending');
    if (orderIndex > -1) {
        showToast('Order has been placed/updated!', 'success');
    }
  }

  const handleClearOrder = () => {
    if (!selectedTable) return;

    if (window.confirm('Are you sure you want to clear the entire order for this table?')) {
        const updatedOrders = orders.filter(
            (o) => o.table !== selectedTable || (o.status === 'Completed' || o.status === 'Billed')
        );
        setOrders(updatedOrders);
        showToast('Order has been cleared.', 'success');
    }
  };

  const handleSettlePayment = () => {
    if (!selectedTable) return;
    const updatedOrders = orders.map(o => {
      if (o.table === selectedTable && o.status === 'Pending') {
        return { ...o, status: 'Billed' };
      }
      return o;
    });
    setOrders(updatedOrders);
    showToast(`Order for table ${selectedTable} has been billed.`, 'success');
  };

  const handlePrintBill = () => {
    setPrinting(true);
    setTimeout(() => {
        window.print();
        setPrinting(false);
    }, 100); // Allow time for receipt to render
  }

  const renderContent = () => {
    const currentOrder = orders.find(o => o.table === selectedTable && o.status !== 'Completed' && o.status !== 'Billed');
    
    if (printing && currentOrder) {
        return <Receipt order={currentOrder} menuItems={menuItems} appSettings={appSettings}/>
    }

    switch (activeTab) {
      case 'dashboard':
        return <Dashboard {...dashboardData} />;
      case 'dine-in':
        return selectedTable ? 
          <CurrentOrder 
            key={selectedTable} // Force re-render on table change
            selectedTable={selectedTable} 
            menuItems={menuItems}
            orders={orders}
            onAddItemToOrder={handleAddItemToOrder} 
            onBackToFloorPlan={handleBackToFloorPlan} 
            onUpdateOrder={handleUpdateOrder}
            onClearOrder={handleClearOrder}
            onSettlePayment={handleSettlePayment}
            onPlaceOrder={handlePlaceOrder}
            onPrintBill={handlePrintBill}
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
