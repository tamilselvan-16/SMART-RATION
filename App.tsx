
import React, { useState, useCallback, useEffect } from 'react';
import { RationItem, Booking, ViewMode, Shop, User, Complaint } from './types';
import Header from './components/Header';
import AnimatedBackground from './components/AnimatedBackground';
import UserPage from './pages/UserPage';
import AdminPage from './pages/AdminPage';
import PortalPage from './pages/PortalPage';
import UserLoginPage from './pages/UserLoginPage';
import AdminLoginPage from './pages/AdminLoginPage';
import SupervisorLoginPage from './pages/SupervisorLoginPage';
import SupervisorPage from './pages/SupervisorPage';

const initialShops: Shop[] = [
  {
    id: 'shop-1', name: 'PDS Center #101',
    location: { lat: 13.0827, lng: 80.2707, top: '25%', left: '30%' },
    status: 'Open', manager: 'Mr. Kumar',
    stock: [
      { id: 'rice', name: 'Rice', description: 'Premium quality Ponni Rice (Boiled)', unit: 'kg', quantity: 450, icon: '🍚' },
      { id: 'wheat', name: 'Wheat', description: 'Whole grain Punjab Wheat', unit: 'kg', quantity: 780, icon: '🌾' },
      { id: 'sugar', name: 'Sugar', description: 'Refined Sulphur-free Sugar', unit: 'kg', quantity: 350, icon: '🍬' },
      { id: 'oil', name: 'Kerosene Oil', description: 'Fortified Palm Oil (Vitamin A & D)', unit: 'litre', quantity: 180, icon: '🛢️' },
      { id: 'dal', name: 'Dal (Lentils)', description: 'Polished Toor Dal (Split)', unit: 'kg', quantity: 390, icon: '🍛' },
    ],
    bookings: [
        { id: 'booking-1', rationCardId: 'TN-01-0023456789', items: [{ itemId: 'rice', quantity: 5 }, { itemId: 'sugar', quantity: 1 }], timeSlot: '10:00 AM - 11:00 AM', date: new Date().toISOString().split('T')[0] },
        { id: 'booking-2', rationCardId: 'TN-05-0098765432', items: [{ itemId: 'wheat', quantity: 10 }, { itemId: 'oil', quantity: 2 }], timeSlot: '11:00 AM - 12:00 PM', date: new Date().toISOString().split('T')[0] },
    ]
  },
  {
    id: 'shop-2', name: 'PDS Center #204',
    location: { lat: 13.0674, lng: 80.2376, top: '60%', left: '70%' },
    status: 'Low Stock', manager: 'Mrs. Devi',
    stock: [
      { id: 'rice', name: 'Rice', description: 'Premium quality Ponni Rice (Boiled)', unit: 'kg', quantity: 80, icon: '🍚' },
      { id: 'wheat', name: 'Wheat', description: 'Whole grain Punjab Wheat', unit: 'kg', quantity: 300, icon: '🌾' },
      { id: 'sugar', name: 'Sugar', description: 'Refined Sulphur-free Sugar', unit: 'kg', quantity: 40, icon: '🍬' },
      { id: 'oil', name: 'Kerosene Oil', description: 'Fortified Palm Oil (Vitamin A & D)', unit: 'litre', quantity: 15, icon: '🛢️' },
      { id: 'dal', name: 'Dal (Lentils)', description: 'Polished Toor Dal (Split)', unit: 'kg', quantity: 120, icon: '🍛' },
    ],
    bookings: [
        { id: 'booking-3', rationCardId: 'TN-02-1122334455', items: [{ itemId: 'wheat', quantity: 8 }], timeSlot: '02:00 PM - 03:00 PM', date: new Date().toISOString().split('T')[0] },
    ]
  },
    {
    id: 'shop-3', name: 'PDS Center #315',
    location: { lat: 13.00, lng: 80.25, top: '75%', left: '15%' },
    status: 'Closed', manager: 'Mr. Singh',
    stock: [
      { id: 'rice', name: 'Rice', description: 'Premium quality Ponni Rice (Boiled)', unit: 'kg', quantity: 0, icon: '🍚' },
      { id: 'wheat', name: 'Wheat', description: 'Whole grain Punjab Wheat', unit: 'kg', quantity: 0, icon: '🌾' },
      { id: 'sugar', name: 'Sugar', description: 'Refined Sulphur-free Sugar', unit: 'kg', quantity: 0, icon: '🍬' },
      { id: 'oil', name: 'Kerosene Oil', description: 'Fortified Palm Oil (Vitamin A & D)', unit: 'litre', quantity: 0, icon: '🛢️' },
      { id: 'dal', name: 'Dal (Lentils)', description: 'Polished Toor Dal (Split)', unit: 'kg', quantity: 0, icon: '🍛' },
    ],
    bookings: []
  },
];

