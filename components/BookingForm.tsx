
import React, { useState } from 'react';
import type { RationItem, Booking, BookingItem, User } from '../types';
import Card from './common/Card';
import Button from './common/Button';
import Input from './common/Input';
import { CalendarIcon, ClockIcon } from './icons/Icons';
import FaceVerification from './FaceVerification';

interface BookingFormProps {
  stock: RationItem[];
  onBooking: (booking: Omit<Booking, 'id'>) => void;
  user: User;
}

const availableTimeSlots = [
  "09:00 AM - 10:00 AM",
  "10:00 AM - 11:00 AM",
  "11:00 AM - 12:00 PM",
  "02:00 PM - 03:00 PM",
  "03:00 PM - 04:00 PM",
  "04:00 PM - 05:00 PM",
];

const BookingForm: React.FC<BookingFormProps> = ({ stock, onBooking, user }) => {
  const [rationCardId, setRationCardId] = useState('');
  const [selectedItems, setSelectedItems] = useState<BookingItem[]>([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [showFaceVerification, setShowFaceVerification] = useState(false);

  const handleItemQuantityChange = (itemId: string, quantity: number) => {
    const existingItemIndex = selectedItems.findIndex(item => item.itemId === itemId);
    if (quantity > 0) {
      if (existingItemIndex !== -1) {
        const updatedItems = [...selectedItems];
        updatedItems[existingItemIndex] = { ...updatedItems[existingItemIndex], quantity };
        setSelectedItems(updatedItems);
      } else {
        setSelectedItems([...selectedItems, { itemId, quantity }]);
      }
    } else {
      setSelectedItems(selectedItems.filter(item => item.itemId !== itemId));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rationCardId.match(/^TN-\d{2}-\d{10}$/)) {
      setError('Invalid Ration Card ID. Format: TN-XX-XXXXXXXXXX');
      return;
    }
    if (selectedItems.length === 0) {
      setError('Please select at least one item.');
      return;
    }
    if (!selectedSlot) {
      setError('Please select a time slot.');
      return;
    }
    
    const anyFaceSet = user.registeredFaces?.some(f => f.isSet);
    if (!anyFaceSet) {
      setError('⚠️ No family member Face ID set. Please go to Profile & Settings to register at least one face first.');
      return;
    }

    setError(null);
    setShowFaceVerification(true);
  };

  const handleVerificationSuccess = () => {
    onBooking({
      rationCardId,
      items: selectedItems,
      timeSlot: selectedSlot,
      date: new Date().toISOString().split('T')[0],
    });
    setRationCardId('');
    setSelectedItems([]);
    setSelectedSlot('');
    setShowFaceVerification(false);
  };

  return (
    <>
      {showFaceVerification && (
        <FaceVerification 
          rationCardId={rationCardId}
          registeredFaces={user.registeredFaces}
          onSuccess={handleVerificationSuccess}
          onCancel={() => setShowFaceVerification(false)}
        />
      )}
      <Card>
        <h2 className="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-blue-400 mb-6 font-sans tracking-tight">Book Your Token</h2>
        {error && <div className="bg-red-500/20 border border-red-500 text-red-300 p-3 rounded-lg mb-4">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="rationCardId" className="block text-sm font-medium text-gray-300 mb-2">Ration Card ID</label>
            <Input 
              id="rationCardId" 
              type="text" 
              placeholder="e.g., TN-01-1234567890" 
              value={rationCardId} 
              onChange={(e) => setRationCardId(e.target.value)} 
            />
          </div>
          
          <div>
              <h3 className="text-lg font-medium text-gray-300 mb-3">Select Items</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {stock.filter(item => item.quantity > 0).map(item => (
                  <div key={item.id} className="bg-white/5 p-3 rounded-lg flex justify-between items-center group hover:bg-white/10 transition-colors">
                      <div className="flex flex-col">
                          <span className="font-semibold">{item.icon} {item.name}</span>
                          {item.description && <span className="text-xs text-gray-400 mb-1">{item.description}</span>}
                          <span className="text-xs text-gray-500 block">Available: {item.quantity} {item.unit}</span>
                      </div>
                      <Input 
                          type="number" 
                          min="0" 
                          max={Math.min(item.quantity, item.name === 'Sugar' ? 2 : 10)} // Example limit
                          className="w-20 text-center"
                          placeholder="Qty"
                          onChange={(e) => handleItemQuantityChange(item.id, parseInt(e.target.value) || 0)}
                      />
                  </div>
              ))}
              </div>
          </div>

          <div>
            <h3 className="text-lg font-medium text-gray-300 mb-3 flex items-center"><ClockIcon className="w-5 h-5 mr-2" /> Select Time Slot</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {availableTimeSlots.map(slot => (
                <button 
                  key={slot} 
                  type="button"
                  onClick={() => setSelectedSlot(slot)}
                  className={`p-3 rounded-lg text-sm text-center transition-all duration-200 ${selectedSlot === slot ? 'bg-blue-600 shadow-lg scale-105' : 'bg-white/10 hover:bg-white/20'}`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>
          
          <Button type="submit" className="w-full">
            Confirm Booking
          </Button>
        </form>
      </Card>
    </>
  );
};

export default BookingForm;
