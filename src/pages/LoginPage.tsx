import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, Lock, ArrowRight, AlertCircle } from 'lucide-react';
import { FormInput } from '../components/common/FormInput';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { authService } from '../services/api';
import { useThemeLanguage } from '../context/ThemeLanguageContext';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTarget = searchParams.get('redirect');
  const { t } = useThemeLanguage();

  const storedUser = authService.getStoredUser();

  React.useEffect(() => {
    if (storedUser) {
      if (storedUser.role === 'worker') navigate('/worker/dashboard', { replace: true });
      else if (storedUser.role === 'admin') navigate('/admin', { replace: true });
      else navigate(redirectTarget || '/customer/dashboard', { replace: true });
    }
  }, [storedUser, navigate, redirectTarget]);

  if (storedUser) {
    const dashboardUrl = storedUser.role === 'worker' ? '/worker/dashboard' : storedUser.role === 'admin' ? '/admin' : '/customer/dashboard';
    return (
      <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <Card className="max-w-md w-full p-6 text-center space-y-4 shadow-xl border-amber-200 dark:border-amber-800 dark:bg-slate-900">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-500 mx-auto flex items-center justify-center border border-amber-500/20 shadow-xs">
            <Lock className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Already Signed In</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            You are logged in as {storedUser.firstName ? `${storedUser.firstName} ${storedUser.lastName || ''}`.trim() : storedUser.email} ({storedUser.role}).
          </p>
          <div className="space-y-2 pt-2">
            <Button variant="accent" size="md" className="w-full justify-center font-bold" icon={<ArrowRight className="w-3 h-3" />} onClick={() => navigate(dashboardUrl)}>
              Continue to Dashboard
            </Button>
            <button type="button" onClick={() => { authService.logout(); window.location.reload(); }} className="w-full py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs font-bold transition-all cursor-pointer">
              Sign Out to Switch Accounts
            </button>
          </div>
        </Card>
      </div>
    );
  }

  const [email, setEmail] = useState(() => localStorage.getItem('tegagn_remembered_email') || '');
  const [password, setPassword] = useState('');
  const [roleHint, setRoleHint] = useState<'customer' | 'worker'>('customer');
  const [rememberMe, setRememberMe] = useState(true);

  const [errors, setErrors] = useState<{ email?: string; password?: string; general?: string }>({});
  const [infoBanner, setInfoBanner] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const validateLogin = () => {
    const errs: { email?: string; password?: string; general?: string } = {};
    if (!email.trim()) {
      errs.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!password) {
      errs.password = 'Password is required.';
    } else if (password.length < 6) {
      errs.password = 'Password must be at least 6 characters.';
    }
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateLogin();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await authService.login(email.trim(), password, roleHint);
      setIsSubmitting(false);
      if (res.user.role === 'worker') {
        navigate('/worker/dashboard');
      } else if (res.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate(redirectTarget || '/customer/dashboard');
      }
    } catch (err: any) {
      setIsSubmitting(false);
      setErrors({ general: err.message || 'Authentication failed.' });
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-5">

        {/* Header — compact */}
        <div className="text-center">
          <div className="w-10 h-10 rounded-2xl bg-navy-900 text-accent-500 flex items-center justify-center mx-auto shadow-sm">
            <Mail className="w-5 h-5" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Sign In</h2>
          <p className="text-xs text-slate-500 mt-1">Welcome back to Tegagn</p>
        </div>

        {/* Role selector — simple chips */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <button
            onClick={() => setRoleHint('customer')}
            className={`flex-1 py-2 rounded-xl border transition-all text-xs font-semibold capitalize ${roleHint === 'customer' ? 'bg-navy-900 border-navy-900 text-white font-bold' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
          >
            Customer
          </button>
          <button
            onClick={() => setRoleHint('worker')}
            className={`flex-1 py-2 rounded-xl border transition-all text-xs font-semibold capitalize ${roleHint === 'worker' ? 'bg-navy-900 border-navy-900 text-white font-bold' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
          >
            Trade Pro
          </button>
        </div>

        {/* Login Card — compact */}
        <Card className="p-6 shadow-xl border-slate-200 dark:border-slate-800 dark:bg-slate-900">
          {errors.general && (
            <div className="mb-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 p-2.5 text-xs text-rose-800 dark:text-rose-300 flex items-start gap-2">
              <AlertCircle className="w-3 h-3 text-rose-600 shrink-0 mt-0.5" />
              <span>{errors.general}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3" noValidate>
            <FormInput
              label="Email Address"
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors(prev => ({ ...prev, email: undefined }));
              }}
              leftIcon={<Mail className="w-3 h-3" />}
              error={errors.email}
            />

            <FormInput
              label="Password"
              type="password"
              required
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors(prev => ({ ...prev, password: undefined }));
              }}
              leftIcon={<Lock className="w-3 h-3" />}
              error={errors.password}
            />

            <div className="flex items-center justify-between text-xs pt-0.5">
              <label className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded text-accent-600 focus:ring-accent-500 border-slate-300 cursor-pointer"
                />
                <span>Remember me</span>
              </label>
              <button
                type="button"
                onClick={() => setInfoBanner("Reset link will be sent to your email.")}
                className="font-semibold text-accent-600 dark:text-amber-400 hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>

            {infoBanner && (
              <div className="p-2.5 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-300 text-xs rounded-xl flex items-center justify-between">
                <span>{infoBanner}</span>
                <button type="button" onClick={() => setInfoBanner(null)} className="font-bold ml-1 text-blue-600 hover:text-blue-800">✕</button>
              </div>
            )}

            <Button
              type="submit"
              variant="accent"
              size="md"
              isLoading={isSubmitting}
              className="w-full justify-center font-bold shadow-md shadow-accent-500/20 mt-1"
              icon={<ArrowRight className="w-3 h-3" />}
              iconPosition="right"
            >
              {isSubmitting ? 'Signing in…' : 'Sign In'}
            </Button>
          </form>
        </Card>

        {/* Footer links */}
        <div className="text-center text-xs text-slate-600 dark:text-slate-400 space-y-1">
          <p>Don't have an account?</p>
          <div className="flex items-center justify-center gap-2 font-bold text-accent-600 dark:text-amber-400">
            <Link to="/register/customer" className="hover:underline">Customer</Link>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <Link to="/register/worker" className="hover:underline">Trade Pro</Link>
          </div>
        </div>

      </div>
    </div>
  );
};
