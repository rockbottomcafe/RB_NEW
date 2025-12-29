import React, { useState, useMemo, useEffect } from 'react';
import ReactDOM from 'react-dom';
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
import receiptCss from './modules/orders/Receipt.css?raw';

const MISC_ITEM_ID = 9999;
const MISC_ITEM_NAME = 'MISC';

function App() {
  const [activeTab, setActiveTab] = useState('dine-in');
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

  const [tables, setTables] = useState(() => {
    const savedTables = localStorage.getItem('tables');
    return savedTables ? JSON.parse(savedTables) : [
      { id: 1, number: 1, floor: 1, x: 20, y: 20 },
      { id: 2, number: 2, floor: 1, x: 120, y: 20 },
      { id: 3, number: 3, floor: 1, x: 220, y: 20 },
      { id: 4, number: 4, floor: 1, x: 320, y: 20 },
      { id: 5, number: 5, floor: 1, x: 20, y: 120 },
      { id: 6, number: 6, floor: 1, x: 120, y: 120 },
      { id: 7, number: 7, floor: 1, x: 220, y: 120 },
      { id: 8, number: 8, floor: 1, x: 320, y: 120 },
      { id: 9, number: 'C1', floor: 1, x: 520, y: 20 },
      { id: 10, number: 'C2', floor: 1, x: 520, y: 120 },
    ];
  });

  const [menuItems, setMenuItems] = useState(() => {
    const savedMenuItems = localStorage.getItem('menuItems');
    return savedMenuItems ? JSON.parse(savedMenuItems) : [
      { id: 1, name: 'One Pan Garlic mushroom', price: 199.00, category: 'Main Course', foodType: 'Veg' },
      { id: 2, name: 'One Pan Garlic chicken', price: 299.00, category: 'Main Course', foodType: 'Non-Veg' },
      { id: 3, name: 'Coke', price: 2.99, category: 'Beverage', foodType: 'Veg' },
    ];
  });

  const [orders, setOrders] = useState(() => {
    const savedOrders = localStorage.getItem('orders');
    if (savedOrders) {
      return JSON.parse(savedOrders);
    }    
    return [];
  });

  const [selectedTable, setSelectedTable] = useState(null);

  useEffect(() => {
    localStorage.setItem('menuItems', JSON.stringify(menuItems));
  }, [menuItems]);

  useEffect(() => {
    localStorage.setItem('orders', JSON.stringify(orders));
  }, [orders]);
  
  useEffect(() => {
    localStorage.setItem('tables', JSON.stringify(tables));
  }, [tables]);

  const handleUpdateTablePosition = (tableId, position) => {
    setTables(currentTables =>
      currentTables.map(t =>
        t.id === tableId ? { ...t, x: position.x, y: position.y } : t
      )
    );
  };

  const dashboardData = useMemo(() => {
    const completedOrders = orders.filter(o => o.status === 'Completed' || o.status === 'Billed' || o.status === 'paid');
    const totalSales = completedOrders.reduce((acc, order) => {
        const orderTotal = order.items.reduce((itemAcc, item) => itemAcc + (item.price * item.quantity), 0);
        return acc + (orderTotal - (order.discount || 0));
    }, 0);
    const totalInvoice = completedOrders.length;
    const activeTables = tables.filter(t => orders.some(o => o.table === t.number && o.status !== 'Completed' && o.status !== 'Billed' && o.status !== 'paid')).length;
    const liveOrders = orders.filter(o => o.status !== 'Completed' && o.status !== 'Billed' && o.status !== 'paid').length;
    
    const salesByPaymentMethod = completedOrders.reduce((acc, order) => {
      if (typeof order.paymentMethod === 'object') {
        Object.entries(order.paymentMethod).forEach(([method, amount]) => {
          if (parseFloat(amount) > 0) {
            acc[method] = (acc[method] || 0) + parseFloat(amount);
          }
        });
      } else if (order.paymentMethod) {
        const orderTotal = order.items.reduce((itemAcc, item) => itemAcc + (item.price * item.quantity), 0) - (order.discount || 0);
        acc[order.paymentMethod] = (acc[order.paymentMethod] || 0) + orderTotal;
      }
      return acc;
    }, {});

    const mostOrderedItems = orders.flatMap(o => o.items).reduce((acc, item) => {
      acc[item.name] = (acc[item.name] || 0) + item.quantity;
      return acc;
    }, {});
    const mostOrderedItemsArray = Object.keys(mostOrderedItems).map(key => ({ name: key, count: mostOrderedItems[key] })).sort((a, b) => b.count - a.count);

    return {
      totalSales,
      totalInvoice,
      dineInSales: totalSales,
      upiSales: salesByPaymentMethod['UPI'] || 0,
      cashSales: salesByPaymentMethod['Cash'] || 0,
      cardSales: salesByPaymentMethod['Card'] || 0,
      activeTables,
      totalDiscount: completedOrders.reduce((acc, o) => acc + (o.discount || 0), 0),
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
      setTables([...tables, { ...savedTable, id: tables.length > 0 ? Math.max(...tables.map(t => t.id)) + 1 : 1, status: 'available', x: 50, y: 350 }]);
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
    const existingOrder = orders.find(o => o.table === tableNumber && o.status !== 'Completed' && o.status !== 'Billed');
    if (!existingOrder) {
      const newOrder = {
        id: orders.length > 0 ? Math.max(...orders.map(o => o.id)) + 1 : 1,
        table: tableNumber,
        items: [],
        status: 'Pending',
        paymentMethod: '',
        date: null,
        discount: 0
      };
      setOrders(currentOrders => [...currentOrders, newOrder]);
    }
    setSelectedTable(tableNumber);
    setActiveTab('dine-in');
  };

  const handleBackToFloorPlan = () => {
    const currentOrder = orders.find(o => o.table === selectedTable && o.status === 'Pending');
    if (currentOrder && currentOrder.items.length > 0) {
        if (window.confirm('You have an unsaved order. Are you sure you want to clear it and go back to the floor plan?')) {
            handleClearOrder(false);
            setSelectedTable(null);
            setActiveTab('dine-in');
        } 
    } else {
        handleClearOrder(false);
        setSelectedTable(null);
        setActiveTab('dine-in');
    }
  };

  const handleAddItemToOrder = (itemName) => {
    if (!selectedTable) return;
    const menuItem = menuItems.find(mi => mi.name === itemName);
    if (!menuItem) return;

    setOrders(currentOrders => {
        return currentOrders.map(order => {
            if (order.table === selectedTable && order.status !== 'Completed' && order.status !== 'Billed') {
                const itemIndex = order.items.findIndex(i => i.id === menuItem.id);
                let newItems;
                if (itemIndex > -1) {
                    newItems = order.items.map((item, idx) => idx === itemIndex ? { ...item, quantity: item.quantity + 1 } : item);
                } else {
                    newItems = [...order.items, { id: menuItem.id, name: menuItem.name, price: menuItem.price, quantity: 1 }];
                }
                const newStatus = order.status === 'Placed' ? 'Placed' : 'Pending';
                return { ...order, items: newItems, status: newStatus };
            }
            return order;
        });
    });
    showToast('Item added to order', 'success');
  };

  const handleRemoveOrderItem = (itemId) => {
      if (!selectedTable) return;
      setOrders(orders.map(order => {
          if (order.table === selectedTable && order.status !== 'Completed' && order.status !== 'Billed') {
              const updatedItems = order.items.filter(item => item.id !== itemId);
              const newStatus = order.status === 'Placed' ? 'Placed' : 'Pending';
              return { ...order, items: updatedItems, status: newStatus };
          }
          return order;
      }));
      showToast('Order item removed', 'success');
  };

  const handleUpdateOrderItem = (itemId, newQuantity, newPrice) => {
      if (!selectedTable) return;
      setOrders(orders.map(order => {
          if (order.table === selectedTable && order.status !== 'Completed' && order.status !== 'Billed') {
              const updatedItems = order.items.map(item => {
                  if (item.id === itemId) {
                      const updatedItem = { ...item };
                      if (newQuantity !== undefined) {
                          updatedItem.quantity = Math.max(0, newQuantity);
                      }
                      if (newPrice !== undefined) {
                          updatedItem.price = Math.max(0, newPrice);
                      }
                      return updatedItem;
                  }
                  return item;
              });
              const newStatus = order.status === 'Placed' ? 'Placed' : 'Pending';
              return { ...order, items: updatedItems, status: newStatus };
          }
          return order;
      }));
      showToast('Order item updated', 'success');
  };

  const handleUpdateOrderDiscount = (newDiscount) => {
      if (!selectedTable) return;
      setOrders(orders.map(order => {
          if (order.table === selectedTable && order.status !== 'Completed' && order.status !== 'Billed') {
              const newStatus = order.status === 'Placed' ? 'Placed' : 'Pending';
              return { ...order, discount: Math.max(0, newDiscount), status: newStatus };
          }
          return order;
      }));
      showToast('Discount updated', 'success');
  };

  const handleAddMiscCharge = (duration) => {
      if (!selectedTable) return;
      const durationInMinutes = Math.floor(duration / 60);
      const miscCharge = durationInMinutes * 2.5;

      setOrders(currentOrders => {
          return currentOrders.map(order => {
              if (order.table === selectedTable && (order.status === 'Placed' || order.status === 'Billed')) {
                  const miscItemIndex = order.items.findIndex(i => i.id === MISC_ITEM_ID);
                  let newItems;
                  if (miscItemIndex > -1) {
                      newItems = order.items.map((item, idx) => idx === miscItemIndex ? { ...item, price: miscCharge, quantity: 1 } : item);
                  } else {
                      newItems = [...order.items, { id: MISC_ITEM_ID, name: MISC_ITEM_NAME, price: miscCharge, quantity: 1 }];
                  }
                  const newStatus = order.status === 'Placed' ? 'Placed' : 'Pending';
                  return { ...order, items: newItems, status: newStatus };
              }
              return order;
          });
      });
      showToast('MISC charge added/updated', 'success');
  };

  const handlePlaceOrder = () => {
    if (!selectedTable) return;
    setOrders(orders.map(o => {
        if (o.table === selectedTable && o.status === 'Pending') {
            const newDate = o.date ? o.date : new Date().toISOString();
            return { ...o, status: 'Placed', date: newDate };
        }
        return o;
    }));
    showToast('Order has been placed/updated!', 'success');
  }

  const handleClearOrder = (confirm = true) => {
    if (!selectedTable) return;

    const clear = () => {
        setOrders(currentOrders => 
            currentOrders.filter(o => o.table !== selectedTable)
        );
        showToast('Order has been cleared.', 'success');
        setSelectedTable(null);
        setActiveTab('dine-in');
    };

    if (confirm) {
        if (window.confirm('Are you sure you want to clear the entire order for this table?')) {
            clear();
        }
    } else {
        setOrders(currentOrders => 
            currentOrders.map(o => 
                o.table === selectedTable && o.status === 'Pending' ? { ...o, items: [], discount: 0 } : o
            )
        );
    }
  };

  const handleSettlePayment = (paymentInfo) => {
    if (!selectedTable) return;
    const updatedOrders = orders.map(o => {
      if (o.table === selectedTable && (o.status === 'Placed' || o.status === 'Billed')) {
        return { ...o, status: 'Billed', paymentMethod: paymentInfo };
      }
      return o;
    });
    setOrders(updatedOrders);
    showToast(`Order for table ${selectedTable} has been billed.`, 'success');
    setSelectedTable(null);
  };

  const handlePrintBill = () => {
    const orderToPrint = orders.find(o => o.table === selectedTable && (o.status === 'Placed' || o.status === 'Billed'));
    if (!orderToPrint) {
        showToast('No order to print for this table.', 'error');
        return;
    }
    
    const receiptElement = <Receipt order={orderToPrint} menuItems={menuItems} appSettings={appSettings} />;

    const printWindow = window.open('', '_blank');
    printWindow.document.write(`<html><head><title>Receipt</title><style>${receiptCss}</style></head><body></body></html>`);
    printWindow.document.close();

    ReactDOM.render(receiptElement, printWindow.document.body);

    setTimeout(() => {
        printWindow.focus();
        printWindow.print();
        printWindow.close();
    }, 250);
    showToast('Printing bill...', 'success');
  };

  const renderContent = () => {
    const currentOrder = orders.find(o => o.table === selectedTable && o.status !== 'Completed');
    
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard {...dashboardData} />;
      case 'dine-in':
        return selectedTable ? 
          <CurrentOrder 
            key={selectedTable}
            order={currentOrder}
            menuItems={menuItems}
            onAddItemToOrder={handleAddItemToOrder}
            onBackToFloorPlan={handleBackToFloorPlan}
            onUpdateOrderItem={handleUpdateOrderItem}
            onUpdateOrderDiscount={handleUpdateOrderDiscount}
            onClearOrder={handleClearOrder}
            onSettlePayment={handleSettlePayment}
            onPlaceOrder={handlePlaceOrder}
            onPrintBill={handlePrintBill}
            onAddMiscCharge={handleAddMiscCharge}
            onRemoveOrderItem={handleRemoveOrderItem} // Pass the new function
            appSettings={appSettings}
          /> : 
          <FloorPlan 
              tables={tables} 
              orders={orders} 
              onTableSelect={handleTableSelect} 
              appSettings={appSettings}
          />;
      case 'menu-items':
        return <Menu menuItems={menuItems} onOpenAddItemModal={handleOpenAddItemModal} onDeleteItem={handleDeleteMenuItem} onBulkAdd={handleBulkAdd} />;
      case 'table-setup':
        return <TableSetup tables={tables} onAddTable={handleOpenAddTableModal} onEditTable={handleOpenEditTableModal} onDeleteTable={handleDeleteTable} />;
      case 'order-history':
        return <Orders orders={orders} menuItems={menuItems} onDeleteOrder={handleDeleteOrder} onOpenViewOrderModal={setViewingOrder} appSettings={appSettings}/>;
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
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} appSettings={appSettings} />
      <div className="app-content">
        <header className="app-header">
          <div className="header-left">
            <span className="header-title">POS System</span>
          </div>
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
          appSettings={appSettings}
        />
      }
    </div>
  );
}

export default App;
