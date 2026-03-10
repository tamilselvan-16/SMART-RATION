import React from 'react';
import AdminPanel from '../components/AdminPanel';
import { RationItem, Booking } from '../types';

interface AdminPageProps {
    bookings: Booking[];
    stock: RationItem[];
    onStockUpdate: (itemId: string, newQuantity: number) => void;
}

const AdminPage: React.FC<AdminPageProps> = ({ bookings, stock, onStockUpdate }) => {
    return (
        <AdminPanel 
            bookings={bookings} 
            stock={stock} 
            onStockUpdate={onStockUpdate} 
        />
    );
};

export default AdminPage;
