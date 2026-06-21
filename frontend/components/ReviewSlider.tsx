'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, ChevronLeft, ChevronRight } from 'lucide-react';

const reviews = [
    { name: 'Arjun Mehta', location: 'Chennai', rating: 5, text: 'Booked a Tata Nexon for a weekend trip. The process was seamless and the car was spotless. Will definitely book again!', avatar: 'AM' },
    { name: 'Priya Krishnan', location: 'Bangalore', rating: 5, text: 'The hourly booking model is brilliant. Needed a car for just 4 hours and the pricing was totally transparent. No hidden fees!', avatar: 'PK' },
    { name: 'Rahul Sharma', location: 'Mumbai', rating: 4, text: 'Great fleet of Indian cars. Loved driving the XUV700. The booking interface is smooth and modern.', avatar: 'RS' },
    { name: 'Deepika Nair', location: 'Hyderabad', rating: 5, text: 'Excellent service! Got my car confirmed within minutes. The admin team is very responsive. Highly recommend!', avatar: 'DN' },
    { name: 'Vikram Patel', location: 'Pune', rating: 5, text: 'Finally a car rental that supports Indian brands! Proud to drive a Mahindra. Top-notch experience overall.', avatar: 'VP' },
];

function StarRow({ rating }: { rating: number }) {
    return (
        <div className="d-flex gap-1">
            {[1, 2, 3, 4, 5].map(i => (
                <Star key={i} size={15} fill={i <= rating ? '#F59E0B' : 'none'} color={i <= rating ? '#F59E0B' : '#D1D5DB'} />
            ))}
        </div>
    );
}

export default function ReviewSlider() {
    const [current, setCurrent] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => setCurrent(c => (c + 1) % reviews.length), 4500);
        return () => clearInterval(timer);
    }, []);

    const prev = () => setCurrent(c => (c - 1 + reviews.length) % reviews.length);
    const next = () => setCurrent(c => (c + 1) % reviews.length);

    return (
        <section className="py-5" style={{ background: 'linear-gradient(135deg, #FFF5F7 0%, #FCE4EC 50%, #FFF5F7 100%)' }}>
            <div className="container">
                <div className="text-center mb-5">
                    <h2 className="section-title">What Our <span>Customers</span> Say</h2>
                    <p className="section-subtitle mt-2">Real reviews from real Indian road warriors</p>
                </div>

                <div className="position-relative" style={{ maxWidth: 680, margin: '0 auto' }}>
                    <AnimatePresence mode="wait">
                        <motion.div key={current}
                            initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}
                            transition={{ duration: 0.35 }}
                            className="glass-card p-5 text-center">
                            {/* Avatar */}
                            <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3 fw-bold text-white"
                                style={{ width: 60, height: 60, fontSize: '1.1rem', background: 'linear-gradient(135deg, #E91E63, #C2185B)' }}>
                                {reviews[current].avatar}
                            </div>
                            <StarRow rating={reviews[current].rating} />
                            <p className="my-4" style={{ fontSize: '1.05rem', lineHeight: 1.75, color: '#374151', fontStyle: 'italic' }}>
                                &ldquo;{reviews[current].text}&rdquo;
                            </p>
                            <div>
                                <p className="fw-bold mb-0" style={{ color: '#0A0A0A' }}>{reviews[current].name}</p>
                                <p className="small text-muted mb-0">{reviews[current].location}</p>
                            </div>
                        </motion.div>
                    </AnimatePresence>

                    {/* Controls */}
                    <button onClick={prev}
                        style={{ position: 'absolute', left: -24, top: '50%', transform: 'translateY(-50%)', background: 'white', border: 'none', borderRadius: '50%', width: 44, height: 44, boxShadow: '0 4px 12px rgba(0,0,0,0.12)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <ChevronLeft size={20} color="#E91E63" />
                    </button>
                    <button onClick={next}
                        style={{ position: 'absolute', right: -24, top: '50%', transform: 'translateY(-50%)', background: 'white', border: 'none', borderRadius: '50%', width: 44, height: 44, boxShadow: '0 4px 12px rgba(0,0,0,0.12)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <ChevronRight size={20} color="#E91E63" />
                    </button>
                </div>

                {/* Dots */}
                <div className="d-flex justify-content-center gap-2 mt-4">
                    {reviews.map((_, i) => (
                        <button key={i} onClick={() => setCurrent(i)} style={{
                            width: i === current ? 24 : 8, height: 8, borderRadius: 4, border: 'none', cursor: 'pointer',
                            background: i === current ? '#E91E63' : '#F9A8C9', transition: 'all 0.3s'
                        }} />
                    ))}
                </div>
            </div>
        </section>
    );
}
