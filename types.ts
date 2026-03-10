
export interface RationItem {
  id: string;
  name: string;
  description?: string;
  unit: 'kg' | 'litre';
  quantity: number;
  icon: string;
}

export interface BookingItem {
  itemId: string;
  quantity: number;
}

export interface Booking {
  id: string;
  rationCardId: string;
  items: BookingItem[];
  timeSlot: string;
  date: string;
}

export type ViewMode = 'user' | 'admin' | 'supervisor';

export type SupervisorView = 'dashboard' | 'shops' | 'stock' | 'reports' | 'fraud' | 'complaints' | 'announcements' | 'token_details';

export interface Shop {
  id: string;
  name: string;
  location: {
    lat: number;
    lng: number;
    // For map display percentages
    top: string;
    left: string;
  };
  status: 'Open' | 'Low Stock' | 'Closed';
  stock: RationItem[];
  bookings: Booking[];
  manager: string;
}

export interface User {
    id: string;
    name: string;
    rationCardId: string;
    address: string;
    familyMembers: number;
    allocation: BookingItem[];
    nextDistributionDate: string;
    purchaseHistory: Booking[];
    registeredFaces?: { id: number; name: string; isSet: boolean }[];
}

// FIX: Added missing Complaint interface.
export interface Complaint {
  id: string;
  rationCardId: string;
  message: string;
  timestamp: string;
  status: 'Pending' | 'Resolved';
}