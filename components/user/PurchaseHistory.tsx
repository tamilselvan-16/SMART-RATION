import React from 'react';
import { Booking, RationItem } from '../../types';
import Card from '../common/Card';
import { ClockIcon } from '../icons/Icons';

interface PurchaseHistoryProps {
    history: Booking[];
    stock: RationItem[]; // To get item names and icons
}

const PurchaseHistory: React.FC<PurchaseHistoryProps> = ({ history, stock }) => {
    const getItemDetails = (itemId: string) => {
        return stock.find(item => item.id === itemId) || { name: 'Unknown Item', icon: '❓', unit: '' };
    };

    return (
        <Card className="animate-fadeIn">
            <h2 className="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-blue-400 mb-6 flex items-center">
                <ClockIcon className="w-7 h-7 mr-3" />
                Purchase History
            </h2>
            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                {history.length > 0 ? history.map(booking => (
                    <div key={booking.id} className="bg-white/5 p-4 rounded-lg border border-white/10">
                        <div className="flex justify-between items-center">
                            <p className="font-bold text-gray-200">
                                {new Date(booking.date).toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' })}
                            </p>
                            <p className="text-sm text-gray-400 bg-gray-900/50 px-2 py-1 rounded">{booking.timeSlot}</p>
                        </div>
                        <ul className="text-sm list-disc list-inside mt-3 space-y-1">
                            {booking.items.map(item => {
                                const details = getItemDetails(item.itemId);
                                return (
                                    <li key={item.itemId} className="text-gray-300">
                                        <span className="font-semibold">{details.icon} {details.name}:</span> {item.quantity} {details.unit}
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                )) : (
                    <div className="text-center py-10 text-gray-400">
                        <p>No purchase history found.</p>
                    </div>
                )}
            </div>
        </Card>
    );
};

export default PurchaseHistory;
