/* eslint-disable */
'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Car, Booking } from '@/types';
import BookingModal from '@/components/BookingModal';
import CarImageSlider from '@/components/CarImageSlider';
import { Search, SlidersHorizontal, Star } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CarsPage() {
    const router = useRouter();
    const [cars, setCars] = useState<Car[]>([]);
    const [filtered, setFiltered] = useState<Car[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCar, setSelectedCar] = useState<Car | null>(null);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'available' | 'booked'>('all');
    const [userBookings, setUserBookings] = useState<Booking[]>([]);

    const fetchCars = async () => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/cars`);
            const data = await res.json();
            setCars(data);
            setFiltered(data);
        } catch {
            console.error('Failed to fetch cars');
        } finally {
            setLoading(false);
        }
    };

    const fetchUserBookings = async () => {
        const token = localStorage.getItem('token');
        if (!token) return;
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/bookings/my-bookings`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setUserBookings(data);
            }
        } catch (e) {}
    };

    useEffect(() => { 
        fetchCars(); 
        fetchUserBookings();
    }, []);

    // Search + filter
    useEffect(() => {
        let result = cars;
        if (search) {
            const q = search.toLowerCase();
            result = result.filter(c =>
                c.name.toLowerCase().includes(q) ||
                c.model.toLowerCase().includes(q) ||
                c.plateNumber.toLowerCase().includes(q)
            );
        }
        if (statusFilter !== 'all') result = result.filter(c => c.status === statusFilter);
        setFiltered(result);
    }, [search, statusFilter, cars]);

    const handleBookNow = (car: Car) => {
        const token = localStorage.getItem('token');
        if (!token) {
            toast.error('Please login to book a car');
            router.push('/login');
            return;
        }
        setSelectedCar(car);
    };

    const handleSuccess = () => {
        fetchCars();
        fetchUserBookings();
    };

    if (loading) {
        return (
            <div className="d-flex align-items-center justify-content-center" style={{ minHeight: '60vh' }}>
                <div className="text-center">
                    <div className="spinner-brand mx-auto mb-3" />
                    <p className="text-muted">Loading the fleet...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="container py-5">
            {/* Header */}
            <motion.div className="text-center mb-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <h1 className="section-title">Our Premium <span>Fleet</span></h1>
                <p className="section-subtitle mt-2">Choose from our wide range of top-tier Indian vehicles. Book by the hour.</p>
            </motion.div>

            {/* Filters */}
            <div className="d-flex flex-column flex-md-row gap-3 mb-5 align-items-md-center">
                <div className="position-relative flex-grow-1" style={{ maxWidth: 400 }}>
                    <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF' }} />
                    <input type="text" className="form-control ps-5" placeholder="Search by name, model or plate..."
                        value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
                <div className="d-flex align-items-center gap-2">
                    <SlidersHorizontal size={16} color="#6B7280" />
                    <select className="form-select" style={{ width: 160 }}
                        value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}>
                        <option value="all">All Cars</option>
                        <option value="available">Available</option>
                        <option value="booked">Booked</option>
                    </select>
                </div>
                <span className="text-muted small ms-auto">{filtered.length} car{filtered.length !== 1 ? 's' : ''} found</span>
            </div>

            {/* Cars Grid */}
            {filtered.length === 0 ? (
                <div className="text-center py-5 text-muted">
                    <p className="fs-5">No cars match your search.</p>
                    <p className="small">Try adjusting your filters or check back later.</p>
                </div>
            ) : (
                <div className="row g-4">
                    {filtered.map((car, index) => (
                        <motion.div key={car._id} className="col-md-6 col-lg-4"
                            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.08 }}>
                            <div className="premium-card h-100">
                                {/* Car Image Slider */}
                                <div style={{ width: '100%', height: 210, position: 'relative', backgroundColor: '#F9FAFB' }}>
                                    <CarImageSlider images={car.images || []} alt={car.name} />
                                    {/* Status badge */}
                                    <div style={{ position: 'absolute', top: 12, right: 12 }}>
                                        <span className={car.status === 'available' ? 'badge-available' : 'badge-booked'}>
                                            {car.status === 'available' ? '✓ Available' : '✗ Booked'}
                                        </span>
                                    </div>
                                </div>

                                <div className="p-4 d-flex flex-column h-100">
                                    <div className="d-flex justify-content-between align-items-start mb-2">
                                        <div>
                                            <h5 className="fw-bold mb-0" style={{ color: '#0A0A0A' }}>{car.name}</h5>
                                            <p className="text-muted small mb-0">{car.model} • {car.year}</p>
                                        </div>
                                        <div className="d-flex flex-column align-items-end gap-2">
                                            <div className="d-flex align-items-center gap-1" style={{ color: '#F59E0B' }}>
                                                <Star size={14} fill="#F59E0B" />
                                                <span className="small fw-600">4.8</span>
                                            </div>
                                            {(() => {
                                                const activeBooking = userBookings.find(b => {
                                                    const cId = typeof b.car === 'object' ? b.car._id : b.car;
                                                    return cId === car._id && (b.status === 'pending' || b.status === 'confirmed');
                                                });
                                                if (activeBooking) {
                                                    return (
                                                        <button disabled className={`btn btn-sm ${activeBooking.status === 'pending' ? 'btn-warning text-dark' : 'btn-success'} fw-bold`} style={{ fontSize: '0.75rem', borderRadius: 20 }}>
                                                            {activeBooking.status === 'pending' ? 'Pending' : 'Booked'}
                                                        </button>
                                                    );
                                                }
                                                return (
                                                    <button onClick={() => handleBookNow(car)} className="btn-brand btn-sm" style={{ padding: '4px 12px', fontSize: '0.75rem', border: 'none' }}>
                                                        Request Booking
                                                    </button>
                                                );
                                            })()}
                                        </div>
                                    </div>

                                    <p className="small text-muted mb-3">
                                        🚗 {car.plateNumber}
                                    </p>

                                    <div className="mt-auto pt-3" style={{ borderTop: '1px solid #F3F4F6' }}>
                                        <div>
                                            <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#E91E63' }}>₹{car.ratePerHour}</span>
                                            <span className="text-muted small"> /hr</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            {/* Booking Modal */}
            {selectedCar && (
                <BookingModal
                    car={selectedCar}
                    onClose={() => setSelectedCar(null)}
                    onSuccess={handleSuccess}
                />
            )}
        </div>
    );
}