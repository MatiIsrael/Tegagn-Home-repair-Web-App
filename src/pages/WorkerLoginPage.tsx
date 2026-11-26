import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, Mail, Lock, ArrowRight, AlertCircle } from 'lucide-react';
import { FormInput } from '../components/common/FormInput';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { authService } from '../services/api';

export const WorkerLoginPage: React.FC = () => {
  const navigate = useNavigate();

  const storedUser = authService.getStoredUser();

  React.useEffect(() => {
    if (storedUser) {
      if (storedUser.role === 'worker') navigate('/worker/dashboard', { replace: true });
      else if (storedUser.role === 'admin') navigate('/admin', { replace: true });
      else navigate('/customer/dashboard', { replace: true });
    }
  }, [storedUser, navigate]);

  if (storedUser) {
    const dashboardUrl = storedUser.role === 'worker' ? '/worker/dashboard' : storedUser.role === 'admin' ? '/admin' : '/customer/dashboard';
    return (
      <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <Card className="max-w-md w-full p-6 text-center space-y-4 shadow-xl border-amber-200 dark:border-amber-800 dark:bg-slate-900">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-500 mx-auto flex items-center justify-center border border-amber-500/20 shadow-xs">
            <Briefcase className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Already Signed In</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            You are logged in as {storedUser.firstName ? `${storedUser.firstName} ${storedUser.lastName || ''}`.trim() : storedUser.email}.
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
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email.trim()) {
      setErrorMessage('Worker email address is required.');
      return;
    }
    if (!password) {
      setErrorMessage('Password is required.');
      return;
    }

    setIsSubmitting(true);
    try {
      await authService.login(email.trim(), password, 'worker');
      navigate('/worker/dashboard');
    } catch (err: any) {
      setErrorMessage(err.message || 'Authentication failed. Please verify your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-5">

        {/* Header — compact */}
        <div className="text-center">
          <div className="w-10 h-10 rounded-2xl bg-navy-900 text-accent-500 flex items-center justify-center mx-auto shadow-sm">
            <Briefcase className="w-5 h-5" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Pro Sign In</h2>
          <p className="text-xs text-slate-500 mt-1">Access your jobs & rates</p>
        </div>

        {/* Login Card — compact */}
        <Card className="p-6 shadow-xl border-slate-200 dark:border-slate-800 dark:bg-slate-900">
          {errorMessage && (
            <div className="mb-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 p-2.5 text-xs text-rose-800 dark:text-rose-300 flex items-start gap-2">
              <AlertCircle className="w-3 h-3 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            <FormInput
              label="Email Address"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              leftIcon={<Mail className="w-3 h-3" />}
            />

            <FormInput
              label="Password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              leftIcon={<Lock className="w-3 h-3" />}
            />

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
        <div className="text-center text-xs text-slate-600 dark:text-slate-400 space-y-2">
          <p>New tradesperson?</p>
          <div className="flex items-center justify-center gap-2 font-bold text-accent-600 dark:text-amber-400">
            <Link to="/worker/register" className="hover:underline">Register as Pro</Link>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <Link to="/customer/login" className="hover:underline">Sign in as Customer</Link>
          </div>
        </div>

      </div>
    </div>
  );
};
