import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, Mail, Lock, Phone, MapPin, ArrowRight, Award, AlertCircle } from 'lucide-react';
import { FormInput, FormTextarea } from '../components/common/FormInput';
import { Select } from '../components/common/Select';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { authService } from '../services/api';

interface WorkerFormErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  trade?: string;
  tradeTitle?: string;
  hourlyRate?: string;
  experienceYears?: string;
  city?: string;
  serviceAreas?: string;
  bio?: string;
  password?: string;
  confirmPassword?: string;
  termsAccepted?: string;
}

export const WorkerSignUpPage: React.FC = () => {
  const navigate = useNavigate();
  const storedUser = authService.getStoredUser();

  useEffect(() => {
    if (storedUser) {
      if (storedUser.role === 'worker') navigate('/worker/dashboard', { replace: true });
      else if (storedUser.role === 'admin') navigate('/admin', { replace: true });
      else navigate('/customer/dashboard', { replace: true });
    }
  }, [storedUser, navigate]);

  if (storedUser) {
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
            <Button variant="accent" size="md" className="w-full justify-center font-bold" icon={<ArrowRight className="w-3 h-3" />} onClick={() => navigate('/worker/dashboard')}>
              Continue to Dashboard
            </Button>
            <button type="button" onClick={() => { authService.logout(); window.location.reload(); }} className="w-full py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs font-bold transition-all cursor-pointer">
              Sign Out to Register Another Account
            </button>
          </div>
        </Card>
      </div>
    );
  }

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    trade: '',
    tradeTitle: '',
    hourlyRate: '',
    experienceYears: '',
    city: '',
    serviceAreas: '',
    bio: '',
    certifications: '',
    password: '',
    confirmPassword: '',
    termsAccepted: false,
  });

  const [errors, setErrors] = useState<WorkerFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const validateWorkerForm = (): WorkerFormErrors => {
    const newErrors: WorkerFormErrors = {};
    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required.';
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(formData.email.trim())) {
      newErrors.email = 'Please provide a valid email address.';
    }
    if (!formData.password || formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters.';
    }
    if (formData.confirmPassword && formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match.';
    }
    return newErrors;
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field as keyof WorkerFormErrors]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateWorkerForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setIsSubmitting(true);
    try {
      await authService.registerWorker({
        email: formData.email.trim(),
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        phoneNumber: formData.phone.trim(),
        trade: formData.trade,
        tradeTitle: formData.tradeTitle,
        hourlyRate: Number(formData.hourlyRate) || 350,
        experienceYears: Number(formData.experienceYears) || 3,
        city: formData.city,
        serviceAreas: formData.serviceAreas.split(',').map(s => s.trim()).filter(Boolean),
        bio: formData.bio,
        password: formData.password,
      });
      setIsSubmitting(false);
      navigate('/worker/dashboard');
    } catch (err: any) {
      setIsSubmitting(false);
      setErrors(prev => ({ ...prev, email: err.message || 'Worker registration failed.' }));
    }
  };

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-5">

        {/* Header — compact */}
        <div className="text-center">
          <div className="w-10 h-10 rounded-2xl bg-navy-900 text-accent-500 flex items-center justify-center mx-auto shadow-sm">
            <Briefcase className="w-5 h-5" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Join as Trade Pro</h2>
          <p className="text-xs text-slate-500 mt-1">Set your own rates & get booked</p>
        </div>

        {/* Form Card — compact */}
        <Card className="p-6 shadow-xl border-slate-200">
          {hasErrors && (
            <div className="mb-3 rounded-xl bg-rose-50 border border-rose-200 p-2.5 text-xs text-rose-800 flex items-start gap-2">
              <AlertCircle className="w-3 h-3 text-rose-600 shrink-0 mt-0.5" />
              <span>{Object.values(errors)[0]}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5 noValidate">

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormInput
                label="First Name"
                type="text"
                required
                value={formData.firstName}
                onChange={(e) => handleInputChange('firstName', e.target.value)}
                error={errors.firstName}
              />
              <FormInput
                label="Last Name"
                type="text"
                required
                value={formData.lastName}
                onChange={(e) => handleInputChange('lastName', e.target.value)}
                error={errors.lastName}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormInput
                label="Email Address"
                type="email"
                required
                helperText="Bookings sent here"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                leftIcon={<Mail className="w-3 h-3" />}
                error={errors.email}
              />
              <FormInput
                label="Phone Number"
                type="tel"
                required
                helperText="So clients can reach you"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                leftIcon={<Phone className="w-3 h-3" />}
                error={errors.phone}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Select
                label="Your Trade"
                options={tradeOptions}
                value={formData.trade}
                onChange={(e) => handleInputChange('trade', e.target.value)}
              />
              <FormInput
                label="Professional Title"
                type="text"
                required
                value={formData.tradeTitle}
                onChange={(e) => handleInputChange('tradeTitle', e.target.value)}
                error={errors.tradeTitle}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormInput
                label="Hourly Rate (ETB)"
                type="number"
                min="10"
                max="300"
                required
                value={formData.hourlyRate}
                onChange={(e) => handleInputChange('hourlyRate', e.target.value)}
                error={errors.hourlyRate}
              />
              <FormInput
                label="Experience (Years)"
                type="number"
                min="1"
                max="50"
                required
                helperText="Rough number OK"
                value={formData.experienceYears}
                onChange={(e) => handleInputChange('experienceYears', e.target.value)}
                error={errors.experienceYears}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormInput
                label="City"
                type="text"
                required
                value={formData.city}
                onChange={(e) => handleInputChange('city', e.target.value)}
                leftIcon={<MapPin className="w-3 h-3" />}
                error={errors.city}
              />
              <FormInput
                label="Service Areas"
                type="text"
                required
                helperText="e.g. Bole, Kazanchis"
                value={formData.serviceAreas}
                onChange={(e) => handleInputChange('serviceAreas', e.target.value)}
                error={errors.serviceAreas}
              />
            </div>

            <FormTextarea
              label="Bio (Optional)"
              rows={2}
              value={formData.bio}
              onChange={(e) => handleInputChange('bio', e.target.value)}
              error={errors.bio}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormInput
                label="Password"
                type="password"
                required
                helperText="6+ characters"
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                leftIcon={<Lock className="w-3 h-3" />}
                error={errors.password}
              />
              <FormInput
                label="Confirm Password"
                type="password"
                required
                value={formData.confirmPassword}
                onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                leftIcon={<Lock className="w-3 h-3" />}
                error={errors.confirmPassword}
              />
            </div>

            <div className="flex items-start gap-2 p-3 bg-slate-50/50 border border-slate-200/50 rounded-xl">
              <input
                type="checkbox"
                id="terms"
                checked={formData.termsAccepted}
                onChange={(e) => handleInputChange('termsAccepted', e.target.checked)}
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
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-500">
            Log in
          </Link>
        </p>

      </div>
    </div>
  );
};
