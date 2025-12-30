
import React, { useState, useEffect, useCallback } from 'react';
import { collection, onSnapshot, addDoc, doc, updateDoc, deleteDoc, query, where } from 'firebase/firestore';
import { db } from './firebase'; // assuming you have firebase configured in this file
import Sidebar from './components/sidebar/Sidebar';
import Dashboard from './modules/dashboard/Dashboard';
import FloorPlan from './modules/floorplan/FloorPlan';
import CurrentOrder from './modules/orders/CurrentOrder';
import Menu from './modules/menu/Menu';
import TableSetup from './modules/tables/TableSetup';
import Orders from './modules/orders/Orders';
import Settings from './modules/settings/Settings';
import AddItemModal from './components/modals/AddItemModal';
import AddTableModal from './components/modals/AddTableModal';
import EditTableModal from './components/modals/EditTableModal';
import ViewOrderModal from './components/modals/ViewOrderModal';
import ConfirmationModal from './components/modals/ConfirmationModal';
import MiscChargeModal from './components/modals/MiscChargeModal';
import BulkAddModal from './components/modals/BulkAddModal';
import PrintProvider from './components/print/PrintProvider';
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
    const [isAddTableModalOpen, setAddTableModalOpen] = useState(false);
    const [isEditTableModalOpen, setEditTableModalOpen] = useState(false);
    const [editingTable, setEditingTable] = useState(null);
    const [viewingOrder, setViewingOrder] = useState(null);
    const [isConfirmationModalOpen, setConfirmationModalOpen] = useState(false);
    const [confirmationProps, setConfirmationProps] = useState({});
    const [isMiscChargeModalOpen, setMiscChargeModalOpen] = useState(false);
    const [miscChargeOrder, setMiscChargeOrder] = useState(null);
    const [isBulkAddModalOpen, setBulkAddModalOpen] = useState(false);
    const [appSettings, setAppSettings] = useState({ currencySymbol: '₹', printKot: true });
    const [isRearrangeMode, setIsRearrangeMode] = useState(false);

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
    
    // Menu Item Management
    const handleAddMenuItem = async (item) => {
        await addDoc(collection(db, "menuItems"), item);
        setAddItemModalOpen(false);
    };

    const handleDeleteMenuItem = (itemId) => {
        setConfirmationProps({
            message: 'Are you sure you want to delete this menu item?',
            onConfirm: async () => {
                await deleteDoc(doc(db, "menuItems", itemId));
                toast.success('Menu item deleted successfully!');
            }
        });
        setConfirmationModalOpen(true);
    };

    const handleBulkAdd = async (items) => {
        const promises = items.map(item => addDoc(collection(db, "menuItems"), item));
        await Promise.all(promises);
        setBulkAddModalOpen(false);
        toast.success(`${items.length} items added successfully!`);
    };

    const handleOpenAddItemModal = () => setAddItemModalOpen(true);

    // Table Management
    const handleAddTable = async (table) => {
        await addDoc(collection(db, "tables"), table);
        setAddTableModalOpen(false);
    };

    const handleEditTable = async (table) => {
        if (!editingTable) return;
        const tableRef = doc(db, "tables", editingTable.id);
        await updateDoc(tableRef, table);
        setEditTableModalOpen(false);
        setEditingTable(null);
    };

    const handleDeleteTable = (tableId) => {
        setConfirmationProps({
            message: 'Are you sure you want to delete this table?',
            onConfirm: async () => {
                await deleteDoc(doc(db, "tables", tableId));
                toast.success('Table deleted successfully!');
            }
        });
        setConfirmationModalOpen(true);
    };
    
    const handleOpenAddTableModal = () => setAddTableModalOpen(true);

    const handleOpenEditTableModal = (table) => {
        setEditingTable(table);
        setEditTableModalOpen(true);
    };

    // Order Management
    const handleTableSelect = async (tableNumber) => {
        const existingOrder = getActiveOrderForTable(tableNumber);
        if (!existingOrder) {
            const newOrder = {
                table: tableNumber,
                items: [],
                status: 'Pending',
                date: null, // Date is set when order is placed
                discount: 0,
                miscCharges: 0,
                miscChargeNotes: ""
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
        setConfirmationProps({
            message: 'Are you sure you want to clear the entire order for this table?',
            onConfirm: async () => {
                await deleteDoc(doc(db, "orders", order.id));
                toast.success(`Order for Table ${order.table} has been cleared.`);
                setSelectedTable(null); // Go back to floor plan
            }
        });
        setConfirmationModalOpen(true);
    };

    const handleSettlePayment = (order) => {
        setConfirmationProps({
            message: 'Confirm that the payment has been settled.',
            onConfirm: async () => {
                const orderRef = doc(db, "orders", order.id);
                await updateDoc(orderRef, { status: 'Settled' });
                toast.success(`Table ${order.table} has been settled.`);
                setSelectedTable(null); // Go back to floor plan
            }
        });
        setConfirmationModalOpen(true);
    };
    
    const handlePlaceOrder = async (orderId) => {
        const orderRef = doc(db, "orders", orderId);
        await updateDoc(orderRef, { status: 'Placed', date: new Date().toISOString() });
        toast.success('Order has been placed!');
    };
    
    const handlePrintBill = async (orderId) => {
        const orderRef = doc(db, "orders", orderId);
        await updateDoc(orderRef, { status: 'Billed' });
        toast.info('Bill has been printed.');
    };

    const handleAddMiscCharge = async (orderId, amount, notes) => {
        const orderRef = doc(db, "orders", orderId);
        await updateDoc(orderRef, { miscCharges: amount, miscChargeNotes: notes });
        setMiscChargeModalOpen(false);
    };
    
    const handleDeleteOrder = (orderId) => {
        setConfirmationProps({
            message: 'Are you sure you want to permanently delete this order record?',
            onConfirm: async () => {
                await deleteDoc(doc(db, "orders", orderId));
                toast.success('Order record deleted permanently.');
            }
        });
        setConfirmationModalOpen(true);
    };

    // Dashboard Data
    const dashboardData = {
        totalRevenue: orders.filter(o => o.status === 'Settled').reduce((acc, o) => acc + o.items.reduce((sum, i) => sum + i.price * i.quantity, 0) - (o.discount || 0) + (o.miscCharges || 0), 0),
        totalOrders: orders.length,
        activeTables: tables.filter(t => getActiveOrderForTable(t.number)).length,
        tables,
        orders,
        menuItems
    };
    
    const renderContent = () => {
        const currentOrder = selectedTable ? getActiveOrderForTable(selectedTable) : null;
        
        switch (activeTab) {
          case 'dashboard':
            return <Dashboard {...dashboardData} />;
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
                onPrintBill={handlePrintBill}
                onAddMiscCharge={(order) => { setMiscChargeOrder(order); setMiscChargeModalOpen(true); }}
                onRemoveOrderItem={handleRemoveOrderItem}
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
            return <Dashboard {...dashboardData} />;
        }
      };

    return (
        <PrintProvider>
            <div className="app-container">
                <Sidebar activeTab={activeTab} onTabClick={handleNavigation} />
                <main className="main-content">
                    {renderContent()}
                </main>
                {isAddItemModalOpen && <AddItemModal onClose={() => setAddItemModalOpen(false)} onAddMenuItem={handleAddMenuItem} menuItems={menuItems} />}
                {isAddTableModalOpen && <AddTableModal onClose={() => setAddTableModalOpen(false)} onAddTable={handleAddTable} tables={tables} />}
                {isEditTableModalOpen && <EditTableModal onClose={() => { setEditTableModalOpen(false); setEditingTable(null); }} onEditTable={handleEditTable} table={editingTable} tables={tables} />}
                {viewingOrder && <ViewOrderModal order={viewingOrder} onClose={() => setViewingOrder(null)} menuItems={menuItems} appSettings={appSettings} />}
                {isConfirmationModalOpen && <ConfirmationModal {...confirmationProps} onClose={() => setConfirmationModalOpen(false)} />}
                {isMiscChargeModalOpen && <MiscChargeModal order={miscChargeOrder} onClose={() => setMiscChargeModalOpen(false)} onAddMiscCharge={handleAddMiscCharge} appSettings={appSettings} />}
                {isBulkAddModalOpen && <BulkAddModal onClose={() => setBulkAddModalOpen(false)} onBulkAdd={handleBulkAdd} />}
                <ToastContainer position="bottom-right" autoClose={3000} hideProgressBar={false} />
            </div>
        </PrintProvider>
    );
}

export default App;
