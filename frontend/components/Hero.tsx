// components/Hero.tsx
"use client";

import { motion } from 'framer-motion';
import Link from 'next/link';
import Hero3DCar from './Hero3DCar';

export default function Hero() {
    return (
        <section style={{
            background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)',
            minHeight: '85vh',
            position: 'relative',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center'
        }}>
            {/* Colorful abstract background elements */}
            <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '40vw', height: '40vw', background: 'radial-gradient(circle, rgba(233,30,99,0.3) 0%, rgba(0,0,0,0) 70%)', filter: 'blur(60px)', zIndex: 0 }} />
            <div style={{ position: 'absolute', bottom: '-10%', right: '-10%', width: '40vw', height: '40vw', background: 'radial-gradient(circle, rgba(0,240,255,0.2) 0%, rgba(0,0,0,0) 70%)', filter: 'blur(60px)', zIndex: 0 }} />

            <div className="container" style={{ position: 'relative', zIndex: 10 }}>
                <div className="row align-items-center">
                    {/* Left Text Content */}
                    <div className="col-lg-4 text-center text-lg-start mb-5 mb-lg-0">
                        <motion.div
                            initial={{ opacity: 0, x: -50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                        >
                            <h1 className="display-3 fw-bolder text-white mb-3" style={{ lineHeight: 1.1 }}>
                                Drive the <span style={{ 
                                    background: 'linear-gradient(to right, #E91E63, #00F0FF)', 
                                    WebkitBackgroundClip: 'text', 
                                    WebkitTextFillColor: 'transparent' 
                                }}>Future</span> Today
                            </h1>
                            <p className="lead text-light mb-4 fw-medium" style={{ opacity: 0.85, maxWidth: '500px', margin: '0 auto' }}>
                                Premium rentals featuring India&apos;s finest road legends. Immerse yourself in the ultimate driving experience. Book by the hour and drive with pride.
                            </p>
                            <div className="d-flex flex-wrap gap-3 justify-content-center justify-content-lg-start">
                                <Link href="/cars" className="btn-brand btn-lg px-5 py-3 rounded-pill shadow-lg transition" style={{ textDecoration: 'none', fontWeight: 700, fontSize: '1.25rem' }}>
                                    Explore Our Fleet
                                </Link>
                                <Link href="/login" className="btn btn-outline-light btn-lg px-4 py-3 rounded-pill transition" style={{ fontWeight: 600, fontSize: '1.15rem' }}>
                                    Sign In
                                </Link>
                            </div>
                        </motion.div>
                    </div>

                    {/* Right 3D Canvas */}
                    <div className="col-lg-8" style={{ height: '650px' }}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
                            style={{ width: '100%', height: '100%' }}
                        >
                            <Hero3DCar />
                        </motion.div>
                    </div>
                </div>
            </div>
        </section>
    );
}