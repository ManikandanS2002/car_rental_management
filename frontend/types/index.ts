// types/index.ts

export interface Car {
    _id: string;
    name: string;
    model: string;
    plateNumber: string;
    ratePerHour: number;
    year: number;
    images: string[];
    status: 'available' | 'booked';
    createdAt: string;
}

export interface User {
    _id: string;
    email: string;
    mobile: string;
    role: 'user' | 'admin';
}

export interface Booking {
    _id: string;
    user: { _id: string; email: string; mobile: string } | string;
    car: Car | string;
    startDate: string;
    endDate: string;
    totalHours: number;
    totalPrice: number;
    status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
    paymentStatus: 'pending' | 'partial' | 'paid';
    advanceReceived?: number;
    createdAt: string;
}