const initialUser: User = {
    id: 'user-123',
    name: 'Jane Doe',
    rationCardId: 'TN-01-0023456789',
    address: '123, Main Street, Chennai, Tamil Nadu',
    familyMembers: 4,
    allocation: [
        { itemId: 'rice', quantity: 20 },
        { itemId: 'wheat', quantity: 10 },
        { itemId: 'sugar', quantity: 2 },
        { itemId: 'oil', quantity: 1 },
        { itemId: 'dal', quantity: 1 },
    ],
    nextDistributionDate: new Date(new Date().setDate(new Date().getDate() + 15)).toISOString().split('T')[0],
    purchaseHistory: [
        { id: 'booking-hist-1', rationCardId: 'TN-01-0023456789', items: [{ itemId: 'rice', quantity: 20 }, { itemId: 'sugar', quantity: 2 }], timeSlot: '10:00 AM - 11:00 AM', date: '2024-06-25' },
        { id: 'booking-hist-2', rationCardId: 'TN-01-0023456789', items: [{ itemId: 'wheat', quantity: 10 }, { itemId: 'oil', quantity: 1 }], timeSlot: '02:00 PM - 03:00 PM', date: '2024-06-10' },
    ],
    registeredFaces: [
        { id: 1, name: 'Member 1', isSet: false },
        { id: 2, name: 'Member 2', isSet: false },
        { id: 3, name: 'Member 3', isSet: false },
    ]
};

const initialComplaints: Complaint[] = [
    { id: 'comp-1', rationCardId: 'TN-01-0023456789', message: 'The quantity of rice received was less than allocated.', timestamp: '2024-07-28 11:30 AM', status: 'Pending' },
    { id: 'comp-2', rationCardId: 'TN-05-0098765432', message: 'The shop was closed during the booked time slot.', timestamp: '2024-07-27 02:45 PM', status: 'Pending' },
    { id: 'comp-3', rationCardId: 'TN-02-1122334455', message: 'Staff behavior was unprofessional.', timestamp: '2024-07-26 10:00 AM', status: 'Resolved' },
];


