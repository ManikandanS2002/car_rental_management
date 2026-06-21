/* eslint-disable */
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Booking } from '@/types';
import { Car, CalendarDays, Clock, IndianRupee, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit', hour12: true
    });
}

function StatusBadge({ status }: { status: Booking['status'] }) {
    const map: Record<string, string> = {
        pending: 'badge-pending', confirmed: 'badge-confirmed',
        completed: 'badge-completed', cancelled: 'badge-cancelled'
    };
    return <span className={map[status]}>{status.charAt(0).toUpperCase() + status.slice(1)}</span>;
}

export default function MyBookingsPage() {
    const router = useRouter();
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [cancellingId, setCancellingId] = useState<string | null>(null);

    const fetchBookings = async () => {
        const token = localStorage.getItem('token');
        if (!token) { router.push('/login'); return; }

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/bookings/my-bookings`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.status === 401) { router.push('/login'); return; }
            const data = await res.json();
            setBookings(data);
        } catch {
            toast.error('Failed to fetch bookings');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchBookings(); }, []);

    const handleCancel = async (bookingId: string) => {
        if (!confirm('Are you sure you want to cancel this booking?')) return;
        const token = localStorage.getItem('token');
        setCancellingId(bookingId);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/bookings/${bookingId}/cancel`, {
                method: 'PUT',
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            if (res.ok) {
                toast.success('Booking cancelled successfully');
                fetchBookings();
            } else {
                toast.error(data.message || 'Failed to cancel');
            }
        } catch {
            toast.error('Network error');
        } finally {
            setCancellingId(null);
        }
    };

    if (loading) {
        return (
            <div className="d-flex align-items-center justify-content-center" style={{ minHeight: '60vh' }}>
                <div className="text-center">
                    <div className="spinner-brand mx-auto mb-3" />
                    <p className="text-muted">Loading your bookings...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="container py-5">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <h1 className="section-title mb-1">My <span>Bookings</span></h1>
                <p className="section-subtitle mb-5">Track all your rental history and upcoming trips.</p>

                {bookings.length === 0 ? (
                    <div className="text-center py-5">
                        <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-4"
                            style={{ width: 80, height: 80, background: '#FCE4EC' }}>
                            <Car size={36} color="#E91E63" />
                        </div>
                        <h5 className="fw-bold">No bookings yet</h5>
                        <p className="text-muted">You haven&apos;t booked any cars. Start exploring our fleet!</p>
                        <button onClick={() => router.push('/cars')} className="btn-brand mt-2">Browse Cars</button>
                    </div>
                ) : (
                    <div className="d-flex flex-column gap-4">
                        {bookings.map((booking, index) => {
                            const car = typeof booking.car === 'object' ? booking.car : null;
                            return (
                                <motion.div key={booking._id} className="premium-card p-4"
                                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.08 }}>
                                    <div className="row align-items-center g-4">
                                        {/* Car Image */}
                                        {car && (
                                            <div className="col-md-3">
                                                <div style={{ width: '100%', height: 110, position: 'relative', borderRadius: 12, overflow: 'hidden', background: '#F9FAFB' }}>
                                                    {car.images?.[0] ? (
                                                        <Image src={car.images[0]} alt={car.name} fill style={{ objectFit: 'cover' }} />
                                                    ) : (
                                                        <div className="d-flex h-100 align-items-center justify-content-center text-muted">
                                                            <Car size={28} />
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                        {/* Booking Details */}
                                        <div className={car ? 'col-md-6' : 'col-md-9'}>
                                            {car && (
                                                <h6 className="fw-bold mb-1">{car.name} <span className="text-muted fw-normal">({car.year})</span></h6>
                                            )}
                                            <div className="d-flex flex-wrap gap-3 mb-2">
                                                <span className="small text-muted d-flex align-items-center gap-1">
                                                    <CalendarDays size={13} />
                                                    {formatDate(booking.startDate)} → {formatDate(booking.endDate)}
                                                </span>
                                            </div>
                                            <div className="d-flex flex-wrap gap-3">
                                                <span className="small d-flex align-items-center gap-1 fw-500">
                                                    <Clock size={13} color="#E91E63" /> {booking.totalHours} hr{booking.totalHours !== 1 ? 's' : ''}
                                                </span>
                                                <span className="small d-flex align-items-center gap-1 fw-500">
                                                    <IndianRupee size={13} color="#E91E63" /> ₹{booking.totalPrice}
                                                </span>
                                                <span className={`small ${booking.paymentStatus === 'paid' ? 'text-success' : (booking.paymentStatus === 'partial' ? 'text-primary' : 'text-warning')} fw-600`}>
                                                    {booking.paymentStatus === 'paid' ? '✓ Fully Paid' : (booking.paymentStatus === 'partial' ? `₹${booking.advanceReceived} Adv Paid (Bal: ₹${booking.totalPrice - (booking.advanceReceived || 0)})` : '⏳ Payment Pending')}
                                                </span>
                                            </div>
                                            <div className="mt-2 small text-muted">
                                                Booked on {new Date(booking.createdAt).toLocaleDateString('en-IN')}
                                            </div>
                                        </div>

                                        {/* Status + Actions */}
                                        <div className="col-md-3 d-flex flex-column align-items-md-end gap-2">
                                            <StatusBadge status={booking.status} />
                                            {booking.status === 'pending' && (
                                                <button
                                                    onClick={() => handleCancel(booking._id)}
                                                    disabled={cancellingId === booking._id}
                                                    className="btn btn-sm btn-outline-danger rounded-pill d-flex align-items-center gap-1"
                                                    style={{ fontSize: '0.8rem' }}>
                                                    {cancellingId === booking._id
                                                        ? <span className="spinner-border spinner-border-sm" />
                                                        : <><AlertCircle size={12} /> Cancel</>}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </motion.div>
        </div>
    );
}
