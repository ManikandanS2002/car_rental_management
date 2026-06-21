'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, LogIn } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Login() {
    const router = useRouter();
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const validate = () => {
        const errors: Record<string, string> = {};
        if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
            errors.email = 'Please enter a valid email address';
        if (!formData.password)
            errors.password = 'Password is required';
        setFieldErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;

        setLoading(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            const data = await res.json();

            if (res.ok) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('role', data.role);
                localStorage.setItem('email', data.email);
                toast.success(`Welcome back! ${data.email}`);
                // Role-based redirect
                if (data.role === 'admin') {
                    router.push('/admin');
                } else {
                    router.push('/cars');
                }
            } else {
                const msg = data.errors?.[0]?.msg || data.message || 'Login failed';
                toast.error(msg);
            }
        } catch {
            toast.error('Network error. Is the backend running?');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="d-flex align-items-center justify-content-center py-5"
            style={{ minHeight: '88vh', background: 'linear-gradient(135deg, #FFF5F7 0%, #FCE4EC 100%)' }}>

            <motion.div className="auth-card" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>

                <div className="text-center mb-4">
                    <h2 className="fw-bold mb-1" style={{ fontSize: '1.6rem', color: '#0A0A0A' }}>
                        Welcome Back
                    </h2>
                    <p className="text-muted small">Sign in to your Gayu Cars account</p>
                </div>

                <form onSubmit={handleSubmit} noValidate>
                    {/* Email */}
                    <div className="mb-3">
                        <label className="form-label fw-600 small">Email Address</label>
                        <div className="position-relative">
                            <Mail size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF' }} />
                            <input
                                type="email"
                                className={`form-control ps-5 ${fieldErrors.email ? 'is-invalid' : ''}`}
                                placeholder="you@example.com"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />
                            {fieldErrors.email && <div className="invalid-feedback">{fieldErrors.email}</div>}
                        </div>
                    </div>

                    {/* Password */}
                    <div className="mb-4">
                        <label className="form-label fw-600 small">Password</label>
                        <div className="position-relative">
                            <Lock size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF' }} />
                            <input
                                type={showPassword ? 'text' : 'password'}
                                className={`form-control ps-5 pe-5 ${fieldErrors.password ? 'is-invalid' : ''}`}
                                placeholder="Enter your password"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            />
                            <button type="button" onClick={() => setShowPassword(!showPassword)}
                                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9CA3AF' }}>
                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                            {fieldErrors.password && <div className="invalid-feedback">{fieldErrors.password}</div>}
                        </div>
                    </div>

                    <button type="submit" disabled={loading}
                        className="btn-brand w-100 d-flex align-items-center justify-content-center gap-2">
                        {loading
                            ? <><span className="spinner-border spinner-border-sm" /> Signing in...</>
                            : <><LogIn size={16} /> Sign In Securely</>}
                    </button>
                </form>

                <p className="text-center mt-4 text-muted small">
                    New to Gayu Cars?{' '}
                    <Link href="/register" style={{ color: '#E91E63', textDecoration: 'none', fontWeight: 600 }}>
                        Create an account
                    </Link>
                </p>
            </motion.div>
        </div>
    );
}