import React, { useState } from 'react';
import { Shop } from '../../types';
import Card from '../common/Card';
import { MapPinIcon } from '../icons/Icons';

interface ShopsMapProps {
    shops: Shop[];
}

const ShopsMap: React.FC<ShopsMapProps> = ({ shops }) => {
    const [selectedShop, setSelectedShop] = useState<Shop | null>(null);

    const getPinColor = (status: Shop['status']) => {
        switch (status) {
            case 'Open': return 'bg-green-500';
            case 'Low Stock': return 'bg-yellow-500';
            case 'Closed': return 'bg-red-500';
        }
    };

    return (
        <div className="animate-fadeIn">
            <Card>
                 <h2 className="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-500 mb-6 flex items-center">
                    <MapPinIcon className="w-7 h-7 mr-3" />
                    Interactive Shop Map
                </h2>
                <div className="flex flex-col md:flex-row gap-6">
                    <div className="w-full md:w-2/3 h-96 md:h-[60vh] bg-gray-800/50 rounded-lg relative overflow-hidden border border-white/10">
                         <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-blue-900/50 to-gray-900 opacity-50"></div>
                         <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/subtle-grid.png')] opacity-10"></div>
                        {shops.map(shop => (
                            <button
                                key={shop.id}
                                onClick={() => setSelectedShop(shop)}
                                className={`absolute transform -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full transition-all duration-300 focus:outline-none ring-offset-gray-900 ${selectedShop?.id === shop.id ? 'ring-2 ring-cyan-400 scale-150' : ''}`}
                                style={{ top: shop.location.top, left: shop.location.left }}
                                aria-label={`Shop: ${shop.name}`}
                            >
                                <span className={`block w-full h-full rounded-full ${getPinColor(shop.status)}`}></span>
                                <span className="absolute -top-1 -left-1 w-6 h-6 rounded-full opacity-50 animate-ping" style={{backgroundColor: getPinColor(shop.status).replace('bg-', '')}}></span>
                            </button>
                        ))}
                    </div>
                    <div className="w-full md:w-1/3">
                        {selectedShop ? (
                            <div className="bg-white/5 p-4 rounded-lg animate-fadeIn">
                                <h3 className="text-lg font-bold text-gray-200">{selectedShop.name}</h3>
                                <p className="text-sm font-semibold mb-2" style={{color: getPinColor(selectedShop.status).replace('bg-','').replace('-500', '-400')}}>Status: {selectedShop.status}</p>
                                <p className="text-sm text-gray-400 mb-4">Manager: {selectedShop.manager}</p>
                                <h4 className="font-semibold text-gray-300 mb-2">Stock Levels:</h4>
                                <ul className="space-y-1 text-xs">
                                    {selectedShop.stock.map(item => (
                                        <li key={item.id} className="flex justify-between">
                                            <span>{item.icon} {item.name}</span>
                                            <span>{item.quantity} {item.unit}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ) : (
                            <div className="flex items-center justify-center h-full bg-white/5 p-4 rounded-lg text-gray-400">
                                <p>Select a shop on the map to view details.</p>
                            </div>
                        )}
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default ShopsMap;
