import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShoppingBag, MapPin, Phone, ShieldCheck, ArrowLeft, Banknote, Clock } from 'lucide-react';
import { cartService, CartItem } from '../services/cartService';
import { authService, bookingService } from '../services/api';

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const storedUser = authService.getStoredUser();

  const [items, setItems] = useState<CartItem[]>(() => cartService.getItems());
  const [problemDescription, setProblemDescription] = useState('');
  const [streetAddress, setStreetAddress] = useState('');
  const [city, setCity] = useState('Addis Ababa');
  const [phoneNumber, setPhoneNumber] = useState(storedUser?.phoneNumber || '+251 91 123 4567');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (items.length === 0) navigate('/cart');
  }, [items, navigate]);

  // Pricing
  const productSubtotal = items.reduce((sum, item) => sum + (item.hourlyRate * item.hours), 0);
  const deliveryFee = 10;
  const platformFee = Number((productSubtotal * 0.07).toFixed(2));
  const totalAmount = productSubtotal + deliveryFee;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0 || isSubmitting) return;
    if (!phoneNumber.trim()) {
      setFormError('Please enter your phone number so the technician can call you.');
      return;
    }
    if (!streetAddress.trim()) {
      setFormError('Please enter your street address or landmark.');
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    try {
      const fullAddress = `${streetAddress.trim()}, ${city.trim()}`;
      const now = new Date();
      const arrivalDeadline = new Date(now.getTime() + 45 * 60 * 1000).toISOString();

      for (const item of items) {
        await bookingService.createBooking({
          workerId: item.workerId,
          workerName: item.providerName,
          workerTrade: item.trade,
          serviceDescription: `${item.serviceTitle} (${item.hours} hrs service)`,
          notes: problemDescription.trim() || 'Direct home repair dispatch requested.',
          scheduledDate: now.toISOString().split('T')[0],
          scheduledTime: '10:00 AM - 12:00 PM (Immediate Dispatch)',
          location: fullAddress,
          customerPhone: phoneNumber.trim(),
          estimatedCost: (item.hourlyRate * item.hours) + 10,
          paymentMethod: 'Pay After Inspection (Telebirr / Cash)',
          paymentStatus: 'Pending',
          paymentDetails: {
            methodTitle: 'Pay on Site / Inspection (Telebirr or Cash)',
            subtotal: item.hourlyRate * item.hours,
            deliveryFee: 10,
            platformFee: Number(((item.hourlyRate * item.hours) * 0.07).toFixed(2)),
            totalAmount: (item.hourlyRate * item.hours) + 10,
            transactionId: 'ORD-' + Math.floor(100000 + Math.random() * 900000),
            paidAt: now.toISOString(),
          },
          rebackGuarantee: {
            deadlineMinutes: 45,
            acceptedAt: now.toISOString(),
            arrivalDeadline,
            isOverdue: false,
          },
        });
      }

      cartService.clearCart();
      navigate('/customer/dashboard?tab=orders');
    } catch (err) {
      console.error('Order placement failed', err);
      setFormError('Failed to place order. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 animate-in fade-in duration-200">
      
      {/* Top bar */ }
      <div className="mb-6 flex items-center justify-between gap-3">
        <Link to="/cart" className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Cart</span>
        </Link>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs font-bold text-amber-800 dark:text-amber-300">
          <ShieldCheck className="w-3 h-3 text-amber-600 shrink-0" />
          <span>Pay After Repair — No Advance Payment</span>
        </span>
      </div>

      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-1">
        Confirm Your Booking
      </h1>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-8">
        Your technician arrives at your address, fixes the problem, and you pay on site.
      </p>

      {formError && (
        <div className="mb-6 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-sm flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handlePlaceOrder}>
        
        {/* Your Order */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs mb-8">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-amber-500" />
              <span>Your Order ({items.length})</span>
            </h2>
            <Link to="/cart" className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline">
              Edit Cart
            </Link>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {items.map((item) => (
              <div key={item.id} className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 min-w-0">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={item.imageUrl}
                    alt={item.serviceTitle}
                    className="w-12 h-12 rounded-xl object-cover ring-1 ring-slate-100 dark:ring-slate-800 shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">{item.serviceTitle}</h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {`by ${item.providerName}`} · {item.trade}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5 font-mono">
                      {item.hours} × ${item.hourlyRate.toFixed(2)}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-black text-slate-900 dark:text-white font-mono shrink-0">
                  ${(item.hourlyRate * item.hours).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Problem Description */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs mb-8 space-y-3">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">
              Describe the Problem
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Tell your technician what's broken so they bring the right tools and parts.
          </p>
          <textarea
            required
            rows={3}
            value={problemDescription}
            onChange={(e) => setProblemDescription(e.target.value)}
            placeholder="e.g. Water pipe leaking under sink..."
            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
          />
        </div>

        {/* Address & Phone */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs mb-8 space-y-4">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1">
              <MapPin className="w-4 h-4 text-amber-500" />
              <span>Where & Who to Call</span>
            </h2>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase">
                Street Address & Landmark *
              </label>
              <input
                type="text"
                required
                value={streetAddress}
                onChange={(e) => setStreetAddress(e.target.value)}
                placeholder="e.g. Sarbet, Behind Canadian Embassy"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase">
                City *
              </label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Addis Ababa"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase flex items-center gap-1">
              <Phone className="w-3.5 h-3.5 text-amber-500" />
              <span>Client Phone Number *</span>
            </label>
            <input
              type="tel"
              required
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+251 91 123 4567"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-500"
            />
          </div>
        </div>

        {/* Payment Policy */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs mb-8 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0 shadow-sm">
              <Banknote className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <span>Pay After Repair & Inspection</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-[10px] font-black uppercase">Zero Upfront Fee</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                No credit card or mobile money today. You pay the technician on site after the repair is done.
              </p>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-sm text-slate-600 dark:text-slate-300 space-y-1">
            <ol className="list-disc ml-5 space-y-1">
              <li>Technician arrives at your address via GPS.</li>
              <li>They inspect and complete the repair.</li>
              <li>You verify the work, then pay on site via Telebirr, CBE Birr, or Cash.</li>
            </ol>
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs">
          <h2 className="text-sm font-black text-slate-900 dark:text-white mb-4 uppercase tracking-wider">
            Order Summary
          </h2>
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
              <span>Services Subtotal ({items.length} items)</span>
              <span className="font-bold text-slate-900 dark:text-white font-mono">${productSubtotal.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
              <span>Technician Dispatch Fee</span>
              <span className="font-bold text-slate-900 dark:text-white font-mono">${deliveryFee.toFixed(2)}</span>
            </div>
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Platform Operations Fee (7%)</span>
              <span className="font-bold font-mono">${platformFee.toFixed(2)}</span>
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-sm font-bold text-slate-900 dark:text-white block">Total Estimated Cost</span>
                <span className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold">Pay $0.00 today · Pay after repair</span>
              </div>
              <span className="text-2xl sm:text-3xl font-black text-amber-600 dark:text-emerald-400 font-mono">${totalAmount.toFixed(2)}</span>
            </div>
          </div>

          <div className="mt-6 space-y-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm shadow-md shadow-amber-600/20 transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <span>Placing Order…</span>
              ) : (
                <>
                  <span>Place Order (Pay After Repair)</span>
                  <ShieldCheck className="w-4 h-4" />
                </>
              )}
            </button>
            <p className="text-[11px] text-slate-400 text-center">
              By clicking Place Order, your technician is dispatched to your address.
            </p>
          </div>

          <div className="mt-5 p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 space-y-1">
            <div className="font-bold flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-amber-600 shrink-0" />
              <span>45-Minute Arrival Guarantee</span>
            </div>
            <p className="text-[11px] text-amber-800 dark:text-amber-300 leading-relaxed">
              Your technician arrives within 45 minutes of accepting. If delayed, you're covered by the 100% Re-back Guarantee.
            </p>
          </div>
        </div>

      </form>
    </div>
  );
};
