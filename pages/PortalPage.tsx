
import React from 'react';
import Card from '../components/common/Card';
import { UserIcon, ShieldCheckIcon, EyeIcon, PackageIcon } from '../components/icons/Icons';

interface PortalPageProps {
  onSelectLogin: (view: 'user' | 'admin' | 'supervisor') => void;
}

const PortalCard: React.FC<{
  onClick: () => void;
  icon: React.ReactNode;
  title: string;
  description: string;
  className: string;
}> = ({ onClick, icon, title, description, className }) => (
  <button
    onClick={onClick}
    className={`p-8 rounded-2xl text-left transition-all duration-300 transform hover:scale-105 hover:shadow-2xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 ${className}`}
  >
    <div className="flex items-center justify-center w-16 h-16 mb-6 bg-white/10 rounded-full">
      {icon}
    </div>
    <h3 className="text-2xl font-bold text-white mb-2">{title}</h3>
    <p className="text-gray-400">{description}</p>
  </button>
);

const PortalPage: React.FC<PortalPageProps> = ({ onSelectLogin }) => {
  return (
    <div className="flex items-center justify-center min-h-[70vh] animate-fadeIn">
      <Card className="max-w-6xl w-full">
        
        {/* App Description / Hero Section */}
        <div className="text-center mb-12 space-y-4">
             <div className="inline-flex items-center justify-center p-4 bg-blue-500/10 rounded-full mb-4 ring-1 ring-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.3)]">
                <PackageIcon className="w-12 h-12 text-blue-400" />
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-400 to-teal-400 leading-tight">
                Smart Ration Hub 2.0
            </h1>
            <p className="text-lg md:text-xl text-gray-300 max-w-4xl mx-auto leading-relaxed mt-4">
                Revolutionizing Public Distribution with <span className="text-cyan-300 font-semibold">AI-Powered Logistics</span>. 
                Experience the future of seamless governance—Book tokens instantly, Track inventory in real-time, and Ensure food security for every citizen.
            </p>
            <p className="text-sm text-gray-500 italic font-mono tracking-wider">"Efficiency delivered. Integrity ensured."</p>
        </div>

        <div className="border-t border-white/10 mb-10"></div>

        <h2 className="text-2xl font-bold text-center text-gray-200 mb-2">
          Select Your Role
        </h2>
        <p className="text-center text-gray-400 mb-10">
          Choose your portal to access the system.
        </p>

        <div className="grid md:grid-cols-3 gap-8">
          <PortalCard
            onClick={() => onSelectLogin('user')}
            icon={<UserIcon className="w-8 h-8 text-blue-400" />}
            title="User Login"
            description="Book your ration tokens and check live stock availability."
            className="bg-gradient-to-br from-blue-900/50 to-gray-900/50 border border-blue-800 focus:ring-blue-500"
          />
          <PortalCard
            onClick={() => onSelectLogin('admin')}
            icon={<ShieldCheckIcon className="w-8 h-8 text-purple-400" />}
            title="Admin Login"
            description="Manage stock levels, view daily bookings, and oversee shop operations."
            className="bg-gradient-to-br from-purple-900/50 to-gray-900/50 border border-purple-800 focus:ring-purple-500"
          />
           <PortalCard
            onClick={() => onSelectLogin('supervisor')}
            icon={<EyeIcon className="w-8 h-8 text-teal-400" />}
            title="Supervisor Panel"
            description="Monitor all shops, view analytics, and access AI-powered demand forecasts."
            className="bg-gradient-to-br from-teal-900/50 to-gray-900/50 border border-teal-800 focus:ring-teal-500"
          />
        </div>
      </Card>
    </div>
  );
};

export default PortalPage;
