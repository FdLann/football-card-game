import React, { useState } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { loginApi, registerApi } from '../api';
import { Shield, Lock, Mail, User, ArrowRight, AlertCircle, Loader2, Zap } from 'lucide-react';

export function AuthForm() {
  const [isLogin, setIsLogin] = useState(true);
  const [emailOrUsername, setEmailOrUsername] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const setAuth = useAuthStore((s) => s.setAuth);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    // If input has no '@', auto format as valid email e.g. kenwayy42 -> kenwayy42@game.com
    const formattedEmail = emailOrUsername.includes('@')
      ? emailOrUsername.trim()
      : `${emailOrUsername.trim()}@game.com`;

    const finalUsername = username.trim() || emailOrUsername.trim().split('@')[0];

    try {
      if (isLogin) {
        const res = await loginApi({ email: formattedEmail, password });
        setAuth(res.user, res.token);
      } else {
        const res = await registerApi({
          email: formattedEmail,
          password,
          username: finalUsername,
        });
        setAuth(res.user, res.token);
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please check credentials or create an account.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickDemoLogin = () => {
    setAuth(
      {
        id: '11111111-1111-1111-1111-111111111111',
        email: 'demo.coach@game.com',
        username: 'DemoCoach',
      },
      'test_mock_jwt_demo'
    );
  };

  return (
    <div className="w-full max-w-md hud-panel rounded-2xl shadow-2xl overflow-hidden border border-slate-800">
      {/* Header Banner */}
      <div className="p-6 bg-slate-900 border-b border-slate-800/80 text-center space-y-2">
        <div className="mx-auto w-10 h-10 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center justify-center text-emerald-400">
          <Shield className="w-5 h-5" />
        </div>
        <h2 className="text-lg font-sports font-bold tracking-wide uppercase text-slate-100">
          Football Card Strategy
        </h2>
        <p className="text-xs font-mono text-slate-400">
          {isLogin ? 'Sign in with Email or Username' : 'Create an account to start your manager career'}
        </p>
      </div>

      {/* Tab Selector */}
      <div className="flex border-b border-slate-800 bg-slate-950 p-1 font-sports font-bold text-xs uppercase">
        <button
          type="button"
          onClick={() => { setIsLogin(true); setError(null); }}
          className={`flex-1 py-2 rounded-lg transition ${
            isLogin ? 'bg-slate-900 text-emerald-400 border border-emerald-500/30' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => { setIsLogin(false); setError(null); }}
          className={`flex-1 py-2 rounded-lg transition ${
            !isLogin ? 'bg-slate-900 text-emerald-400 border border-emerald-500/30' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Create Account
        </button>
      </div>

      {/* Form Content */}
      <form onSubmit={handleSubmit} className="p-6 space-y-4 font-sans">
        {error && (
          <div className="p-3 bg-red-950/60 border border-red-800/60 rounded-xl text-red-300 text-xs font-mono flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {!isLogin && (
          <div className="space-y-1">
            <label className="text-[10px] font-mono text-slate-400 uppercase">
              Manager Username
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. PepG10"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500/60 font-mono"
              />
            </div>
          </div>
        )}

        <div className="space-y-1">
          <label className="text-[10px] font-mono text-slate-400 uppercase">
            Email or Username
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            <input
              type="text"
              required
              value={emailOrUsername}
              onChange={(e) => setEmailOrUsername(e.target.value)}
              placeholder="kenwayy42 OR manager@club.com"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500/60 font-mono"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-mono text-slate-400 uppercase">
            Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500/60 font-mono"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-sports font-bold text-xs rounded-xl transition shadow flex items-center justify-center gap-2 uppercase tracking-wider disabled:opacity-50 mt-2"
        >
          {isSubmitting ? (
            <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
          ) : (
            <>
              <span>{isLogin ? 'Sign In to Dashboard' : 'Register Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>

        <div className="pt-2 border-t border-slate-800/80">
          <button
            type="button"
            onClick={handleQuickDemoLogin}
            className="w-full py-2 bg-slate-950 hover:bg-slate-900 border border-amber-500/30 text-amber-400 font-sports font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 uppercase tracking-wider"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>1-Click Instant Demo Coach</span>
          </button>
        </div>
      </form>
    </div>
  );
}
