
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { collection, onSnapshot, addDoc, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from './firebase';
import Sidebar from './modules/sidebar/Sidebar';
import Dashboard from './modules/dashboard/Dashboard';
import FloorPlan from './modules/floorplan/FloorPlan';
import CurrentOrder from './modules/orders/CurrentOrder';
import Menu from './modules/menu/Menu';
import TableSetup from './modules/tablesetup/TableSetup';
import Orders from './modules/orders/Orders';
import Settings from './modules/settings/Settings';
import AddItemModal from './modules/menu/AddItemModal';
import AddEditTableModal from './modules/tablesetup/AddEditTableModal';
import OrderDetailModal from './modules/orders/OrderDetailModal';
import ConfirmDialog from './components/dialog/ConfirmDialog';
import BulkAddModal from './modules/menu/BulkAddModal';
import SettlePaymentModal from './modules/orders/SettlePaymentModal';
import PrintableInvoice from './components/invoice/PrintableInvoice';
import PrintProvider from './components/print/PrintProvider';
import { useReactToPrint } from 'react-to-print';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';

function App() {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [tables, setTables] = useState([]);
    const [menuItems, setMenuItems] = useState([]);
    const [orders, setOrders] = useState([]);
    const [selectedTable, setSelectedTable] = useState(null);
    const [isAddItemModalOpen, setAddItemModalOpen] = useState(false);
    const [isAddEditTableModalOpen, setAddEditTableModalOpen] = useState(false);
    const [editingTable, setEditingTable] = useState(null);
    const [viewingOrder, setViewingOrder] = useState(null);
    const [isConfirmDialogOpen, setConfirmDialogOpen] = useState(false);
    const [confirmDialogProps, setConfirmDialogProps] = useState({});
    const [isBulkAddModalOpen, setBulkAddModalOpen] = useState(false);
    const [appSettings, setAppSettings] = useState({ 
        theme: 'light',
        currencySymbol: '₹', 
        logo: '', 
        invoiceTemplate: '%logo%\n%invoiceTitle%\n%customerName%\n%date%\n%items%\n%subtotal%\n%discount%\n%total%\n%footer%',
        notificationEmail: ''
    });
    const [isRearrangeMode, setIsRearrangeMode] = useState(false);
    const [isSettlePaymentModalOpen, setSettlePaymentModalOpen] = useState(false);
    const [settlingOrder, setSettlingOrder] = useState(null);

    const invoiceRef = useRef();

    useEffect(() => {
        const unsubscribeTables = onSnapshot(collection(db, "tables"), (snapshot) => {
            const tablesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setTables(tablesData);
        });

        const unsubscribeMenuItems = onSnapshot(collection(db, "menuItems"), (snapshot) => {
            const menuData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setMenuItems(menuData);
        });

        const unsubscribeOrders = onSnapshot(collection(db, "orders"), (snapshot) => {
            const ordersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setOrders(ordersData);
        });

        const unsubscribeSettings = onSnapshot(doc(db, "settings", "appSettings"), (doc) => {
            if (doc.exists()) {
                const newSettings = { ...appSettings, ...doc.data() };
                setAppSettings(newSettings);
                applyTheme(newSettings.theme);
            }
        });

        return () => {
            unsubscribeTables();
            unsubscribeMenuItems();
            unsubscribeOrders();
            unsubscribeSettings();
        };
    }, []);

    const applyTheme = (themeId) => {
        document.documentElement.setAttribute('data-theme', themeId);
    };

    const isOrderActive = useCallback((order) => {
        return order && !['Settled', 'Cancelled'].includes(order.status);
    }, []);

    const getActiveOrderForTable = useCallback((tableNumber) => {
        return orders.find(o => o.table === tableNumber && isOrderActive(o));
    }, [orders, isOrderActive]);

    const handleNavigation = (tab) => {
        setSelectedTable(null);
        setActiveTab(tab);
    };

    const handleUpdateTablePosition = async (tableId, position) => {
        const tableRef = doc(db, "tables", tableId);
        await updateDoc(tableRef, { x: position.x, y: position.y });
    };
    
    const handleAddMenuItem = async (item) => {
        await addDoc(collection(db, "menuItems"), item);
        setAddItemModalOpen(false);
    };

    const handleDeleteMenuItem = (itemId) => {
        setConfirmDialogProps({
            message: 'Are you sure you want to delete this menu item?',
            onConfirm: async () => {
                await deleteDoc(doc(db, "menuItems", itemId));
                toast.success('Menu item deleted successfully!');
                setConfirmDialogOpen(false);
            },
            onCancel: () => setConfirmDialogOpen(false)
        });
        setConfirmDialogOpen(true);
    };

    const handleBulkAdd = async (items) => {
        const promises = items.map(item => addDoc(collection(db, "menuItems"), item));
        await Promise.all(promises);
        setBulkAddModalOpen(false);
        toast.success(`${items.length} items added successfully!`)
    };

    const handleOpenAddItemModal = () => setAddItemModalOpen(true);

    const handleAddTable = async (table) => {
        await addDoc(collection(db, "tables"), { ...table, status: 'Available' });
        setAddEditTableModalOpen(false);
    };

    const handleEditTable = async (table) => {
        if (!editingTable) return;
        const tableRef = doc(db, "tables", editingTable.id);
        await updateDoc(tableRef, table);
        setAddEditTableModalOpen(false);
        setEditingTable(null);
    };

    const handleDeleteTable = (tableId) => {
        setConfirmDialogProps({
            message: 'Are you sure you want to delete this table?',
            onConfirm: async () => {
                await deleteDoc(doc(db, "tables", tableId));
                toast.success('Table deleted successfully!');
                setConfirmDialogOpen(false);
            },
            onCancel: () => setConfirmDialogOpen(false)
        });
        setConfirmDialogOpen(true);
    };
    
    const handleOpenAddTableModal = () => {
        setEditingTable(null);
        setAddEditTableModalOpen(true);
    };

    const handleOpenEditTableModal = (table) => {
        setEditingTable(table);
        setAddEditTableModalOpen(true);
    };

    const handleTableSelect = (tableNumber) => {
        setSelectedTable(tableNumber);
        setActiveTab('dine-in');
    };

    const handleBackToFloorPlan = () => {
        setSelectedTable(null);
    };

    const handlePlaceOrder = async (order, items, discount) => {
        const tableToUpdate = tables.find(t => t.number === order.table);
    
        const orderData = {
            ...order,
            items: items,
            discount: discount,
            status: 'Placed',
            date: order.date || new Date().toISOString(),
        };
    
        if (order.id) { 
            const orderRef = doc(db, "orders", order.id);
            await updateDoc(orderRef, orderData);
            toast.success(`Order for Table ${order.table} has been updated!`);
        } else { 
            await addDoc(collection(db, "orders"), orderData);
            toast.success(`Order for Table ${order.table} has been placed!`);
        }
    
        if (tableToUpdate && tableToUpdate.status !== 'Occupied') {
            const tableRef = doc(db, "tables", tableToUpdate.id);
            await updateDoc(tableRef, { status: 'Occupied' });
        }
    };

    const handleCancelOrder = (order) => {
        if (!order.id) {
            toast.info("Order has been cleared.");
            return;
        }

        setConfirmDialogProps({
            message: `Are you sure you want to cancel the order for Table ${order.table}? This action cannot be undone.`,
            onConfirm: async () => {
                try {
                    const orderRef = doc(db, "orders", order.id);
                    await updateDoc(orderRef, { status: 'Cancelled' });
    
                    const tableToUpdate = tables.find(t => t.number === order.table);
                    if (tableToUpdate) {
                        const tableRef = doc(db, "tables", tableToUpdate.id);
                        await updateDoc(tableRef, { status: 'Available' });
                    }
    
                    toast.success(`Order for Table ${order.table} has been cancelled.`);
                    setSelectedTable(null); 
                    setConfirmDialogOpen(false);
                } catch (error) {
                    console.error("Error cancelling order: ", error);
                    toast.error("Failed to cancel order. Please try again.");
                    setConfirmDialogOpen(false);
                }
            },
            onCancel: () => setConfirmDialogOpen(false)
        });
        setConfirmDialogOpen(true);
    };

    const handleSettlePayment = (order) => {
        if (order.status !== 'Placed' && order.status !== 'Billed') {
            toast.error("Please place the order before settling payment.");
            return;
        }
        setSettlingOrder(order);
        setSettlePaymentModalOpen(true);
    };

    const handleConfirmSettlePayment = async (orderId, paymentMethod) => {
        const orderToSettle = orders.find(o => o.id === orderId);
        if (!orderToSettle) return;

        try {
            const orderRef = doc(db, "orders", orderToSettle.id);
            await updateDoc(orderRef, { status: 'Settled', paymentMethod });

            const tableToUpdate = tables.find(t => t.number === orderToSettle.table);
            if (tableToUpdate) {
                const tableRef = doc(db, "tables", tableToUpdate.id);
                await updateDoc(tableRef, { status: 'Available' });
            }

            toast.success(`Table ${orderToSettle.table} has been settled with ${paymentMethod}.`);
            setSettlePaymentModalOpen(false);
            setSettlingOrder(null);
            setSelectedTable(null);
        } catch (error) {
            console.error("Error settling payment: ", error);
            toast.error("Failed to settle payment. Please try again.");
        }
    };
    
    const handlePrintBill = (order) => {
        if (order.status !== 'Placed' && order.status !== 'Billed') {
            toast.error('Please place the order before printing the bill.');
            return;
        }
        setViewingOrder(order);
    };

    useEffect(() => {
        if (viewingOrder) {
            printBill();
        }
    }, [viewingOrder]);

    const printBill = useReactToPrint({
        content: () => invoiceRef.current,
        onAfterPrint: async () => {
            if (viewingOrder) {
                const orderRef = doc(db, "orders", viewingOrder.id);
                await updateDoc(orderRef, { status: 'Billed' });
                toast.info('Bill has been printed.');
                setViewingOrder(null);
            }
        },
        onPrintError: () => {
            toast.error('Failed to print bill.');
            setViewingOrder(null);
        }
    });
    
    const handleDeleteOrder = (orderId) => {
        setConfirmDialogProps({
            message: 'Are you sure you want to permanently delete this order record?',
            onConfirm: async () => {
                await deleteDoc(doc(db, "orders", orderId));
                toast.success('Order record deleted permanently.');
                setConfirmDialogOpen(false);
            },
            onCancel: () => setConfirmDialogOpen(false)
        });
        setConfirmDialogOpen(true);
    };

    const handleSettingsChange = async (newSettings, save = true) => {
        setAppSettings(newSettings);
        if (save) {
            await updateDoc(doc(db, "settings", "appSettings"), newSettings);
        }
    };

    const handleThemeChange = (themeId) => {
        const newSettings = { ...appSettings, theme: themeId };
        setAppSettings(newSettings);
        applyTheme(themeId);
    };

    const dashboardData = useMemo(() => {
        const settledOrders = orders.filter(o => o.status === 'Settled');
        const totalSales = settledOrders.reduce((acc, o) => acc + o.items.reduce((sum, i) => sum + i.price * i.quantity, 0) - (o.discount || 0), 0);
        const totalDiscount = settledOrders.reduce((acc, o) => acc + (o.discount || 0), 0);
        const liveOrders = orders.filter(isOrderActive);

        const allItems = settledOrders.flatMap(o => o.items);
        const itemCounts = allItems.reduce((acc, item) => {
            acc[item.name] = (acc[item.name] || 0) + item.quantity;
            return acc;
        }, {});

        const mostOrderedItems = Object.entries(itemCounts)
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);

        return {
            totalSales: totalSales || 0,
            totalInvoice: orders.length || 0,
            dineInSales: totalSales || 0, 
            upiSales: settledOrders.filter(o => o.paymentMethod === 'UPI').reduce((acc, o) => acc + o.items.reduce((sum, i) => sum + i.price * i.quantity, 0) - (o.discount || 0), 0),
            cashSales: settledOrders.filter(o => o.paymentMethod === 'Cash').reduce((acc, o) => acc + o.items.reduce((sum, i) => sum + i.price * i.quantity, 0) - (o.discount || 0), 0),
            cardSales: settledOrders.filter(o => o.paymentMethod === 'Card').reduce((acc, o) => acc + o.items.reduce((sum, i) => sum + i.price * i.quantity, 0) - (o.discount || 0), 0),
            activeTables: tables.filter(t => t.status === 'Occupied').length || 0,
            totalDiscount: totalDiscount || 0,
            liveOrders: liveOrders.length || 0,
            mostOrderedItems: mostOrderedItems,
        };
    }, [orders, tables, isOrderActive]);
    
    const renderContent = () => {
        let currentOrder = selectedTable ? getActiveOrderForTable(selectedTable) : null;

        if (selectedTable && !currentOrder) {
            currentOrder = {
                table: selectedTable,
                items: [],
                status: 'Pending',
                date: null, 
                discount: 0,
            };
        }

        switch (activeTab) {
          case 'dashboard':
            return <Dashboard {...dashboardData} appSettings={appSettings} />;
          case 'dine-in':
            return selectedTable ? 
              <CurrentOrder 
                key={currentOrder.id || 'new-order'}
                order={currentOrder}
                menuItems={menuItems}
                onBackToFloorPlan={handleBackToFloorPlan}
                onPlaceOrder={handlePlaceOrder}
                onCancelOrder={handleCancelOrder}
                onSettlePayment={handleSettlePayment}
                onPrintBill={handlePrintBill}
                appSettings={appSettings}
              /> : 
              <FloorPlan
                  tables={tables} 
                  orders={orders} 
                  onTableSelect={handleTableSelect} 
                  onUpdateTablePosition={handleUpdateTablePosition}
                  appSettings={appSettings}
                  isOrderActive={isOrderActive}
                  isRearrangeMode={isRearrangeMode}
                  onToggleRearrangeMode={() => setIsRearrangeMode(!isRearrangeMode)}
              />;
          case 'menu-items':
            return <Menu menuItems={menuItems} onOpenAddItemModal={handleOpenAddItemModal} onDeleteItem={handleDeleteMenuItem} onBulkAdd={() => setBulkAddModalOpen(true)} />;
          case 'table-setup':
            return <TableSetup tables={tables} onAddTable={handleOpenAddTableModal} onEditTable={handleOpenEditTableModal} onDeleteTable={handleDeleteTable} />;
          case 'order-history':
            return <Orders orders={orders} menuItems={menuItems} onDeleteOrder={handleDeleteOrder} onOpenViewOrderModal={setViewingOrder} appSettings={appSettings}/>;
          case 'settings':
                return <Settings appSettings={appSettings} onSettingsChange={handleSettingsChange} onThemeChange={handleThemeChange} />;
          default:
            return <Dashboard {...dashboardData} appSettings={appSettings} />;
        }
      };

    return (
        <PrintProvider>
            <div className="app-container">
                <Sidebar activeTab={activeTab} onNavigate={handleNavigation} appSettings={appSettings} />
                <main className="main-content">
                    {renderContent()}
                </main>
                {isAddItemModalOpen && <AddItemModal onClose={() => setAddItemModalOpen(false)} onAddMenuItem={handleAddMenuItem} menuItems={menuItems} />}
                {isAddEditTableModalOpen && <AddEditTableModal onClose={() => { setAddEditTableModalOpen(false); setEditingTable(null); }} onSave={editingTable ? handleEditTable : handleAddTable} table={editingTable} tables={tables} />}
                {viewingOrder && <OrderDetailModal order={viewingOrder} onClose={() => setViewingOrder(null)} menuItems={menuItems} appSettings={appSettings} />}
                {isConfirmDialogOpen && <ConfirmDialog {...confirmDialogProps} />}
                {isBulkAddModalOpen && <BulkAddModal onClose={() => setBulkAddModalOpen(false)} onBulkAdd={handleBulkAdd} />}
                {isSettlePaymentModalOpen && <SettlePaymentModal order={settlingOrder} onSettle={handleConfirmSettlePayment} onClose={() => setSettlePaymentModalOpen(false)} appSettings={appSettings} />}
                <div style={{ display: 'none' }}>
                  <PrintableInvoice ref={invoiceRef} order={viewingOrder} settings={appSettings} />
                </div>
                <ToastContainer position="bottom-right" autoClose={3000} hideProgressBar={false} />
            </div>
        </PrintProvider>
    );
}

export default App;
