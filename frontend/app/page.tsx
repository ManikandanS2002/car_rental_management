// app/page.tsx
import Hero from '@/components/Hero';
import ReviewSlider from '@/components/ReviewSlider';
import { Car, Clock, Shield, Star } from 'lucide-react';

const features = [
    { icon: <Car size={28} color="#E91E63" />, title: 'Premium Indian Fleet', desc: 'Tata, Mahindra, Maruti and more — drive the best of Bharat at affordable rates.' },
    { icon: <Clock size={28} color="#E91E63" />, title: 'Hourly Rentals', desc: 'Pay only for the time you need. No daily minimums, no wastage.' },
    { icon: <Shield size={28} color="#E91E63" />, title: 'Secure & Verified', desc: 'JWT-secured accounts, OTP-verified registration. Your safety is our priority.' },
    { icon: <Star size={28} color="#E91E63" />, title: 'Transparent Pricing', desc: 'See the rate per hour upfront. Confirm total before you book. Zero surprises.' },
];

export default function Home() {
    return (
        <div>
            <Hero />

            {/* Why Choose Us */}
            <section className="py-5" style={{ background: 'white' }}>
                <div className="container">
                    <div className="text-center mb-5">
                        <h2 className="section-title">Why <span>Gayu Cars?</span></h2>
                        <p className="section-subtitle mt-2">Everything you need for a perfect ride, built around you.</p>
                    </div>
                    <div className="row g-4">
                        {features.map((f, i) => (
                            <div key={i} className="col-md-6 col-lg-3">
                                <div className="premium-card p-4 h-100 text-center">
                                    <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
                                        style={{ width: 64, height: 64, background: '#FFF5F7' }}>
                                        {f.icon}
                                    </div>
                                    <h6 className="fw-bold mb-2">{f.title}</h6>
                                    <p className="text-muted small mb-0" style={{ lineHeight: 1.65 }}>{f.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Review Slider */}
            <ReviewSlider />

            {/* CTA Banner */}
            <section className="py-5" style={{ background: 'linear-gradient(135deg, #0A0A0A, #1a1a2e)' }}>
                <div className="container text-center py-3">
                    <h2 className="fw-bold text-white mb-3">Ready to Hit the Road?</h2>
                    <p className="mb-4" style={{ color: '#9CA3AF' }}>Browse our fleet and book your perfect car in under 2 minutes.</p>
                    <a href="/cars" className="btn-brand" style={{ padding: '12px 36px', fontSize: '1rem', textDecoration: 'none' }}>
                        Explore the Fleet →
                    </a>
                </div>
            </section>
        </div>
    );
}