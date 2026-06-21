// components/Navbar.tsx
/* eslint-disable */
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Car, LogOut, User, LayoutDashboard, BookOpen, Menu, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Navbar() {
    const router = useRouter();
    const pathname = usePathname();
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [role, setRole] = useState('');
    const [userEmail, setUserEmail] = useState('');
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const storedRole = localStorage.getItem('role') || '';
        const storedEmail = localStorage.getItem('email') || '';
        setIsLoggedIn(!!token);
        setRole(storedRole);
        setUserEmail(storedEmail);
    }, [pathname]); // Re-check on every route change

    const handleSignOut = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        localStorage.removeItem('email');
        setIsLoggedIn(false);
        setRole('');
        toast.success('Signed out successfully!');
        router.push('/');
    };

    const isActive = (href: string) => pathname === href ? 'nav-link-active' : '';

    return (
        <nav style={{
            background: 'linear-gradient(135deg, #0A0A0A 0%, #1a1a2e 100%)',
            borderBottom: '1px solid rgba(233,30,99,0.2)',
            position: 'sticky',
            top: 0,
            zIndex: 1000,
            boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
        }}>
            <div className="container d-flex align-items-center justify-content-between py-3">
                {/* Brand */}
                <Link href="/" className="text-decoration-none d-flex align-items-center gap-2">
                    <div style={{
                        background: 'linear-gradient(135deg, #E91E63, #C2185B)',
                        borderRadius: '10px',
                        padding: '6px 8px',
                        display: 'flex', alignItems: 'center'
                    }}>
                        <Car size={20} color="white" />
                    </div>
                    <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'white', letterSpacing: '-0.5px' }}>
                        Gayu <span style={{ color: '#E91E63' }}>Cars</span>
                    </span>
                </Link>

                {/* Desktop Nav */}
                <div className="d-none d-lg-flex align-items-center gap-4">
                    <Link href="/" className={`text-decoration-none fw-500 ${isActive('/') || 'text-white'} ${isActive('/')}`}
                        style={{ fontSize: '0.95rem', fontWeight: 500, transition: 'color 0.2s' }}>
                        Home
                    </Link>
                    <Link href="/cars" className={`text-decoration-none fw-500 ${isActive('/cars') || 'text-white'} ${isActive('/cars')}`}
                        style={{ fontSize: '0.95rem', fontWeight: 500, transition: 'color 0.2s' }}>
                        Book a Car
                    </Link>

                    {isLoggedIn && role !== 'admin' && (
                        <Link href="/my-bookings" className={`text-decoration-none d-flex align-items-center gap-1 ${isActive('/my-bookings') || 'text-white'} ${isActive('/my-bookings')}`}
                            style={{ fontSize: '0.95rem', fontWeight: 500 }}>
                            <BookOpen size={15} />
                            My Bookings
                        </Link>
                    )}
                    {role === 'admin' && (
                        <Link href="/admin" className={`text-decoration-none d-flex align-items-center gap-1 ${isActive('/admin') || 'text-white'} ${isActive('/admin')}`}
                            style={{ fontSize: '0.95rem', fontWeight: 500 }}>
                            <LayoutDashboard size={15} />
                            Admin
                        </Link>
                    )}

                    {isLoggedIn ? (
                        <div className="d-flex align-items-center gap-3">
                            <div className="d-flex align-items-center gap-2 px-3 py-1 rounded-pill"
                                style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)' }}>
                                <User size={14} color="#E91E63" />
                                <span style={{ fontSize: '0.85rem', color: '#ccc', maxWidth: 130, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {userEmail}
                                </span>
                            </div>
                            <button onClick={handleSignOut} className="btn-brand d-flex align-items-center gap-2"
                                style={{ padding: '8px 20px', fontSize: '0.85rem' }}>
                                <LogOut size={15} /> Sign Out
                            </button>
                        </div>
                    ) : (
                        <div className="d-flex align-items-center gap-3">
                            <Link href="/login" className="text-decoration-none text-white fw-500" style={{ fontSize: '0.95rem', fontWeight: 500 }}>
                                Login
                            </Link>
                            <Link href="/register" className="btn-brand" style={{ padding: '8px 22px', fontSize: '0.9rem' }}>
                                Register
                            </Link>
                        </div>
                    )}
                </div>

                {/* Mobile Hamburger */}
                <button className="d-lg-none btn p-0" onClick={() => setMenuOpen(!menuOpen)} style={{ color: 'white', background: 'none', border: 'none' }}>
                    {menuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
            </div>

            {/* Mobile Menu */}
            {menuOpen && (
                <div className="d-lg-none pb-3 px-3" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                    <div className="d-flex flex-column gap-3 pt-3">
                        <Link href="/" onClick={() => setMenuOpen(false)} className="text-white text-decoration-none fw-500">Home</Link>
                        <Link href="/cars" onClick={() => setMenuOpen(false)} className="text-white text-decoration-none fw-500">Book a Car</Link>
                        {isLoggedIn && role !== 'admin' && <Link href="/my-bookings" onClick={() => setMenuOpen(false)} className="text-white text-decoration-none fw-500">My Bookings</Link>}
                        {role === 'admin' && <Link href="/admin" onClick={() => setMenuOpen(false)} className="text-white text-decoration-none fw-500">Admin Panel</Link>}
                        {isLoggedIn ? (
                            <button onClick={handleSignOut} className="btn-brand text-start" style={{ width: 'fit-content' }}>Sign Out</button>
                        ) : (
                            <div className="d-flex gap-3">
                                <Link href="/login" onClick={() => setMenuOpen(false)} className="text-white text-decoration-none">Login</Link>
                                <Link href="/register" onClick={() => setMenuOpen(false)} className="btn-brand" style={{ padding: '6px 18px' }}>Register</Link>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
}