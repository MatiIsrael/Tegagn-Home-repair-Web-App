import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Wrench, User, Briefcase, Mail, Lock, Phone, MapPin, AlertCircle, LogOut, ArrowRight } from 'lucide-react';
import { FormInput } from '../components/common/FormInput';
import { Select } from '../components/common/Select';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { authService } from '../services/api';

export const RegisterPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const storedUser = authService.getStoredUser();

  const dashboardUrl = storedUser?.role === 'worker'
    ? '/worker/dashboard'
    : storedUser?.role === 'admin'
    ? '/admin'
    : '/customer/dashboard';

  useEffect(() => {
    if (storedUser) {
      navigate(dashboardUrl, { replace: true });
    }
  }, [storedUser, navigate, dashboardUrl]);

  const [role, setRole] = useState<'customer' | 'worker'>(
    searchParams.get('role') === 'worker' ? 'worker' : 'customer'
  );

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    trade: '',
    city: '',
    experienceYears: '',
  });

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!formData.email.trim() || !formData.password) {
      setErrorMessage('Email and password are required.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setErrorMessage("Passwords don't match.");
      return;
    }

    setIsSubmitting(true);

    try {
      if (role === 'worker') {
        await authService.registerWorker({
          email: formData.email.trim(),
          firstName: formData.firstName.trim() || 'Pro',
          lastName: formData.lastName.trim(),
          phoneNumber: formData.phone.trim() || '+251 91 123 4567',
          trade: formData.trade,
          city: formData.city,
          experienceYears: Number(formData.experienceYears) || 3,
          password: formData.password,
        });
        navigate('/worker/dashboard');
      } else {
        await authService.registerCustomer({
          email: formData.email.trim(),
          firstName: formData.firstName.trim() || 'Customer',
          lastName: formData.lastName.trim(),
          phoneNumber: formData.phone.trim() || '+251 91 123 4567',
          password: formData.password,
        });
        navigate('/customer/dashboard');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Registration failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const tradeOptions = [
    { value: 'plumber', label: 'Plumber' },
    { value: 'electrician', label: 'Electrician' },
    { value: 'carpenter', label: 'Carpenter' },
    { value: 'painter', label: 'Painter' },
    { value: 'builder', label: 'Builder' },
    { value: 'hvac', label: 'HVAC Technician' },
    { value: 'locksmith', label: 'Locksmith' },
    { value: 'roofer', label: 'Roofer' },
  ];

  if (storedUser) {
    return (
      <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <Card className="max-w-md w-full p-6 text-center space-y-4 shadow-xl border-amber-200 dark:border-amber-800 dark:bg-slate-900">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-500 mx-auto flex items-center justify-center border border-amber-500/20 shadow-xs">
            <User className="w-5 h-5" />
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
              <LogOut className="w-3 h-3" /> Sign Out to Register Another Account
            </button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-5">

        {/* Header — compact */}
        <div className="text-center">
          <div className="w-10 h-10 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center mx-auto shadow-sm">
            <Wrench className="w-5 h-5" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Create Account</h2>
          <p className="text-xs text-slate-500 mt-1">Free to join. No credit card.</p>
        </div>

        {/* Role toggle — simple chips */}
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={() => setRole('customer')}
            className={`flex-1 py-2.5 rounded-xl border transition-all text-xs font-semibold capitalize ${role === 'customer' ? 'bg-amber-50 border-amber-200 text-amber-800 font-bold' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
          >
            Customer
          </button>
          <button
            onClick={() => setRole('worker')}
            className={`flex-1 py-2.5 rounded-xl border transition-all text-xs font-semibold capitalize ${role === 'worker' ? 'bg-amber-50 border-amber-200 text-amber-800 font-bold' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
          >
            Trade Pro
          </button>
        </div>

        {/* Register Card — compact */}
        <Card className="p-6 shadow-xl border-slate-200">
          {errorMessage && (
            <div className="mb-3 rounded-xl bg-rose-50 border border-rose-200 p-2.5 text-xs text-rose-800 flex items-start gap-2">
              <AlertCircle className="w-3 h-3 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormInput
                label="First Name"
                type="text"
                required
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
              />
              <FormInput
                label="Last Name"
                type="text"
                required
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormInput
                label="Email Address"
                type="email"
                required
                helperText="Bookings sent here"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                leftIcon={<Mail className="w-3 h-3" />}
              />
              <FormInput
                label="Phone Number"
                type="tel"
                required
                helperText="So pros can reach you"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                leftIcon={<Phone className="w-3 h-3" />}
              />
            </div>

            {/* Worker-specific Fields */}
            {role === 'worker' && (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-700">Trade Details</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Select
                    label="Your Trade"
                    options={tradeOptions}
                    value={formData.trade}
                    onChange={(e) => setFormData({ ...formData, trade: e.target.value })}
                  />
                  <FormInput
                    label="Experience (Years)"
                    type="number"
                    min="1"
                    max="50"
                    required
                    helperText="Rough number OK"
                    value={formData.experienceYears}
                    onChange={(e) => setFormData({ ...formData, experienceYears: e.target.value })}
                  />
                </div>
                <FormInput
                  label="City / Area"
                  type="text"
                  required
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  leftIcon={<MapPin className="w-3 h-3" />}
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormInput
                label="Password"
                type="password"
                required
                helperText="6+ characters"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                leftIcon={<Lock className="w-3 h-3" />}
              />
              <FormInput
                label="Confirm Password"
                type="password"
                required
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                leftIcon={<Lock className="w-3 h-3" />}
              />
            </div>

            <div className="flex items-start gap-2 p-3 bg-slate-50/50 border border-slate-200/50 rounded-xl">
              <input
                type="checkbox"
                id="terms"
                className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 cursor-pointer accent-orange-500"
              />
              <label htmlFor="terms" className="text-xs text-slate-600 leading-relaxed cursor-pointer">
                I agree to the <a href="#" className="text-brand-600 underline font-medium">Terms</a> &amp;{' '}
                <a href="#" className="text-brand-600 underline font-medium">Privacy Policy</a>.
              </label>
            </div>

            <Button
              type="submit"
              variant="accent"
              size="md"
              isLoading={isSubmitting}
              className="w-full justify-center shadow-md shadow-accent-500/25"
            >
              {isSubmitting ? 'Creating…' : 'Create Free Account'}
            </Button>
          </form>
        </Card>

        {/* Footer */}
        <p className="text-center text-xs text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-500">
            Sign in
          </Link>
        </p>

      </div>
    </div>
  );
};
