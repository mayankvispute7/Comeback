'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
import { ensureAdminUser } from '../../lib/seed-admin';
import { Sparkles } from 'lucide-react';

export default function LoginPage() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // Ensure admin user exists on mount (dev mode helper)
  // This pre-creates the admin user so login is instant
  useEffect(() => {
    const initAdmin = async () => {
      // Always enabled for now (as per requirements)
      // In production, you'd want: if (process.env.NODE_ENV === 'development')
      await ensureAdminUser();
    };
    initAdmin();
  }, []);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Developer Quick Login: Handle admin/password shortcut
      let actualEmail = email.trim();
      let actualPassword = password;

      // Check if admin shortcut
      if (actualEmail.toLowerCase() === 'admin' && actualPassword === 'password') {
        actualEmail = 'admin@example.com';
      }

      // Admin login flow: Try sign in first, then sign up if it fails
      if (actualEmail === 'admin@example.com' && actualPassword === 'password') {
        // Step 1: Try to sign in
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: actualEmail,
          password: actualPassword,
        });

        // Step 2: If sign in fails, try to sign up (with ONLY email and password)
        if (signInError) {
          const { error: signUpError } = await supabase.auth.signUp({
            email: actualEmail,
            password: actualPassword,
          });

          if (signUpError) {
            throw signUpError;
          }

          // After signup, try to sign in again
          const { error: retrySignInError } = await supabase.auth.signInWithPassword({
            email: actualEmail,
            password: actualPassword,
          });

          if (retrySignInError) {
            throw retrySignInError;
          }
        }

        // Success - redirect to dashboard
        router.push('/dashboard');
        return;
      }

      // Regular login flow (not admin shortcut)
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email: actualEmail,
          password: actualPassword,
        });
        if (error) throw error;
        router.push('/dashboard');
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: actualEmail,
          password: actualPassword,
        });
        if (error) throw error;
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-[#020617] fade-in">
      <div className="glass-card w-full max-w-md p-8 md:p-10 rounded-3xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-500/10 mb-4">
            <Sparkles className="text-indigo-400" size={32} />
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter italic text-white mb-2">
            THE COMEBACK
          </h1>
          <p className="text-slate-400 text-sm mb-3">
            {isSignUp ? 'Create your account' : 'Welcome back'}
          </p>
          {/* Dev Mode Indicator */}
          <p className="text-xs text-indigo-400/60 mt-2 font-mono">
            Dev: Use "admin" / "password" for quick login
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleAuth} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-2 tracking-widest">
              Email
            </label>
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500/50 transition-all"
              placeholder="admin or you@example.com"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-2 tracking-widest">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500/50 transition-all"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/30 uppercase tracking-widest text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Processing...' : isSignUp ? 'Sign Up' : 'Sign In'}
          </button>
        </form>

        {/* Toggle Sign Up / Sign In */}
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError(null);
            }}
            className="text-slate-400 hover:text-indigo-400 text-sm transition-colors"
          >
            {isSignUp
              ? 'Already have an account? Sign in'
              : "Don't have an account? Sign up"}
          </button>
        </div>
      </div>
    </main>
  );
}
