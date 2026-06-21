/* eslint-disable */
'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, CheckCircle, Phone, Mail, Lock, ArrowRight, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

// ─── Password Strength Checker ────────────────────────────────────────────────
function getPasswordStrength(password: string): { score: number; label: string; className: string } {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 1) return { score, label: 'Weak', className: 'strength-weak' };
    if (score <= 2) return { score, label: 'Medium', className: 'strength-medium' };
    return { score, label: 'Strong', className: 'strength-strong' };
}

export default function Register() {
    const router = useRouter();

    // Step 1: form data
    const [step, setStep] = useState<1 | 2>(1);
    const [formData, setFormData] = useState({ email: '', mobile: '', password: '', confirmPassword: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(false);

    // Step 2: OTP
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
    const [timer, setTimer] = useState(60);
    const [canResend, setCanResend] = useState(false);
    const [otpError, setOtpError] = useState('');

    // Timer countdown
    useEffect(() => {
        if (step === 2 && timer > 0) {
            const interval = setInterval(() => setTimer(t => t - 1), 1000);
            return () => clearInterval(interval);
        }
        if (timer === 0) setCanResend(true);
    }, [step, timer]);

    const passwordStrength = getPasswordStrength(formData.password);

    // ─── Validate Step 1 ──────────────────────────────────────────────────────
    const validateStep1 = () => {
        const errors: Record<string, string> = {};
        if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
            errors.email = 'Please enter a valid email address';
        if (!formData.mobile || !/^[6-9]\d{9}$/.test(formData.mobile))
            errors.mobile = 'Enter a valid 10-digit Indian mobile number';
        if (!formData.password || formData.password.length < 8)
            errors.password = 'Password must be at least 8 characters';
        else if (!/[A-Z]/.test(formData.password))
            errors.password = 'Password must contain at least one uppercase letter';
        else if (!/[0-9]/.test(formData.password))
            errors.password = 'Password must contain at least one number';
        else if (!/[^A-Za-z0-9]/.test(formData.password))
            errors.password = 'Password must contain at least one special character';
        if (formData.password !== formData.confirmPassword)
            errors.confirmPassword = 'Passwords do not match';
        setFieldErrors(errors);
        return Object.keys(errors).length === 0;
    };

    // ─── Send OTP ─────────────────────────────────────────────────────────────
    const handleSendOTP = async () => {
        if (!validateStep1()) return;
        setLoading(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/send-otp`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ mobile: formData.mobile })
            });
            const data = await res.json();
            if (res.ok) {
                toast.success('OTP sent! Check the backend terminal console.');
                setStep(2);
                setTimer(60);
                setCanResend(false);
                setTimeout(() => otpRefs.current[0]?.focus(), 200);
            } else {
                const msg = data.errors?.[0]?.msg || data.message || 'Failed to send OTP';
                toast.error(msg);
            }
        } catch {
            toast.error('Network error. Is the backend running?');
        } finally {
            setLoading(false);
        }
    };

    // ─── Resend OTP ───────────────────────────────────────────────────────────
    const handleResendOTP = async () => {
        if (!canResend) return;
        setCanResend(false);
        setTimer(60);
        setOtp(['', '', '', '', '', '']);
        setOtpError('');
        await handleSendOTP();
    };

    // ─── OTP Input Handling ───────────────────────────────────────────────────
    const handleOtpChange = (index: number, value: string) => {
        if (!/^\d?$/.test(value)) return;
        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);
        if (value && index < 5) otpRefs.current[index + 1]?.focus();
    };

    const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            otpRefs.current[index - 1]?.focus();
        }
    };

    const handleOtpPaste = (e: React.ClipboardEvent) => {
        e.preventDefault();
        const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
        const newOtp = [...otp];
        pasted.split('').forEach((char, i) => { if (i < 6) newOtp[i] = char; });
        setOtp(newOtp);
        otpRefs.current[Math.min(pasted.length, 5)]?.focus();
    };

    // ─── Verify OTP & Register ────────────────────────────────────────────────
    const handleVerifyAndRegister = async () => {
        const otpString = otp.join('');
        if (otpString.length < 6) { setOtpError('Please enter all 6 digits'); return; }
        setLoading(true);
        setOtpError('');
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/verify-otp`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, otp: otpString })
            });
            const data = await res.json();
            if (res.ok) {
                toast.success('Account created! Please login.');
                router.push('/login');
            } else {
                const msg = data.errors?.[0]?.msg || data.message || 'Verification failed';
                setOtpError(msg);
            }
        } catch {
            setOtpError('Network error. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="d-flex align-items-center justify-content-center py-5"
            style={{ minHeight: '88vh', background: 'linear-gradient(135deg, #FFF5F7 0%, #FCE4EC 100%)' }}>

            <motion.div className="auth-card" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>

                {/* Logo / Header */}
                <div className="text-center mb-4">
                    <h2 className="fw-bold mb-1" style={{ fontSize: '1.6rem', color: '#0A0A0A' }}>
                        Join <span style={{ color: '#E91E63' }}>Gayu Cars</span>
                    </h2>
                    <p className="text-muted small">Create your free account in minutes</p>
                </div>

                {/* Step Indicator */}
                <div className="d-flex align-items-center justify-content-center gap-3 mb-4">
                    <div className="d-flex align-items-center gap-2">
                        <div className="rounded-circle d-flex align-items-center justify-content-center fw-bold"
                            style={{ width: 30, height: 30, fontSize: '0.85rem',
                                background: step >= 1 ? '#E91E63' : '#E5E7EB', color: step >= 1 ? 'white' : '#6B7280' }}>
                            {step > 1 ? <CheckCircle size={16} /> : '1'}
                        </div>
                        <span className="small fw-600" style={{ color: step === 1 ? '#E91E63' : '#6B7280' }}>Details</span>
                    </div>
                    <div style={{ height: 2, width: 40, background: step === 2 ? '#E91E63' : '#E5E7EB', borderRadius: 4 }} />
                    <div className="d-flex align-items-center gap-2">
                        <div className="rounded-circle d-flex align-items-center justify-content-center fw-bold"
                            style={{ width: 30, height: 30, fontSize: '0.85rem',
                                background: step === 2 ? '#E91E63' : '#E5E7EB', color: step === 2 ? 'white' : '#6B7280' }}>
                            2
                        </div>
                        <span className="small" style={{ color: step === 2 ? '#E91E63' : '#6B7280', fontWeight: 500 }}>Verify OTP</span>
                    </div>
                </div>

                <AnimatePresence mode="wait">
                    {/* ── STEP 1: Registration Form ── */}
                    {step === 1 && (
                        <motion.div key="step1" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                            {/* Email */}
                            <div className="mb-3">
                                <label className="form-label fw-600 small">Email Address</label>
                                <div className="position-relative">
                                    <Mail size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF' }} />
                                    <input type="email" className={`form-control ps-5 ${fieldErrors.email ? 'is-invalid' : ''}`}
                                        placeholder="you@example.com"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                                    {fieldErrors.email && <div className="invalid-feedback">{fieldErrors.email}</div>}
                                </div>
                            </div>

                            {/* Mobile */}
                            <div className="mb-3">
                                <label className="form-label fw-600 small">Mobile Number</label>
                                <div className="position-relative">
                                    <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: '0.9rem', color: '#6B7280', fontWeight: 600 }}>+91</span>
                                    <input type="tel" maxLength={10} className={`form-control ${fieldErrors.mobile ? 'is-invalid' : ''}`}
                                        style={{ paddingLeft: '44px' }}
                                        placeholder="9876543210"
                                        value={formData.mobile}
                                        onChange={(e) => setFormData({ ...formData, mobile: e.target.value.replace(/\D/g, '') })} />
                                    {fieldErrors.mobile && <div className="invalid-feedback">{fieldErrors.mobile}</div>}
                                </div>
                                <div className="form-text">OTP will be sent to this number</div>
                            </div>

                            {/* Password */}
                            <div className="mb-2">
                                <label className="form-label fw-600 small">Password</label>
                                <div className="position-relative">
                                    <Lock size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF' }} />
                                    <input type={showPassword ? 'text' : 'password'} className={`form-control ps-5 pe-5 ${fieldErrors.password ? 'is-invalid' : ''}`}
                                        placeholder="Min 8 chars, 1 uppercase, 1 number, 1 special"
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
                                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                                        style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9CA3AF' }}>
                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                    {fieldErrors.password && <div className="invalid-feedback">{fieldErrors.password}</div>}
                                </div>
                                {/* Strength bar */}
                                {formData.password && (
                                    <div className="mt-2">
                                        <div className="d-flex gap-1 mb-1">
                                            {[1, 2, 3, 4].map(i => (
                                                <div key={i} className={`strength-bar flex-1 ${i <= passwordStrength.score ? passwordStrength.className : ''}`}
                                                    style={{ background: i <= passwordStrength.score ? undefined : '#E5E7EB', height: 4, borderRadius: 4, flex: 1 }} />
                                            ))}
                                        </div>
                                        <span className="small" style={{ color: passwordStrength.score <= 1 ? '#EF4444' : passwordStrength.score <= 2 ? '#F59E0B' : '#10B981', fontWeight: 500 }}>
                                            {passwordStrength.label}
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Confirm Password */}
                            <div className="mb-4">
                                <label className="form-label fw-600 small">Confirm Password</label>
                                <div className="position-relative">
                                    <Lock size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF' }} />
                                    <input type={showConfirmPassword ? 'text' : 'password'} className={`form-control ps-5 pe-5 ${fieldErrors.confirmPassword ? 'is-invalid' : ''}`}
                                        placeholder="Re-enter your password"
                                        value={formData.confirmPassword}
                                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })} />
                                    <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9CA3AF' }}>
                                        {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                    {fieldErrors.confirmPassword && <div className="invalid-feedback">{fieldErrors.confirmPassword}</div>}
                                </div>
                            </div>

                            <button onClick={handleSendOTP} disabled={loading} className="btn-brand w-100 d-flex align-items-center justify-content-center gap-2">
                                {loading ? <><span className="spinner-border spinner-border-sm" /> Sending OTP...</> : <><Phone size={16} /> Send OTP to +91{formData.mobile || 'XXXXXXXXXX'} <ArrowRight size={15} /></>}
                            </button>

                            <p className="text-center mt-3 text-muted small">
                                Already have an account? <Link href="/login" style={{ color: '#E91E63', textDecoration: 'none', fontWeight: 600 }}>Login here</Link>
                            </p>
                        </motion.div>
                    )}

                    {/* ── STEP 2: OTP Verification ── */}
                    {step === 2 && (
                        <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                            <div className="text-center mb-4">
                                <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
                                    style={{ width: 64, height: 64, background: '#FCE4EC' }}>
                                    <Phone size={28} color="#E91E63" />
                                </div>
                                <p className="text-muted small mb-1">OTP sent to <strong>+91 {formData.mobile}</strong></p>
                                <p className="text-muted small" style={{ color: '#E91E63', fontWeight: 600 }}>
                                    📋 Check the backend terminal console for your mock OTP
                                </p>
                            </div>

                            {/* 6-Box OTP Input */}
                            <div className="d-flex gap-2 justify-content-center mb-3" onPaste={handleOtpPaste}>
                                {otp.map((digit, i) => (
                                    <input
                                        key={i}
                                        ref={el => { otpRefs.current[i] = el; }}
                                        type="text"
                                        inputMode="numeric"
                                        maxLength={1}
                                        value={digit}
                                        className={`otp-input ${digit ? 'filled' : ''}`}
                                        onChange={(e) => handleOtpChange(i, e.target.value)}
                                        onKeyDown={(e) => handleOtpKeyDown(i, e)}
                                    />
                                ))}
                            </div>

                            {otpError && <div className="alert alert-danger py-2 text-center small">{otpError}</div>}

                            {/* Timer / Resend */}
                            <div className="text-center mb-4">
                                {canResend ? (
                                    <button onClick={handleResendOTP} className="btn p-0 text-decoration-none d-inline-flex align-items-center gap-1"
                                        style={{ color: '#E91E63', fontWeight: 600, fontSize: '0.9rem', border: 'none', background: 'none' }}>
                                        <RefreshCw size={14} /> Resend OTP
                                    </button>
                                ) : (
                                    <span className="small text-muted">Resend OTP in <strong>{timer}s</strong></span>
                                )}
                            </div>

                            <button onClick={handleVerifyAndRegister} disabled={loading || otp.join('').length < 6}
                                className="btn-brand w-100 d-flex align-items-center justify-content-center gap-2">
                                {loading ? <><span className="spinner-border spinner-border-sm" /> Verifying...</> : <><CheckCircle size={16} /> Verify &amp; Create Account</>}
                            </button>

                            <button onClick={() => { setStep(1); setOtp(['','','','','','']); setOtpError(''); }}
                                className="btn w-100 mt-3 text-muted small" style={{ background: 'none', border: 'none' }}>
                                ← Back to edit details
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </div>
    );
}