/* eslint-disable */
'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Booking, Car } from '@/types';
import CarImageSlider from '@/components/CarImageSlider';
import { LayoutDashboard, Car as CarIcon, BookOpen, CheckCircle, XCircle, Upload, Trash2, Plus, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

function StatusBadge({ status }: { status: string }) {
    const map: Record<string, string> = { pending: 'badge-pending', confirmed: 'badge-confirmed', completed: 'badge-completed', cancelled: 'badge-cancelled' };
    return <span className={map[status] || 'badge-pending'}>{status.charAt(0).toUpperCase() + status.slice(1)}</span>;
}

function formatDate(d: string) {
    return new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true });
}

export default function AdminPage() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<'bookings' | 'fleet'>('bookings');
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [cars, setCars] = useState<Car[]>([]);
    const [loadingBookings, setLoadingBookings] = useState(true);
    const [loadingCars, setLoadingCars] = useState(true);
    const [actionId, setActionId] = useState<string | null>(null);

    // Car upload form
    const [showAddForm, setShowAddForm] = useState(false);
    const [carForm, setCarForm] = useState({ name: '', model: '', plateNumber: '', ratePerHour: '', year: '' });
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [previews, setPreviews] = useState<string[]>([]);
    const [uploading, setUploading] = useState(false);
    const fileRef = useRef<HTMLInputElement>(null);

    const getToken = () => localStorage.getItem('token');

    // Auth guard
    useEffect(() => {
        const role = localStorage.getItem('role');
        if (!role || role !== 'admin') { toast.error('Admin access required'); router.push('/'); }
    }, []);

    const fetchBookings = async () => {
        setLoadingBookings(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/bookings`, { headers: { Authorization: `Bearer ${getToken()}` } });
            if (res.status === 403) { router.push('/'); return; }
            setBookings(await res.json());
        } catch { toast.error('Failed to load bookings'); }
        finally { setLoadingBookings(false); }
    };

    const fetchCars = async () => {
        setLoadingCars(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/cars`);
            setCars(await res.json());
        } catch { toast.error('Failed to load cars'); }
        finally { setLoadingCars(false); }
    };

    useEffect(() => { fetchBookings(); fetchCars(); }, []);

    // Booking actions
    const bookingAction = async (booking: Booking, action: 'confirm' | 'cancel' | 'complete') => {
        let bodyData: any = undefined;
        
        if (action === 'confirm') {
            const amountStr = window.prompt(`Enter the Advance Amount received for this booking (Total: ₹${booking.totalPrice}):`);
            if (amountStr === null) return;
            const advance = parseInt(amountStr);
            if (isNaN(advance) || advance < 0 || advance > booking.totalPrice) {
                toast.error('Please enter a valid advance amount up to the total price.');
                return;
            }
            bodyData = { advanceReceived: advance };
        } else if (action === 'complete') {
            const balance = booking.totalPrice - (booking.advanceReceived || 0);
            if (!window.confirm(`Mark this booking as complete and collect the remaining balance of ₹${balance}?`)) return;
        } else if (action === 'cancel') {
            if (!window.confirm('Are you sure you want to cancel this booking?')) return;
        }

        setActionId(booking._id);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/bookings/${booking._id}/${action}`, {
                method: 'PUT', 
                headers: { 
                    'Authorization': `Bearer ${getToken()}`,
                    'Content-Type': 'application/json'
                },
                body: bodyData ? JSON.stringify(bodyData) : undefined
            });
            const data = await res.json();
            if (res.ok) { toast.success(data.message); fetchBookings(); fetchCars(); }
            else toast.error(data.message);
        } catch { toast.error('Action failed'); }
        finally { setActionId(null); }
    };

    // File select + preview
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []).slice(0, 4);
        setSelectedFiles(files);
        setPreviews(files.map(f => URL.createObjectURL(f)));
    };

    // Add car
    const handleAddCar = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!carForm.name || !carForm.model || !carForm.plateNumber || !carForm.ratePerHour || !carForm.year) {
            toast.error('All fields are required'); return;
        }
        setUploading(true);
        try {
            const fd = new FormData();
            Object.entries(carForm).forEach(([k, v]) => fd.append(k, v));
            selectedFiles.forEach(f => fd.append('images', f));
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/cars`, {
                method: 'POST', headers: { Authorization: `Bearer ${getToken()}` }, body: fd
            });
            const data = await res.json();
            if (res.ok) {
                toast.success('Car added successfully!');
                setCarForm({ name: '', model: '', plateNumber: '', ratePerHour: '', year: '' });
                setSelectedFiles([]); setPreviews([]); setShowAddForm(false);
                fetchCars();
            } else toast.error(data.message || 'Failed to add car');
        } catch { toast.error('Upload failed'); }
        finally { setUploading(false); }
    };

    // Delete car
    const handleDeleteCar = async (id: string) => {
        if (!confirm('Delete this car permanently?')) return;
        setActionId(id);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/cars/${id}`, {
                method: 'DELETE', headers: { Authorization: `Bearer ${getToken()}` }
            });
            const data = await res.json();
            if (res.ok) { toast.success('Car deleted'); fetchCars(); }
            else toast.error(data.message);
        } catch { toast.error('Delete failed'); }
        finally { setActionId(null); }
    };

    // Stats
    const stats = {
        total: bookings.length,
        pending: bookings.filter(b => b.status === 'pending').length,
        confirmed: bookings.filter(b => b.status === 'confirmed').length,
        revenue: bookings.filter(b => b.paymentStatus === 'paid').reduce((s, b) => s + b.totalPrice, 0)
    };

    return (
        <div className="container-fluid py-4 px-4">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-3">
                <div>
                    <h1 className="section-title mb-0"><span>Admin</span> Dashboard</h1>
                    <p className="text-muted small mt-1">Manage fleet and monitor bookings</p>
                </div>
                <button onClick={() => { fetchBookings(); fetchCars(); }} className="btn-dark-brand d-flex align-items-center gap-2" style={{ padding: '8px 18px', fontSize: '0.85rem' }}>
                    <RefreshCw size={14} /> Refresh
                </button>
            </motion.div>

            {/* Stats Row */}
            <div className="row g-3 mb-4">
                {[
                    { label: 'Total Bookings', value: stats.total, color: '#6366F1', icon: <BookOpen size={20} /> },
                    { label: 'Pending', value: stats.pending, color: '#F59E0B', icon: <LayoutDashboard size={20} /> },
                    { label: 'Confirmed', value: stats.confirmed, color: '#10B981', icon: <CheckCircle size={20} /> },
                    { label: 'Revenue Collected', value: `₹${stats.revenue}`, color: '#E91E63', icon: <CarIcon size={20} /> },
                ].map((s, i) => (
                    <div key={i} className="col-6 col-lg-3">
                        <motion.div className="premium-card p-3" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                            <div className="d-flex align-items-center gap-3">
                                <div className="d-flex align-items-center justify-content-center rounded-circle" style={{ width: 44, height: 44, background: `${s.color}18`, color: s.color }}>{s.icon}</div>
                                <div><div className="fw-bold fs-5">{s.value}</div><div className="text-muted small">{s.label}</div></div>
                            </div>
                        </motion.div>
                    </div>
                ))}
            </div>

            {/* Tabs */}
            <div className="d-flex gap-2 mb-4 p-1 rounded-pill" style={{ background: '#F3F4F6', width: 'fit-content' }}>
                <button className={`admin-tab ${activeTab === 'bookings' ? 'active' : ''}`} onClick={() => setActiveTab('bookings')}>
                    <BookOpen size={15} className="me-1" /> All Bookings
                </button>
                <button className={`admin-tab ${activeTab === 'fleet' ? 'active' : ''}`} onClick={() => setActiveTab('fleet')}>
                    <CarIcon size={15} className="me-1" /> Fleet Management
                </button>
            </div>

            {/* ── BOOKINGS TAB ── */}
            {activeTab === 'bookings' && (
                <div className="premium-card p-0 overflow-hidden">
                    {loadingBookings ? (
                        <div className="text-center py-5"><div className="spinner-brand mx-auto" /></div>
                    ) : bookings.length === 0 ? (
                        <div className="text-center py-5 text-muted"><p>No bookings yet.</p></div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-hover mb-0" style={{ fontSize: '0.88rem' }}>
                                <thead style={{ background: '#F9FAFB', borderBottom: '2px solid #F3F4F6' }}>
                                    <tr>
                                        <th className="px-4 py-3 fw-600">User</th>
                                        <th className="py-3 fw-600">Car</th>
                                        <th className="py-3 fw-600">Dates</th>
                                        <th className="py-3 fw-600">Hrs / Price</th>
                                        <th className="py-3 fw-600">Status</th>
                                        <th className="py-3 fw-600">Payment</th>
                                        <th className="py-3 fw-600">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {bookings.map(b => {
                                        const user = typeof b.user === 'object' ? b.user : null;
                                        const car = typeof b.car === 'object' ? b.car : null;
                                        return (
                                            <tr key={b._id}>
                                                <td className="px-4 py-3">
                                                    <div className="fw-500">{user?.email || '—'}</div>
                                                    <div className="text-muted" style={{ fontSize: '0.78rem' }}>{user?.mobile}</div>
                                                </td>
                                                <td className="py-3">
                                                    <div className="fw-500">{car?.name || '—'}</div>
                                                    <div className="text-muted" style={{ fontSize: '0.78rem' }}>{car?.plateNumber}</div>
                                                </td>
                                                <td className="py-3" style={{ whiteSpace: 'nowrap' }}>
                                                    <div>{formatDate(b.startDate)}</div>
                                                    <div className="text-muted" style={{ fontSize: '0.78rem' }}>→ {formatDate(b.endDate)}</div>
                                                </td>
                                                <td className="py-3">
                                                    <div className="fw-600">{b.totalHours}h</div>
                                                    <div style={{ color: '#E91E63', fontWeight: 700 }}>₹{b.totalPrice}</div>
                                                </td>
                                                <td className="py-3"><StatusBadge status={b.status} /></td>
                                                <td className="py-3">
                                                    <span className={b.paymentStatus === 'paid' ? 'text-success fw-600 small' : (b.paymentStatus === 'partial' ? 'text-primary fw-600 small' : 'text-warning fw-600 small')}>
                                                        {b.paymentStatus === 'paid' ? '✓ Paid' : (b.paymentStatus === 'partial' ? `₹${b.advanceReceived} Adv.` : '⏳ Pending')}
                                                    </span>
                                                </td>
                                                <td className="py-3">
                                                    <div className="d-flex gap-1 flex-wrap">
                                                        {b.status === 'pending' && (
                                                            <button onClick={() => bookingAction(b, 'confirm')} disabled={actionId === b._id}
                                                                className="btn btn-sm rounded-pill d-flex align-items-center gap-1"
                                                                style={{ background: '#D1FAE5', color: '#065F46', border: 'none', fontSize: '0.75rem', padding: '3px 10px' }}>
                                                                <CheckCircle size={12} /> Confirm
                                                            </button>
                                                        )}
                                                        {b.status === 'confirmed' && (
                                                            <button onClick={() => bookingAction(b, 'complete')} disabled={actionId === b._id}
                                                                className="btn btn-sm rounded-pill d-flex align-items-center gap-1"
                                                                style={{ background: '#DBEAFE', color: '#1E40AF', border: 'none', fontSize: '0.75rem', padding: '3px 10px' }}>
                                                                <CheckCircle size={12} /> Complete
                                                            </button>
                                                        )}
                                                        {(b.status === 'pending' || b.status === 'confirmed') && (
                                                            <button onClick={() => bookingAction(b, 'cancel')} disabled={actionId === b._id}
                                                                className="btn btn-sm rounded-pill d-flex align-items-center gap-1"
                                                                style={{ background: '#FEE2E2', color: '#991B1B', border: 'none', fontSize: '0.75rem', padding: '3px 10px' }}>
                                                                <XCircle size={12} /> Cancel
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* ── FLEET TAB ── */}
            {activeTab === 'fleet' && (
                <div>
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <p className="text-muted small mb-0">{cars.length} car{cars.length !== 1 ? 's' : ''} in fleet</p>
                        <button onClick={() => setShowAddForm(!showAddForm)} className="btn-brand d-flex align-items-center gap-2" style={{ padding: '8px 20px', border: 'none' }}>
                            <Plus size={16} /> {showAddForm ? 'Cancel' : 'Add New Car'}
                        </button>
                    </div>

                    {/* Add Car Form */}
                    {showAddForm && (
                        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="premium-card p-4 mb-4">
                            <h6 className="fw-bold mb-4 d-flex align-items-center gap-2"><Upload size={16} color="#E91E63" /> Upload New Car</h6>
                            <form onSubmit={handleAddCar}>
                                <div className="row g-3 mb-3">
                                    <div className="col-md-6">
                                        <label className="form-label small fw-600">Car Name *</label>
                                        <input className="form-control" placeholder="e.g. Tata Nexon" value={carForm.name} onChange={e => setCarForm({ ...carForm, name: e.target.value })} required />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label small fw-600">Model *</label>
                                        <input className="form-control" placeholder="e.g. XZ+ Petrol" value={carForm.model} onChange={e => setCarForm({ ...carForm, model: e.target.value })} required />
                                    </div>
                                    <div className="col-md-4">
                                        <label className="form-label small fw-600">Plate Number *</label>
                                        <input className="form-control" placeholder="e.g. TN01AB1234" value={carForm.plateNumber} onChange={e => setCarForm({ ...carForm, plateNumber: e.target.value.toUpperCase() })} required />
                                    </div>
                                    <div className="col-md-4">
                                        <label className="form-label small fw-600">Rate per Hour (₹) *</label>
                                        <input type="number" min="1" className="form-control" placeholder="e.g. 500" value={carForm.ratePerHour} onChange={e => setCarForm({ ...carForm, ratePerHour: e.target.value })} required />
                                    </div>
                                    <div className="col-md-4">
                                        <label className="form-label small fw-600">Year *</label>
                                        <input type="number" min="2000" max="2030" className="form-control" placeholder="e.g. 2023" value={carForm.year} onChange={e => setCarForm({ ...carForm, year: e.target.value })} required />
                                    </div>
                                </div>

                                {/* Image Upload */}
                                <div className="mb-4">
                                    <label className="form-label small fw-600">Car Photos (up to 4)</label>
                                    <div className="border-2 border-dashed rounded-3 p-4 text-center"
                                        style={{ borderColor: '#E91E63', borderStyle: 'dashed', cursor: 'pointer', background: '#FFF5F7' }}
                                        onClick={() => fileRef.current?.click()}>
                                        <Upload size={24} color="#E91E63" className="mb-2" />
                                        <p className="text-muted small mb-0">Click to select photos (JPG, PNG, WebP, AVIF) — max 4 images</p>
                                        <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={handleFileChange} />
                                    </div>
                                    {previews.length > 0 && (
                                        <div className="d-flex gap-2 mt-3 flex-wrap">
                                            {previews.map((src, i) => (
                                                <div key={i} style={{ width: 80, height: 80, position: 'relative', borderRadius: 8, overflow: 'hidden' }}>
                                                    <Image src={src} alt={`preview-${i}`} fill style={{ objectFit: 'cover' }} />
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="d-flex gap-3">
                                    <button type="button" onClick={() => setShowAddForm(false)} className="btn btn-outline-secondary rounded-pill px-4">Cancel</button>
                                    <button type="submit" disabled={uploading} className="btn-brand d-flex align-items-center gap-2" style={{ border: 'none', padding: '9px 24px' }}>
                                        {uploading ? <><span className="spinner-border spinner-border-sm" /> Uploading...</> : <><Upload size={15} /> Add Car</>}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    )}

                    {/* Cars Grid */}
                    {loadingCars ? <div className="text-center py-5"><div className="spinner-brand mx-auto" /></div> : (
                        <div className="row g-3">
                            {cars.map((car, i) => (
                                <motion.div key={car._id} className="col-md-6 col-lg-4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                                    <div className="premium-card p-0 overflow-hidden">
                                        <div style={{ width: '100%', height: 160, position: 'relative', background: '#F9FAFB' }}>
                                            <CarImageSlider images={car.images || []} alt={car.name} />
                                            <div style={{ position: 'absolute', top: 10, right: 10, zIndex: 20 }}>
                                                <span className={car.status === 'available' ? 'badge-available' : 'badge-booked'}>{car.status}</span>
                                            </div>
                                        </div>
                                        <div className="p-3">
                                            <div className="d-flex justify-content-between align-items-start">
                                                <div>
                                                    <h6 className="fw-bold mb-0">{car.name}</h6>
                                                    <p className="text-muted small mb-1">{car.model} • {car.year}</p>
                                                    <p className="small mb-0" style={{ color: '#6B7280' }}>🚗 {car.plateNumber}</p>
                                                </div>
                                                <div className="text-end">
                                                    <div style={{ color: '#E91E63', fontWeight: 700 }}>₹{car.ratePerHour}</div>
                                                    <div className="text-muted" style={{ fontSize: '0.75rem' }}>/hr</div>
                                                </div>
                                            </div>
                                            <div className="d-flex gap-2 mt-3 pt-3" style={{ borderTop: '1px solid #F3F4F6' }}>
                                                <button onClick={() => handleDeleteCar(car._id)} disabled={actionId === car._id}
                                                    className="btn btn-sm btn-outline-danger rounded-pill d-flex align-items-center gap-1 flex-1 justify-content-center"
                                                    style={{ fontSize: '0.8rem' }}>
                                                    {actionId === car._id ? <span className="spinner-border spinner-border-sm" /> : <><Trash2 size={13} /> Delete</>}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
