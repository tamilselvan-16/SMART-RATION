
import React, { useState } from 'react';
import type { RationItem, Booking } from '../types';
import Card from './common/Card';
import Button from './common/Button';
import Input from './common/Input';
import {ClipboardListIcon, PackageIcon } from './icons/Icons';

interface AdminPanelProps {
  bookings: Booking[];
  stock: RationItem[];
  onStockUpdate: (itemId: string, newQuantity: number) => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ bookings, stock, onStockUpdate }) => {
  const [updatedStock, setUpdatedStock] = useState<Record<string, number>>({});

  const handleStockChange = (itemId: string, quantity: string) => {
    const numQuantity = parseInt(quantity, 10);
    if (!isNaN(numQuantity) && numQuantity >= 0) {
      setUpdatedStock(prev => ({ ...prev, [itemId]: numQuantity }));
    }
  };

  const handleUpdateClick = (itemId: string) => {
    if (updatedStock[itemId] !== undefined) {
      onStockUpdate(itemId, updatedStock[itemId]);
    }
  };

  const getItemNameAndUnit = (itemId: string) => {
      const item = stock.find(s => s.id === itemId);
      return item ? `${item.name} (${item.unit})` : 'Unknown Item';
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Bookings Section */}
      <Card>
        <h2 className="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 mb-6 flex items-center">
            <ClipboardListIcon className="w-7 h-7 mr-3" />
            Today's Bookings
        </h2>
        <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
          {bookings.length > 0 ? bookings.map(booking => (
            <div key={booking.id} className="bg-white/5 p-4 rounded-lg">
              <p className="font-bold text-gray-200">{booking.rationCardId}</p>
              <p className="text-sm text-gray-400">Slot: {booking.timeSlot}</p>
              <ul className="text-sm list-disc list-inside mt-2">
                {booking.items.map(item => (
                  <li key={item.itemId} className="text-gray-300">
                    {getItemNameAndUnit(item.itemId)}: {item.quantity}
                  </li>
                ))}
              </ul>
            </div>
          )) : <p className="text-gray-400">No bookings for today.</p>}
        </div>
      </Card>

      {/* Stock Management Section */}
      <Card>
        <h2 className="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 mb-6 flex items-center">
            <PackageIcon className="w-7 h-7 mr-3" />
            Manage Stock
        </h2>
        <div className="space-y-4">
          {stock.map(item => (
            <div key={item.id} className="flex flex-col sm:flex-row items-center justify-between bg-white/5 p-3 rounded-lg">
              <span className="font-semibold mb-2 sm:mb-0">{item.icon} {item.name}</span>
              <div className="flex items-center space-x-2">
                <Input
                  type="number"
                  className="w-32 text-center"
                  placeholder={String(item.quantity)}
                  onChange={(e) => handleStockChange(item.id, e.target.value)}
                />
                <Button onClick={() => handleUpdateClick(item.id)} size="sm">
                  Update
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default AdminPanel;
