
import React from 'react';
import { MapPinIcon, WarehouseIcon, ChartBarIcon, ShieldExclamationIcon, DashboardIcon, ChatBubbleLeftRightIcon, BellIcon, ClipboardListIcon } from '../icons/Icons';
import { SupervisorView } from '../../types';

interface SidebarProps {
    activeView: SupervisorView;
    setActiveView: (view: SupervisorView) => void;
}

const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: DashboardIcon },
    { id: 'token_details', label: 'Booking Analysis', icon: ClipboardListIcon },
    { id: 'stock', label: 'Stock Management', icon: WarehouseIcon },
    { id: 'reports', label: 'Demand vs Supply', icon: ChartBarIcon },
    { id: 'complaints', label: 'Complaints', icon: ChatBubbleLeftRightIcon },
    { id: 'announcements', label: 'Announcements', icon: BellIcon },
    { id: 'fraud', label: 'Requests & Alerts', icon: ShieldExclamationIcon },
    { id: 'shops', label: 'Shops Map', icon: MapPinIcon },
];


const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView }) => {
    return (
        <nav className="bg-black/30 backdrop-blur-sm border border-white/10 rounded-2xl p-4 sticky top-6">
            <ul className="space-y-2">
                {navItems.map(item => (
                    <li key={item.id}>
                        <button
                            onClick={() => setActiveView(item.id as SupervisorView)}
                            className={`w-full flex items-center p-3 rounded-lg text-sm transition-colors duration-200 ${
                                activeView === item.id 
                                ? 'bg-teal-500/20 text-teal-300' 
                                : 'text-gray-300 hover:bg-white/10'
                            }`}
                        >
                            <item.icon className="w-5 h-5 mr-3" />
                            {item.label}
                        </button>
                    </li>
                ))}
            </ul>
        </nav>
    );
};

export default Sidebar;