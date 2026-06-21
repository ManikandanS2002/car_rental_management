'use client';

import Link from 'next/link';
import { Car, Phone, Mail, MapPin, Globe, MessageCircle, Navigation } from 'lucide-react';

export default function Footer() {
    return (
        <footer style={{ background: 'linear-gradient(135deg, #0A0A0A 0%, #1a1a2e 100%)', color: 'white', marginTop: 'auto' }}>
            <div className="container py-5">
                <div className="row g-4">
                    {/* Brand */}
                    <div className="col-md-4">
                        <div className="d-flex align-items-center gap-2 mb-3">
                            <div style={{ background: 'linear-gradient(135deg, #E91E63, #C2185B)', borderRadius: 10, padding: '6px 8px' }}>
                                <Car size={20} color="white" />
                            </div>
                            <span style={{ fontSize: '1.3rem', fontWeight: 800 }}>Gayu <span style={{ color: '#E91E63' }}>Cars</span></span>
                        </div>
                        <p style={{ color: '#9CA3AF', lineHeight: 1.7, fontSize: '0.9rem' }}>
                            Premium Indian car rentals by the hour. Drive India&apos;s finest — Tata, Mahindra, Maruti and more. Transparent pricing, zero surprises.
                        </p>
                        <div className="d-flex gap-3 mt-3">
                            {[{ icon: <Globe size={18} />, href: '#' }, { icon: <MessageCircle size={18} />, href: '#' }, { icon: <Navigation size={18} />, href: '#' }].map((s, i) => (
                                <a key={i} href={s.href} style={{ color: '#9CA3AF', transition: 'color 0.2s' }}
                                    onMouseEnter={e => (e.currentTarget.style.color = '#E91E63')}
                                    onMouseLeave={e => (e.currentTarget.style.color = '#9CA3AF')}>
                                    {s.icon}
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div className="col-md-2 col-6">
                        <h6 className="fw-bold mb-3" style={{ color: '#E91E63' }}>Quick Links</h6>
                        {[['/', 'Home'], ['/cars', 'Browse Fleet'], ['/my-bookings', 'My Bookings'], ['/login', 'Login'], ['/register', 'Register']].map(([href, label]) => (
                            <div key={href} className="mb-2">
                                <Link href={href} style={{ color: '#9CA3AF', textDecoration: 'none', fontSize: '0.88rem', transition: 'color 0.2s' }}
                                    onMouseEnter={e => (e.currentTarget.style.color = 'white')}
                                    onMouseLeave={e => (e.currentTarget.style.color = '#9CA3AF')}>
                                    {label}
                                </Link>
                            </div>
                        ))}
                    </div>

                    {/* Fleet */}
                    <div className="col-md-2 col-6">
                        <h6 className="fw-bold mb-3" style={{ color: '#E91E63' }}>Our Fleet</h6>
                        {['Tata Nexon', 'Mahindra XUV700', 'Maruti Suzuki', 'Hyundai Creta', 'Kia Seltos'].map(car => (
                            <div key={car} className="mb-2">
                                <span style={{ color: '#9CA3AF', fontSize: '0.88rem' }}>{car}</span>
                            </div>
                        ))}
                    </div>

                    {/* Contact */}
                    <div className="col-md-4">
                        <h6 className="fw-bold mb-3" style={{ color: '#E91E63' }}>Contact Us</h6>
                        {[
                            { icon: <MapPin size={15} />, text: '42, Anna Salai, Chennai, Tamil Nadu 600002' },
                            { icon: <Phone size={15} />, text: '+91 98765 43210' },
                            { icon: <Mail size={15} />, text: 'support@gayucars.in' },
                        ].map((item, i) => (
                            <div key={i} className="d-flex gap-2 mb-3 align-items-start">
                                <span style={{ color: '#E91E63', marginTop: 2 }}>{item.icon}</span>
                                <span style={{ color: '#9CA3AF', fontSize: '0.88rem' }}>{item.text}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Bottom Bar */}
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                <div className="container py-3 d-flex flex-column flex-md-row align-items-center justify-content-between gap-2">
                    <p className="mb-0 small" style={{ color: '#6B7280' }}>© {new Date().getFullYear()} Gayu Cars. All rights reserved.</p>
                    <p className="mb-0 small" style={{ color: '#6B7280' }}>Built with ❤️ for India&apos;s roads</p>
                </div>
            </div>
        </footer>
    );
}
