
import React from 'react';
import type { RationItem } from '../types';
import Card from './common/Card';
import { PackageIcon } from './icons/Icons';

interface StockDisplayProps {
  stock: RationItem[];
}

const StockDisplay: React.FC<StockDisplayProps> = ({ stock }) => {
    
  const getProgressBarColor = (percentage: number) => {
    if (percentage > 50) return 'bg-green-500';
    if (percentage > 20) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <Card>
      <h2 className="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-blue-400 mb-6 flex items-center">
        <PackageIcon className="w-7 h-7 mr-3" />
        Live Stock Status
      </h2>
      <div className="space-y-5">
        {stock.map(item => {
          const maxStock = item.name === 'Wheat' ? 1000 : 500; // Example max values for percentage
          const percentage = (item.quantity / maxStock) * 100;
          return (
            <div key={item.id}>
              <div className="flex justify-between items-center mb-1 text-sm">
                <span className="font-semibold text-gray-200">{item.icon} {item.name}</span>
                <span className="text-gray-400">{item.quantity} {item.unit}</span>
              </div>
              <div className="w-full bg-gray-700/50 rounded-full h-2.5">
                <div 
                  className={`h-2.5 rounded-full transition-all duration-500 ${getProgressBarColor(percentage)}`}
                  style={{ width: `${percentage}%` }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};

export default StockDisplay;
