import React from 'react';
import { User, RationItem } from '../../types';
import Card from '../common/Card';
import { ClipboardListIcon, CalendarIcon, UserIcon } from '../icons/Icons';

interface RationDetailsProps {
    user: User;
    stock: RationItem[]; // To get item names and icons
}

const RationDetails: React.FC<RationDetailsProps> = ({ user, stock }) => {
    const getItemDetails = (itemId: string) => {
        return stock.find(item => item.id === itemId) || { name: 'Unknown Item', icon: '❓', unit: 'units' };
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
            <div className="md:col-span-2">
                <Card>
                    <h2 className="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-blue-400 mb-6 flex items-center">
                        <ClipboardListIcon className="w-7 h-7 mr-3" />
                        Your Monthly Ration Allocation
                    </h2>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-gray-300">
                            <thead className="text-xs text-gray-400 uppercase bg-white/5">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Item</th>
                                    <th scope="col" className="px-6 py-3 text-right">Allocated Quantity</th>
                                </tr>
                            </thead>
                            <tbody>
                                {user.allocation.map(allocItem => {
                                    const itemInfo = getItemDetails(allocItem.itemId);
                                    return (
                                        <tr key={allocItem.itemId} className="border-b border-gray-700 hover:bg-white/5">
                                            <th scope="row" className="px-6 py-4 font-medium whitespace-nowrap text-white">
                                                {itemInfo.icon} {itemInfo.name}
                                            </th>
                                            <td className="px-6 py-4 text-right">{allocItem.quantity} {itemInfo.unit}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>
            <div className="space-y-6">
                 <Card>
                     <h3 className="text-lg font-semibold text-gray-200 mb-4 flex items-center">
                        <UserIcon className="w-5 h-5 mr-2"/>
                        Card Holder Details
                    </h3>
                    <div className="space-y-2 text-sm">
                        <p><span className="font-semibold text-gray-400">Name:</span> {user.name}</p>
                        <p><span className="font-semibold text-gray-400">Card ID:</span> {user.rationCardId}</p>
                        <p><span className="font-semibold text-gray-400">Address:</span> {user.address}</p>
                        <p><span className="font-semibold text-gray-400">Family Members:</span> {user.familyMembers}</p>
                    </div>
                </Card>
                 <Card>
                    <h3 className="text-lg font-semibold text-gray-200 mb-4 flex items-center">
                        <CalendarIcon className="w-5 h-5 mr-2" />
                        Next Distribution
                    </h3>
                    <p className="text-3xl font-bold text-cyan-400">{new Date(user.nextDistributionDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                    <p className="text-xs text-gray-400">Please book a token before this date.</p>
                </Card>
            </div>
        </div>
    );
};

export default RationDetails;
