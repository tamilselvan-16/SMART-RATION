
import React, { useState } from 'react';
import { Shop, Complaint, SupervisorView } from '../types';
import Sidebar from '../components/supervisor/Sidebar';
import ShopsMap from '../components/supervisor/ShopsMap';
import StockTracker from '../components/supervisor/StockTracker';
import Reports from '../components/supervisor/Reports';
import FraudDetection from '../components/supervisor/FraudDetection';
import Dashboard from '../components/supervisor/Dashboard';
import Complaints from '../components/supervisor/Complaints';
import Alerts from '../components/supervisor/Alerts';
import TokenDetails from '../components/supervisor/TokenDetails';

interface SupervisorPageProps {
    shops: Shop[];
    complaints: Complaint[];
    onResolveComplaint: (complaintId: string) => void;
}

const SupervisorPage: React.FC<SupervisorPageProps> = ({ shops, complaints, onResolveComplaint }) => {
    const [activeView, setActiveView] = useState<SupervisorView>('dashboard');

    const renderView = () => {
        switch (activeView) {
            case 'dashboard':
                return <Dashboard shops={shops} onNavigate={setActiveView} />;
            case 'shops':
                return <ShopsMap shops={shops} />;
            case 'stock':
                return <StockTracker shops={shops} />;
            case 'reports':
                return <Reports shops={shops} />;
            case 'fraud':
                return <FraudDetection shops={shops} />;
            case 'complaints':
                return <Complaints complaints={complaints} onResolveComplaint={onResolveComplaint} />;
            case 'announcements':
                return <Alerts shops={shops} />;
            case 'token_details':
                return <TokenDetails shops={shops} />;
            default:
                return <Dashboard shops={shops} onNavigate={setActiveView} />;
        }
    }

    return (
        <div className="flex flex-col md:flex-row gap-6">
            <div className="w-full md:w-64 flex-shrink-0">
                <Sidebar activeView={activeView} setActiveView={setActiveView} />
            </div>
            <div className="flex-grow">
                {renderView()}
            </div>
        </div>
    );
};

export default SupervisorPage;