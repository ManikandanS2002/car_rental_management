'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Car as CarIcon } from 'lucide-react';

export default function CarImageSlider({ images, alt }: { images: string[], alt: string }) {
    const [index, setIndex] = useState(0);

    useEffect(() => {
        if (!images || images.length <= 1) return;
        const interval = setInterval(() => {
            setIndex((prev) => (prev + 1) % images.length);
        }, 3000);
        return () => clearInterval(interval);
    }, [images]);

    if (!images || images.length === 0) {
        return (
            <div className="d-flex h-100 justify-content-center align-items-center flex-column gap-2" style={{ color: '#9CA3AF', background: '#F9FAFB', width: '100%', height: '100%' }}>
                <CarIcon size={32} />
                <span className="small">No images</span>
            </div>
        );
    }

    return (
        <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: '#F9FAFB' }}>
            <AnimatePresence mode="popLayout">
                <motion.div
                    key={index}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                    style={{ position: 'absolute', inset: 0 }}
                >
                    <Image src={images[index]} alt={`${alt} - ${index + 1}`} fill style={{ objectFit: 'cover' }} />
                </motion.div>
            </AnimatePresence>
            {images.length > 1 && (
                <div style={{ position: 'absolute', bottom: 8, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 4, zIndex: 10 }}>
                    {images.map((_, i) => (
                        <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: i === index ? '#E91E63' : 'rgba(255,255,255,0.6)', transition: 'background 0.3s' }} />
                    ))}
                </div>
            )}
        </div>
    );
}
