
import React from 'react';
import { Shop, RationItem } from '../../types';
import Card from '../common/Card';
import { WarehouseIcon } from '../icons/Icons';

interface StockTrackerProps {
    shops: Shop[];
}

interface AggregatedStockItem extends RationItem {
    shops: { shopName: string; quantity: number }[];
}

const StockTracker: React.FC<StockTrackerProps> = ({ shops }) => {
    // Aggregate stock from all shops
    const allItems = shops.reduce((acc, shop) => {
        shop.stock.forEach(item => {
            if (!acc[item.id]) {
                acc[item.id] = { ...item, shops: [] };
            }
            acc[item.id].shops.push({ shopName: shop.name, quantity: item.quantity });
        });
        return acc;
    }, {} as Record<string, AggregatedStockItem>);

    return (
        <div className="animate-fadeIn space-y-6">
            <Card>
                <h2 className="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-500 mb-6 flex items-center">
                    <WarehouseIcon className="w-7 h-7 mr-3" />
                    Stock & Supply Tracker
                </h2>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-300">
                        <thead className="text-xs text-gray-400 uppercase bg-white/5">
                            <tr>
                                <th scope="col" className="px-6 py-3">Item</th>
                                <th scope="col" className="px-6 py-3">Distribution</th>
                                <th scope="col" className="px-6 py-3 text-right">Total Quantity</th>
                            </tr>
                        </thead>
                        <tbody>
                            {Object.values(allItems).map((item: AggregatedStockItem) => {
                                const total = item.shops.reduce((sum, s) => sum + s.quantity, 0);
                                return (
                                    <tr key={item.id} className="border-b border-gray-700 hover:bg-white/5">
                                        <th scope="row" className="px-6 py-4 font-medium whitespace-nowrap text-white">
                                            {item.icon} {item.name}
                                        </th>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col text-xs">
                                                {item.shops.map(s => (
                                                    <span key={s.shopName}>{s.shopName}: {s.quantity}</span>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right font-semibold">{total.toLocaleString()} {item.unit}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

export default StockTracker;