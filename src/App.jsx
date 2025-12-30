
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
import Receipt from './modules/orders/Receipt';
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
    const [appSettings, setAppSettings] = useState({ currencySymbol: '₹', printKot: true, logo: '' });
    const [isRearrangeMode, setIsRearrangeMode] = useState(false);
    const [isSettlePaymentModalOpen, setSettlePaymentModalOpen] = useState(false);
    const [settlingOrder, setSettlingOrder] = useState(null);

    const receiptRef = useRef();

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
                setAppSettings(doc.data());
            }
        });

        return () => {
            unsubscribeTables();
            unsubscribeMenuItems();
            unsubscribeOrders();
            unsubscribeSettings();
        };
    }, []);

    const isOrderActive = useCallback((order) => {
        return order && !['Settled', 'Cancelled'].includes(order.status);
    }, []);

    const getActiveOrderForTable = useCallback((tableNumber) => {
        return orders.find(o => o.table === tableNumber && isOrderActive(o));
    }, [orders, isOrderActive]);


    const handleNavigation = async (tab) => {
        if (activeTab === 'dine-in' && selectedTable) {
            const currentOrder = getActiveOrderForTable(selectedTable);
            if (currentOrder && currentOrder.status === 'Pending') {
                await deleteDoc(doc(db, "orders", currentOrder.id));
                toast.info(`Order for Table ${selectedTable} was cleared.`);
            }
        }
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
            }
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
        await addDoc(collection(db, "tables"), table);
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
            }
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

    const handleTableSelect = async (tableNumber) => {
        const existingOrder = getActiveOrderForTable(tableNumber);
        if (!existingOrder) {
            const newOrder = {
                table: tableNumber,
                items: [],
                status: 'Pending',
                date: null, 
                discount: 0,
            };
            await addDoc(collection(db, "orders"), newOrder);
        }
        setSelectedTable(tableNumber);
        setActiveTab('dine-in');
    };

    const handleBackToFloorPlan = async () => {
        const currentOrder = getActiveOrderForTable(selectedTable);
        if (currentOrder && currentOrder.status === 'Pending') {
            await deleteDoc(doc(db, "orders", currentOrder.id));
            toast.info(`Order for Table ${selectedTable} was cleared.`);
        }
        setSelectedTable(null);
    };

    const handleAddItemToOrder = async (orderId, item) => {
        const orderRef = doc(db, "orders", orderId);
        const order = orders.find(o => o.id === orderId);
        const existingItem = order.items.find(i => i.id === item.id);
        
        let newItems;
        if (existingItem) {
            newItems = order.items.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
        } else {
            newItems = [...order.items, { ...item, quantity: 1 }];
        }
        await updateDoc(orderRef, { items: newItems });
    };

    const handleUpdateOrderItem = async (orderId, itemId, quantity) => {
        if (quantity < 0) return;
    
        const orderRef = doc(db, "orders", orderId);
        const order = orders.find(o => o.id === orderId);
        const newItems = order.items.map(i => i.id === itemId ? { ...i, quantity } : i);
        await updateDoc(orderRef, { items: newItems });
    };
    
    const handleRemoveOrderItem = async (orderId, itemId) => {
        const orderRef = doc(db, "orders", orderId);
        const order = orders.find(o => o.id === orderId);
        const newItems = order.items.filter(i => i.id !== itemId);
        await updateDoc(orderRef, { items: newItems });
    };

    const handleUpdateOrderDiscount = async (orderId, discount) => {
        const orderRef = doc(db, "orders", orderId);
        await updateDoc(orderRef, { discount });
    };

    const handleClearOrder = (order) => {
        setConfirmDialogProps({
            message: `Are you sure you want to clear the entire order for Table ${order.table}? This action cannot be undone.`,
            onConfirm: async () => {
                try {
                    const orderRef = doc(db, "orders", order.id);
                    await updateDoc(orderRef, { status: 'Cancelled', items: [] });
    
                    const tableToUpdate = tables.find(t => t.number === order.table);
                    if (tableToUpdate) {
                        const tableRef = doc(db, "tables", tableToUpdate.id);
                        await updateDoc(tableRef, { status: 'Available' });
                    }
    
                    toast.success(`Order for Table ${order.table} has been cleared.`);
                    setSelectedTable(null); 
                    setActiveTab('dine-in'); 
                } catch (error) {
                    console.error("Error clearing order: ", error);
                    toast.error("Failed to clear order. Please try again.");
                }
            }
        });
        setConfirmDialogOpen(true);
    };

    const handleSettlePayment = (order) => {
        setSettlingOrder(order);
        setSettlePaymentModalOpen(true);
    };

    const handleConfirmSettlePayment = async (order, paymentMethod) => {
        try {
            const orderRef = doc(db, "orders", order.id);
            await updateDoc(orderRef, { status: 'Settled', paymentMethod });

            const tableToUpdate = tables.find(t => t.number === order.table);
            if (tableToUpdate) {
                const tableRef = doc(db, "tables", tableToUpdate.id);
                await updateDoc(tableRef, { status: 'Available' });
            }

            toast.success(`Table ${order.table} has been settled with ${paymentMethod}.`);
            setSettlePaymentModalOpen(false);
            setSettlingOrder(null);
            setSelectedTable(null);
            setActiveTab('dine-in');
        } catch (error) {
            console.error("Error settling payment: ", error);
            toast.error("Failed to settle payment. Please try again.");
        }
    };
    
    const handlePlaceOrder = async (orderId) => {
        const orderRef = doc(db, "orders", orderId);
        await updateDoc(orderRef, { status: 'Placed', date: new Date().toISOString() });
        toast.success('Order has been placed!');
    };
    
    const handlePrintBill = useReactToPrint({
        content: () => receiptRef.current,
        onAfterPrint: async () => {
            const orderId = viewingOrder ? viewingOrder.id : getActiveOrderForTable(selectedTable)?.id;
            if (orderId) {
                const orderRef = doc(db, "orders", orderId);
                await updateDoc(orderRef, { status: 'Billed' });
                toast.info('Bill has been printed.');
            }
        },
    });

    const handleAddOrUpdateMiscCharge = async (order) => {
        if (!order || !order.date) {
            toast.error("Cannot add MISC charge to an unplaced order.");
            return;
        }
    
        const durationInMinutes = Math.floor((new Date() - new Date(order.date)) / 60000);
        const miscPrice = durationInMinutes * 2.5;
    
        const orderRef = doc(db, "orders", order.id);
        const miscItemIndex = order.items.findIndex(item => item.id === 'misc-charge');
    
        let newItems = [...order.items];
    
        if (miscItemIndex > -1) {
            newItems[miscItemIndex] = { ...newItems[miscItemIndex], price: miscPrice, quantity: 1 };
            toast.info("MISC charge updated.");
        } else {
            const miscItem = {
                id: 'misc-charge',
                name: 'MISC',
                price: miscPrice,
                quantity: 1,
                category: 'Misc',
                foodType: 'veg',
            };
            newItems.push(miscItem);
            toast.success("MISC charge added.");
        }
    
        await updateDoc(orderRef, { items: newItems });
    };

    const handleUpdateOrderItemPrice = async (orderId, itemId, newPrice) => {
        const orderRef = doc(db, "orders", orderId);
        const order = orders.find(o => o.id === orderId);
        const newItems = order.items.map(item => 
            item.id === itemId ? { ...item, price: parseFloat(newPrice) || 0 } : item
        );
        await updateDoc(orderRef, { items: newItems });
        toast.info("Item price updated.");
    };
    
    const handleDeleteOrder = (orderId) => {
        setConfirmDialogProps({
            message: 'Are you sure you want to permanently delete this order record?',
            onConfirm: async () => {
                await deleteDoc(doc(db, "orders", orderId));
                toast.success('Order record deleted permanently.');
            }
        });
        setConfirmDialogOpen(true);
    };

    const dashboardData = useMemo(() => {
        const settledOrders = orders.filter(o => o.status === 'Settled');
        const totalSales = settledOrders.reduce((acc, o) => acc + o.items.reduce((sum, i) => sum + i.price * i.quantity, 0) - (o.discount || 0), 0);
        const totalDiscount = settledOrders.reduce((acc, o) => acc + (o.discount || 0), 0);
        const liveOrders = orders.filter(isOrderActive);

        const allItems = orders.flatMap(o => o.items);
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
            upiSales: 0,
            cashSales: 0,
            cardSales: 0,
            activeTables: tables.filter(t => getActiveOrderForTable(t.number)).length || 0,
            totalDiscount: totalDiscount || 0,
            liveOrders: liveOrders.length || 0,
            mostOrderedItems: mostOrderedItems,
        };
    }, [orders, tables, getActiveOrderForTable, isOrderActive]);
    
    const renderContent = () => {
        const currentOrder = selectedTable ? getActiveOrderForTable(selectedTable) : null;
        
        switch (activeTab) {
          case 'dashboard':
            return <Dashboard {...dashboardData} appSettings={appSettings} />;
          case 'dine-in':
            return selectedTable && currentOrder ? 
              <CurrentOrder 
                key={currentOrder.id}
                order={currentOrder}
                menuItems={menuItems}
                onAddItemToOrder={handleAddItemToOrder}
                onBackToFloorPlan={handleBackToFloorPlan}
                onUpdateOrderItem={handleUpdateOrderItem}
                onUpdateOrderDiscount={handleUpdateOrderDiscount}
                onClearOrder={handleClearOrder}
                onSettlePayment={handleSettlePayment}
                onPlaceOrder={handlePlaceOrder}
                onPrintBill={() => handlePrintBill(currentOrder)}
                onAddOrUpdateMiscCharge={handleAddOrUpdateMiscCharge}
                onRemoveOrderItem={handleRemoveOrderItem}
                onUpdateOrderItemPrice={handleUpdateOrderItemPrice}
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
            return <Settings settings={appSettings} onUpdateSettings={async (newSettings) => await updateDoc(doc(db, "settings", "appSettings"), newSettings)} />;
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
                {isConfirmDialogOpen && <ConfirmDialog {...confirmDialogProps} onClose={() => setConfirmDialogOpen(false)} />}
                {isBulkAddModalOpen && <BulkAddModal onClose={() => setBulkAddModalOpen(false)} onBulkAdd={handleBulkAdd} />}
                {isSettlePaymentModalOpen && <SettlePaymentModal order={settlingOrder} onSettle={handleConfirmSettlePayment} onClose={() => setSettlePaymentModalOpen(false)} appSettings={appSettings} />}
                <div style={{ display: 'none' }}>
                  <Receipt ref={receiptRef} order={viewingOrder || getActiveOrderForTable(selectedTable)} appSettings={appSettings} />
                </div>
                <ToastContainer position="bottom-right" autoClose={3000} hideProgressBar={false} />
            </div>
        </PrintProvider>
    );
}

export default App;