const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<ViewMode | null>(() => {
    return sessionStorage.getItem('currentUser') as ViewMode | null;
  });
  const [loginView, setLoginView] = useState<'portal' | 'user' | 'admin' | 'supervisor'>('portal');
  const [shops, setShops] = useState<Shop[]>(initialShops);
  const [user, setUser] = useState<User>(initialUser);
  const [complaints, setComplaints] = useState<Complaint[]>(initialComplaints);
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const handleLogin = (role: ViewMode) => {
    setCurrentUser(role);
    sessionStorage.setItem('currentUser', role);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    sessionStorage.removeItem('currentUser');
    setLoginView('portal');
  };

  const handleBooking = useCallback((newBooking: Omit<Booking, 'id'>) => {
    // For demo, all bookings go to the first shop
    const shopIndex = 0;
    const targetShop = shops[shopIndex];

    for (const item of newBooking.items) {
      const stockItem = targetShop.stock.find(s => s.id === item.itemId);
      if (!stockItem || stockItem.quantity < item.quantity) {
        setNotification(`Error: Not enough stock for ${stockItem?.name}. Available: ${stockItem?.quantity} ${stockItem?.unit}.`);
        return;
      }
    }
    
    const bookingWithId: Booking = { ...newBooking, id: `booking-${Date.now()}` };

    setShops(prevShops => {
      const newShops = [...prevShops];
      const shopToUpdate = { ...newShops[shopIndex] };
      
      const newStock = [...shopToUpdate.stock];
      newBooking.items.forEach(item => {
        const stockIndex = newStock.findIndex(s => s.id === item.itemId);
        if (stockIndex !== -1) {
          newStock[stockIndex] = { ...newStock[stockIndex], quantity: newStock[stockIndex].quantity - item.quantity };
        }
      });
      shopToUpdate.stock = newStock;
      
      shopToUpdate.bookings = [bookingWithId, ...shopToUpdate.bookings];

      newShops[shopIndex] = shopToUpdate;
      return newShops;
    });

    setUser(prevUser => ({
        ...prevUser,
        purchaseHistory: [bookingWithId, ...prevUser.purchaseHistory]
    }));

    setNotification('✅ Token booked successfully!');
  }, [shops]);
  
  const handleStockUpdate = useCallback((itemId: string, newQuantity: number) => {
    // For demo, admin updates the first shop
    const shopIndex = 0;

    setShops(prevShops => {
       const newShops = [...prevShops];
       const shopToUpdate = { ...newShops[shopIndex] };
       const newStock = shopToUpdate.stock.map(item =>
        item.id === itemId ? { ...item, quantity: newQuantity } : item
      );
      shopToUpdate.stock = newStock;
      newShops[shopIndex] = shopToUpdate;
      return newShops;
    });

    setNotification('📦 Stock updated successfully!');
  }, []);

  const handleResolveComplaint = useCallback((complaintId: string) => {
    setComplaints(prev => 
        prev.map(c => c.id === complaintId ? { ...c, status: 'Resolved' } : c)
    );
    setNotification('✅ Complaint marked as resolved!');
  }, []);

  const handleUpdateUser = useCallback((updatedUser: User) => {
    setUser(updatedUser);
    setNotification('👤 Profile updated successfully!');
  }, []);

  const renderContent = () => {
    if (currentUser === 'supervisor') {
        return <SupervisorPage shops={shops} complaints={complaints} onResolveComplaint={handleResolveComplaint} />;
    }
    if (currentUser === 'admin') {
      // Admin manages the first shop for this demo
      return <AdminPage bookings={shops[0].bookings} stock={shops[0].stock} onStockUpdate={handleStockUpdate} />;
    }
    if (currentUser === 'user') {
      // User books from the first shop for this demo
      return <UserPage user={user} stock={shops[0].stock} onBooking={handleBooking} onUpdateUser={handleUpdateUser} />;
    }
    
    // Render login flow if no user
    switch (loginView) {
      case 'user':
        return <UserLoginPage onLogin={() => handleLogin('user')} onBack={() => setLoginView('portal')} />;
      case 'admin':
        return <AdminLoginPage onLogin={() => handleLogin('admin')} onBack={() => setLoginView('portal')} />;
      case 'supervisor':
        return <SupervisorLoginPage onLogin={() => handleLogin('supervisor')} onBack={() => setLoginView('portal')} />;
      case 'portal':
      default:
        return <PortalPage onSelectLogin={setLoginView} />;
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden text-white font-sans">
      <AnimatedBackground />
      <div className="relative z-10 p-4 sm:p-6 lg:p-8">
        <Header 
          isLoggedIn={!!currentUser} 
          userRole={currentUser} 
          onLogout={handleLogout} 
        />
        <main className="container mx-auto mt-6">
          {renderContent()}
        </main>
      </div>
      
      {notification && (
        <div className="fixed bottom-5 right-5 bg-green-500 text-white py-2 px-4 rounded-lg shadow-lg animate-fadeIn z-50">
          {notification}
        </div>
      )}
    </div>
  );
};

export default App;
