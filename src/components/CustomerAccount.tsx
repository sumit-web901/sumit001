'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Mail, Phone, MessageCircle, LogOut, User, Package, CheckCircle2 } from 'lucide-react';

interface AccountOrder {
  id: string;
  date: string;
  customerName: string;
  mobile: string;
  email: string;
  total: number;
  status: string;
}

interface Props {
  orders: AccountOrder[];
  onTrack: (orderId: string) => void;
  onCheckout: () => void;
}

export default function CustomerAccount({ orders, onTrack, onCheckout }: Props) {
  const supabase = useMemo(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    return url && key ? createClient(url, key) : null;
  }, []);

  const [method, setMethod] = useState<'email' | 'phone' | 'whatsapp'>('email');
  const [user, setUser] = useState<{ name: string; email?: string; phone?: string; provider: string } | null>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignup, setIsSignup] = useState(false);

  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [waMeta, setWaMeta] = useState<{ hash: string; expiresAt: number } | null>(null);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => {
      const u = data?.user;
      if (u) {
        setUser({
          name: (u.user_metadata?.full_name as string) || u.email?.split('@')[0] || 'Customer',
          email: u.email,
          phone: u.phone,
          provider: u.app_metadata?.provider === 'google' ? 'Google' : 'Email',
        });
      }
    });
  }, [supabase]);

  async function handleGoogleLogin() {
    setError('');
    if (!supabase) return setError('Supabase public keys are not configured in Vercel.');
    setLoading(true);
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });
    if (err) {
      setError(err.message);
      setLoading(false);
    }
  }
  async function handleEmailAuth(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setMessage('');
    if (!supabase) return setError('Supabase public keys are not configured in Vercel.');
    setLoading(true);
    try {
      const res = isSignup
        ? await supabase.auth.signUp({ email, password })
        : await supabase.auth.signInWithPassword({ email, password });
      if (res.error) throw res.error;
      setUser({ name: email.split('@')[0], email, provider: 'Email' });
      setMessage(isSignup ? 'Account created! Check your inbox if email confirmation is enabled.' : 'Signed in!');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Email login failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotPassword() {
    setError('');
    setMessage('');
    if (!supabase || !email) return setError('Enter your email address first.');
    const { error: err } = await supabase.auth.resetPasswordForEmail(email);
    if (err) setError(err.message);
    else setMessage('Password reset link sent to your email!');
  }
  async function handlePhoneSendOtp(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setMessage('');
    if (!supabase) return setError('Supabase public keys are not configured in Vercel.');
    setLoading(true);
    try {
      const { error: err } = await supabase.auth.signInWithOtp({ phone: `+91${phone}` });
      if (err) throw err;
      setOtpSent(true);
      setMessage(`SMS OTP sent to +91 ${phone}.`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not send SMS OTP. Enable Phone provider in Supabase.');
    } finally {
      setLoading(false);
    }
  }

  async function handlePhoneVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!supabase) return;
    setLoading(true);
    try {
      const { error: err } = await supabase.auth.verifyOtp({ phone: `+91${phone}`, token: otp, type: 'sms' });
      if (err) throw err;
      setUser({ name: `Customer (${phone.slice(-4)})`, phone: `+91${phone}`, provider: 'Phone SMS' });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Invalid SMS OTP.');
    } finally {
      setLoading(false);
    }
  }

  async function handleWhatsappSend(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/whatsapp-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'send', phone }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not send WhatsApp OTP.');
      setWaMeta({ hash: data.hash, expiresAt: data.expiresAt });
      setOtpSent(true);
      setMessage(data.notice || `WhatsApp OTP sent to +91 ${phone}.`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'WhatsApp OTP failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleWhatsappVerify(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!waMeta) return;
    setLoading(true);
    try {
      const res = await fetch('/api/auth/whatsapp-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'verify', phone, otp, hash: waMeta.hash, expiresAt: waMeta.expiresAt }),
      });
      const data = await res.json();
      if (!res.ok || !data.verified) throw new Error(data.error || 'Invalid OTP.');
      setUser({ name: `WhatsApp User (${phone.slice(-4)})`, phone: data.phone, provider: 'WhatsApp' });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setLoading(false);
    }
  }

  if (user) {
    const cleanPhone = (user.phone || '').replace(/\D/g, '').slice(-10);
    const myOrders = orders.filter(
      o => (user.email && o.email.toLowerCase() === user.email.toLowerCase()) || (cleanPhone && o.mobile === cleanPhone)
    );

    return (
      <div className="max-w-4xl mx-auto px-4 py-10 space-y-6">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-forest-100 text-forest-800 flex items-center justify-center"><User className="w-6 h-6" /></div>
            <div>
              <h1 className="font-display text-2xl font-bold text-stone-900">Welcome, {user.name}</h1>
              <p className="text-xs text-stone-500">Signed in via {user.provider} · {user.email || user.phone}</p>
            </div>
          </div>
          <button type="button" onClick={() => { supabase?.auth.signOut(); setUser(null); setOtpSent(false); setOtp(''); }} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-stone-300 text-xs font-semibold hover:bg-stone-50">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 space-y-4">
          <h2 className="font-display text-xl font-bold text-stone-900 flex items-center gap-2"><Package className="w-5 h-5 text-forest-700" /> My Orders ({myOrders.length})</h2>
          {myOrders.length === 0 ? (
            <p className="text-sm text-stone-500">No orders linked to this email or mobile number yet.</p>
          ) : (
            <div className="space-y-3">
              {myOrders.map(o => (
                <div key={o.id} className="p-4 rounded-2xl bg-cream border border-stone-200 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-forest-800">{o.id} · ₹{o.total.toLocaleString('en-IN')}</div>
                    <div className="text-xs text-stone-500">{o.date} · {o.status}</div>
                  </div>
                  <button type="button" onClick={() => onTrack(o.id)} className="px-4 py-2 rounded-xl bg-forest-700 text-white text-xs font-semibold">Track Order</button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white rounded-3xl p-7 border border-stone-200 shadow-sm space-y-5">
        <div className="text-center">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-stone-900">Customer Login</h1>
          <p className="text-xs text-stone-500 mt-1">Sign in with WhatsApp, Phone SMS, or Email</p>
        </div>
<button
          type="button"
          disabled={loading}
          onClick={handleGoogleLogin}
          className="w-full py-3 px-4 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 font-semibold text-sm flex items-center justify-center gap-2.5 shadow-xs transition"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.7-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z" />
            <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.2 0-5.8-2.1-6.8-5H1.2v3.1C3.2 21.3 7.3 24 12 24z" />
            <path fill="#FBBC05" d="M5.2 14.3c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3V6.6H1.2C.4 8.2 0 10 0 12s.4 3.8 1.2 5.4l4-3.1z" />
            <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C17.9 1.2 15.2 0 12 0 7.3 0 3.2 2.7 1.2 6.6l4 3.1c1-2.9 3.6-4.9 6.8-4.9z" />
          </svg>
          Continue with Google
        </button>
        <div className="text-center text-[11px] uppercase tracking-wider text-stone-400">or sign in with</div>
        
        <div className="grid grid-cols-3 gap-1.5 bg-cream p-1.5 rounded-2xl border border-stone-200">
          {([['whatsapp', 'WhatsApp', MessageCircle], ['phone', 'Phone', Phone], ['email', 'Email', Mail]] as const).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => { setMethod(id); setOtpSent(false); setOtp(''); setError(''); setMessage(''); }}
              className={`py-2 px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition ${method === id ? 'bg-forest-700 text-white shadow-xs' : 'text-stone-600 hover:text-forest-800'}`}
            >
              <Icon className="w-3.5 h-3.5" /> {label}
            </button>
          ))}
        </div>

        {error && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">{error}</div>}
        {message && <div className="p-3 rounded-xl bg-forest-50 border border-forest-200 text-forest-800 text-xs font-medium flex items-start gap-2"><CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /><span>{message}</span></div>}

        {method === 'whatsapp' && (
          <form onSubmit={otpSent ? handleWhatsappVerify : handleWhatsappSend} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">WhatsApp Mobile Number (+91)</label>
              <input required pattern="[6-9][0-9]{9}" maxLength={10} disabled={otpSent} value={phone} onChange={e => setPhone(e.target.value)} placeholder="98XXXXXXXX" className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm" />
            </div>
            {otpSent && (
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">6-Digit WhatsApp OTP</label>
                <input required maxLength={6} value={otp} onChange={e => setOtp(e.target.value)} placeholder="Enter 6-digit OTP" className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm tracking-widest font-bold text-center" />
              </div>
            )}
            <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-forest-700 hover:bg-forest-800 disabled:opacity-50 text-white font-bold text-sm">
              {loading ? 'Please wait...' : otpSent ? 'Verify WhatsApp OTP' : 'Send OTP on WhatsApp'}
            </button>
          </form>
        )}

<button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-forest-700 hover:bg-forest-800 disabled:opacity-50 text-white font-bold text-sm">
              {loading ? 'Please wait...' : isSignup ? 'Create Account with Email' : 'Sign In with Email'}
            </button>
        
        {method === 'phone' && (
          <form onSubmit={otpSent ? handlePhoneVerifyOtp : handlePhoneSendOtp} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Mobile Number (+91)</label>
              <input required pattern="[6-9][0-9]{9}" maxLength={10} disabled={otpSent} value={phone} onChange={e => setPhone(e.target.value)} placeholder="98XXXXXXXX" className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm" />
            </div>
            {otpSent && (
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">6-Digit SMS OTP</label>
                <input required maxLength={6} value={otp} onChange={e => setOtp(e.target.value)} placeholder="Enter 6-digit OTP" className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm tracking-widest font-bold text-center" />
              </div>
            )}
            <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-forest-700 hover:bg-forest-800 disabled:opacity-50 text-white font-bold text-sm">
              {loading ? 'Please wait...' : otpSent ? 'Verify SMS OTP' : 'Send SMS OTP'}
            </button>
          </form>
        )}

        {method === 'email' && (
          <form onSubmit={handleEmailAuth} className="space-y-3.5">
            <input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm" />
            <input required type="password" minLength={6} value={password} onChange={e => setPassword(e.target.value)} placeholder="Password (min 6 characters)" className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm" />
            <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-forest-700 hover:bg-forest-800 disabled:opacity-50 text-white font-bold text-sm">
              {loading ? 'Please wait...' : isSignup ? 'Create Account with Email' : 'Sign In with Email'}
            </button>
            <button type="button" onClick={() => setIsSignup(!isSignup)} className="w-full text-xs font-semibold text-forest-700 underline">
              {isSignup ? 'Already have an account? Sign In' : 'New customer? Create Account'}
            </button>
            
        {!isSignup && (
              <button type="button" onClick={handleForgotPassword} className="w-full text-xs text-stone-500 hover:text-forest-700">
                Forgot password? Send reset link
              </button>
            )}
          </form>
        )}

        <div className="pt-4 border-t border-stone-200 text-center">
          <button type="button" onClick={onCheckout} className="text-xs font-semibold text-stone-600 hover:text-forest-700">
            Or continue as Guest Checkout →
          </button>
        </div>
      </div>
    </div>
  );
}
