import React from 'react';
import type { ViewMode } from '../types';
import { LogoutIcon, ShieldCheckIcon, UserIcon, EyeIcon } from './icons/Icons';

interface HeaderProps {
  isLoggedIn: boolean;
  userRole: ViewMode | null;
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ isLoggedIn, userRole, onLogout }) => {
  
  const getRoleInfo = () => {
    switch(userRole) {
      case 'admin':
        return { icon: <ShieldCheckIcon className="w-5 h-5 mr-2 text-purple-400" />, name: 'Admin' };
      case 'supervisor':
        return { icon: <EyeIcon className="w-5 h-5 mr-2 text-teal-400" />, name: 'Supervisor' };
      case 'user':
      default:
        return { icon: <UserIcon className="w-5 h-5 mr-2 text-blue-400" />, name: 'User' };
    }
  };

  const roleInfo = getRoleInfo();

  return (
    <header className="flex flex-col sm:flex-row justify-between items-center pb-4 border-b border-white/10">
      <h1 className="text-2xl sm:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 mb-4 sm:mb-0">
        🛒 Smart Ration Hub 2.0
      </h1>
      {isLoggedIn && (
        <div className="flex items-center space-x-4">
            <div className="flex items-center text-sm text-gray-300">
                {roleInfo.icon}
                Welcome, <span className="font-semibold ml-1">{roleInfo.name}</span>
            </div>
          <button
            onClick={onLogout}
            className="flex items-center px-4 py-2 text-sm rounded-full bg-red-600/80 hover:bg-red-600 shadow-lg transition-colors duration-300"
          >
            <LogoutIcon className="w-5 h-5 mr-2" />
            Logout
          </button>
        </div>
      )}
    </header>
  );
};

export default Header;
