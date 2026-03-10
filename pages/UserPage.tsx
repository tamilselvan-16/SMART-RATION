import React, { useState } from 'react';
import BookingForm from '../components/BookingForm';
import StockDisplay from '../components/StockDisplay';
import { RationItem, Booking, User } from '../types';
import { ShoppingCartIcon, ClipboardListIcon, ClockIcon, UserIcon } from '../components/icons/Icons';
import RationDetails from '../components/user/RationDetails';
import PurchaseHistory from '../components/user/PurchaseHistory';
import ProfileSettings from '../components/user/ProfileSettings';


interface UserPageProps {
  user: User;
  stock: RationItem[];
  onBooking: (booking: Omit<Booking, 'id'>) => void;
  onUpdateUser: (user: User) => void;
}

type UserView = 'booking' | 'details' | 'history' | 'profile';

const UserPage: React.FC<UserPageProps> = ({ user, stock, onBooking, onUpdateUser }) => {
  const [activeView, setActiveView] = useState<UserView>('booking');

  const navItems = [
    { id: 'booking', label: 'Book Token', icon: ShoppingCartIcon },
    { id: 'details', label: 'My Rations', icon: ClipboardListIcon },
    { id: 'history', label: 'History', icon: ClockIcon },
    { id: 'profile', label: 'Profile & Settings', icon: UserIcon },
  ];

  const renderContent = () => {
    switch (activeView) {
      case 'booking':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 animate-fadeIn">
            <div className="lg:col-span-3">
              <BookingForm stock={stock} onBooking={onBooking} user={user} />
            </div>
            <div className="lg:col-span-2">
              <StockDisplay stock={stock} />
            </div>
          </div>
        );
      case 'details':
        return <RationDetails user={user} stock={stock} />;
      case 'history':
        return <PurchaseHistory history={user.purchaseHistory} stock={stock} />;
      case 'profile':
        return <ProfileSettings user={user} onUpdateUser={onUpdateUser} />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-black/30 backdrop-blur-sm border border-white/10 rounded-2xl p-2 flex flex-wrap justify-center gap-2">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => setActiveView(item.id as UserView)}
            className={`flex-grow sm:flex-grow-0 flex items-center justify-center px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
              activeView === item.id
                ? 'bg-blue-600 shadow-lg text-white'
                : 'text-gray-300 hover:bg-white/10'
            }`}
          >
            <item.icon className="w-5 h-5 mr-2" />
            {item.label}
          </button>
        ))}
      </div>
      <div>{renderContent()}</div>
    </div>
  );
};

export default UserPage;