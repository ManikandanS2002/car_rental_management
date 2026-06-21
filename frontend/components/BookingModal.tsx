'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { X, Calendar, Clock, IndianRupee, Car } from 'lucide-react';
import toast from 'react-hot-toast';
import { Car as CarType } from '@/types';

interface BookingModalProps {
    car: CarType;
    onClose: () => void;
    onSuccess: () => void;
}

export default function BookingModal({ car, onClose, onSuccess }: BookingModalProps) {
    const [startDate, setStartDate] = useState<Date | null>(null);
    const [endDate, setEndDate] = useState<Date | null>(null);
    const [loading, setLoading] = useState(false);

    // Calculate hours between two dates
    const calculateHours = () => {
        if (!startDate || !endDate) return 0;
        const diff = endDate.getTime() - startDate.getTime();
        return Math.max(1, Math.ceil(diff / (1000 * 60 * 60)));
    };

    const totalHours = calculateHours();
    const totalPrice = totalHours * car.ratePerHour;

    const handleBooking = async () => {
        if (!startDate || !endDate) {
            toast.error('Please select start and end date & time');
            return;
        }
        if (endDate <= startDate) {
            toast.error('End time must be after start time');
            return;
        }

        const token = localStorage.getItem('token');
        if (!token) {
            toast.error('Please login to book a car');
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/bookings`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    carId: car._id,
                    startDate: startDate.toISOString(),
                    endDate: endDate.toISOString(),
                    totalHours,
                    totalPrice
                })
            });
            const data = await res.json();
            if (res.ok) {
                toast.success('🎉 Booking request submitted successfully!');
                onSuccess();
                onClose();
            } else {
                toast.error(data.message || 'Booking failed');
            }
        } catch {
            toast.error('Network error. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {/* Backdrop */}
            <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={onClose}
                style={{
                    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
                    backdropFilter: 'blur(4px)', zIndex: 2000,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20
                }}
            >
                {/* Modal Box */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }} transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                    onClick={e => e.stopPropagation()}
                    style={{
                        background: 'white', borderRadius: 20, padding: '32px',
                        width: '100%', maxWidth: 500,
                        boxShadow: '0 20px 60px rgba(0,0,0,0.25)'
                    }}
                >
                    {/* Header */}
                    <div className="d-flex justify-content-between align-items-start mb-4">
                        <div>
                            <h5 className="fw-bold mb-0" style={{ color: '#0A0A0A' }}>Book This Car</h5>
                            <p className="text-muted small mb-0">{car.name} — {car.model}</p>
                        </div>
                        <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6B7280', padding: 4 }}>
                            <X size={22} />
                        </button>
                    </div>

                    {/* Car Info Strip */}
                    <div className="d-flex align-items-center gap-3 p-3 mb-4 rounded-3"
                        style={{ background: '#FFF5F7', border: '1px solid rgba(233,30,99,0.15)' }}>
                        <div className="d-flex align-items-center justify-content-center rounded-circle"
                            style={{ width: 48, height: 48, background: '#FCE4EC' }}>
                            <Car size={22} color="#E91E63" />
                        </div>
                        <div>
                            <div className="fw-bold" style={{ color: '#0A0A0A' }}>{car.name} {car.year}</div>
                            <div className="small text-muted">{car.plateNumber}</div>
                        </div>
                        <div className="ms-auto text-end">
                            <div className="fw-bold" style={{ color: '#E91E63', fontSize: '1.1rem' }}>₹{car.ratePerHour}</div>
                            <div className="small text-muted">per hour</div>
                        </div>
                    </div>

                    {/* Date Pickers */}
                    <div className="row g-3 mb-3">
                        <div className="col-12">
                            <label className="form-label fw-600 small d-flex align-items-center gap-1">
                                <Calendar size={14} color="#E91E63" /> Start Date & Time
                            </label>
                            <DatePicker
                                selected={startDate}
                                onChange={(date: Date | null) => {
                                    setStartDate(date);
                                    if (endDate && date && endDate <= date) setEndDate(null);
                                }}
                                showTimeSelect
                                timeIntervals={30}
                                dateFormat="dd MMM yyyy, h:mm aa"
                                minDate={new Date()}
                                placeholderText="Select start date & time"
                                className="form-control"
                            />
                        </div>
                        <div className="col-12">
                            <label className="form-label fw-600 small d-flex align-items-center gap-1">
                                <Calendar size={14} color="#E91E63" /> End Date & Time
                            </label>
                            <DatePicker
                                selected={endDate}
                                onChange={(date: Date | null) => setEndDate(date)}
                                showTimeSelect
                                timeIntervals={30}
                                dateFormat="dd MMM yyyy, h:mm aa"
                                minDate={startDate || new Date()}
                                placeholderText="Select end date & time"
                                className="form-control"
                            />
                        </div>
                    </div>

                    {/* Price Summary */}
                    {startDate && endDate && endDate > startDate && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                            className="p-3 rounded-3 mb-4" style={{ background: '#F9FAFB', border: '1px solid #E5E7EB' }}>
                            <div className="d-flex justify-content-between mb-2">
                                <span className="text-muted small d-flex align-items-center gap-1"><Clock size={13} /> Duration</span>
                                <span className="fw-600 small">{totalHours} hour{totalHours !== 1 ? 's' : ''}</span>
                            </div>
                            <div className="d-flex justify-content-between mb-2">
                                <span className="text-muted small">Rate per hour</span>
                                <span className="fw-600 small">₹{car.ratePerHour}</span>
                            </div>
                            <hr className="my-2" />
                            <div className="d-flex justify-content-between">
                                <span className="fw-bold d-flex align-items-center gap-1"><IndianRupee size={14} /> Total Amount</span>
                                <span className="fw-bold" style={{ color: '#E91E63', fontSize: '1.1rem' }}>₹{totalPrice}</span>
                            </div>
                        </motion.div>
                    )}

                    {/* Action Buttons */}
                    <div className="d-flex gap-3">
                        <button onClick={onClose} className="btn btn-outline-secondary flex-1 rounded-pill">
                            Cancel
                        </button>
                        <button
                            onClick={handleBooking}
                            disabled={loading || !startDate || !endDate || (endDate !== null && startDate !== null && endDate <= startDate)}
                            className="btn-brand flex-1 d-flex align-items-center justify-content-center gap-2"
                            style={{ border: 'none' }}>
                            {loading
                                ? <><span className="spinner-border spinner-border-sm" /> Booking...</>
                                : 'Confirm Booking'}
                        </button>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
