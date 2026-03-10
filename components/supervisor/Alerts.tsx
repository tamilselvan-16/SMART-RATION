import React, { useState } from 'react';
import { Shop } from '../../types';
import Card from '../common/Card';
import Button from '../common/Button';
import { BellIcon } from '../icons/Icons';

interface AnnouncementsProps {
    shops: Shop[];
}

const Announcements: React.FC<AnnouncementsProps> = ({ shops }) => {
    const lowStockShops = shops.filter(shop => shop.status === 'Low Stock');
    const [customAlert, setCustomAlert] = useState('');

    const handleSendAlert = () => {
        if (customAlert.trim()) {
            alert(`Announcement sent to all users in the area:\n"${customAlert}"`);
            setCustomAlert('');
        }
    };

    return (
        <Card className="animate-fadeIn">
            <h2 className="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-500 mb-6 flex items-center">
                <BellIcon className="w-7 h-7 mr-3" />
                Announcements & Alerts
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <h3 className="text-lg font-semibold text-gray-200 mb-4">System Generated Alerts</h3>
                    <div className="space-y-3">
                        {lowStockShops.length > 0 ? lowStockShops.map(shop => (
                             <div key={shop.id} className="bg-yellow-500/10 border border-yellow-500/30 p-3 rounded-lg text-sm">
                                <p className="font-bold text-yellow-300">Low Stock Warning</p>
                                <p className="text-yellow-400">{shop.name} has low inventory levels. Immediate restock recommended.</p>
                            </div>
                        )) : <p className="text-gray-400">No system alerts at the moment.</p>}
                         <div className="bg-red-500/10 border border-red-500/30 p-3 rounded-lg text-sm">
                            <p className="font-bold text-red-300">Shop Closed</p>
                            <p className="text-red-400">PDS Center #315 is currently closed.</p>
                        </div>
                    </div>
                </div>
                <div>
                    <h3 className="text-lg font-semibold text-gray-200 mb-4">Broadcast New Announcement</h3>
                    <div className="space-y-4">
                        <textarea
                            value={customAlert}
                            onChange={(e) => setCustomAlert(e.target.value)}
                            placeholder="Type your message for all users..."
                            rows={4}
                            className="w-full bg-gray-900/50 border border-white/20 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors duration-200"
                        />
                        <Button onClick={handleSendAlert} className="w-full">Send to All Users</Button>
                    </div>
                </div>
            </div>
        </Card>
    );
};

export default Announcements;