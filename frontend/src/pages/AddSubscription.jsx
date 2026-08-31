import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSubly } from '../context/SublyContext';
import Button from '../components/ui/Button';
import { ArrowLeft, Shield } from 'lucide-react';

export default function AddSubscription() {
 const [name, setName] = useState('');
 const [price, setPrice] = useState('');
 const [billingCycle, setBillingCycle] = useState('monthly');
 const [category, setCategory] = useState('');
 const [currency, setCurrency] = useState('INR');
 const [payableInSubly, setPayableInSubly] = useState(false);
 const [merchantUpi, setMerchantUpi] = useState('');
 const { addSubscription } = useSubly();
 const navigate = useNavigate();

 const handleSubmit = (e) => {
 e.preventDefault();
 if (!name || !price) return;
 addSubscription({
 name,
 price: Number(price),
 billing_cycle: billingCycle,
 category: category || 'Other',
 currency,
 payable_in_subly: payableInSubly,
 merchant_upi_vpa: payableInSubly ? merchantUpi : null,
 });
 navigate('/dashboard');
 };

 return (
 <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
 <div className="mb-8">
 <Link to="/dashboard" className="inline-flex items-center gap-2 text-secondary hover:text-primary font-semibold text-sm uppercase tracking-wider transition-colors mb-4">
 <ArrowLeft className="w-4 h-4" /> Back to Dashboard
 </Link>
 <h1 className="text-3xl md:text-5xl font-heading font-extrabold text-primary tracking-tighter mb-2">Add Subscription</h1>
 <p className="text-secondary font-semibold uppercase tracking-widest text-xs md:text-sm">Manually add a new subscription to track</p>
 </div>

 <form onSubmit={handleSubmit} className="space-y-6">
 <div className=" space-y-5">
 <div>
 <label className="block text-xs font-semibold text-secondary uppercase tracking-wider mb-2">Service Name</label>
 <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="input-base text-lg font-bold" placeholder="e.g. Netflix, Spotify" />
 </div>
 <div className="grid grid-cols-2 gap-4">
 <div>
 <label className="block text-xs font-semibold text-secondary uppercase tracking-wider mb-2">Price</label>
 <input type="number" step="0.01" min="0.01" required value={price} onChange={(e) => setPrice(e.target.value)} className="input-base font-mono" placeholder="9.99" />
 </div>
 <div>
 <label className="block text-xs font-semibold text-secondary uppercase tracking-wider mb-2">Currency</label>
 <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="input-base">
 <option value="INR">INR (₹)</option>
 <option value="USD">USD ($)</option>
 <option value="EUR">EUR (€)</option>
 <option value="GBP">GBP (£)</option>
 </select>
 </div>
 </div>
 <div className="grid grid-cols-2 gap-4">
 <div>
 <label className="block text-xs font-semibold text-secondary uppercase tracking-wider mb-2">Billing Cycle</label>
 <select value={billingCycle} onChange={(e) => setBillingCycle(e.target.value)} className="input-base">
 <option value="monthly">Monthly</option>
 <option value="annual">Annual</option>
 <option value="weekly">Weekly</option>
 </select>
 </div>
 <div>
 <label className="block text-xs font-semibold text-secondary uppercase tracking-wider mb-2">Category</label>
 <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} className="input-base" placeholder="Entertainment" />
 </div>
 </div>
 <div className="pt-4 border-t border-subtle ">
 <label className="flex items-center gap-3 cursor-pointer mb-4">
 <input 
 type="checkbox" 
 checked={payableInSubly}
 onChange={(e) => setPayableInSubly(e.target.checked)}
 className="w-5 h-5 rounded border-slate-300 text-brand focus:ring-brand accent-brand"
 />
 <span className="text-sm font-bold text-primary ">Payable via Subly (UPI)</span>
 </label>
 
 {payableInSubly ? (
 <div className="animate-in fade-in slide-in-from-top-2 duration-300">
 <label className="block text-xs font-semibold text-secondary uppercase tracking-wider mb-2">Merchant UPI VPA</label>
 <input 
 type="text" 
 value={merchantUpi} 
 onChange={(e) => setMerchantUpi(e.target.value)} 
 className="input-base" 
 placeholder="e.g. merchant@upi" 
 required={payableInSubly}
 />
 <p className="text-xs text-secondary mt-2 flex items-center gap-1">
 <Shield size={12} className="text-brand" />
 Subly facilitates direct transfer to this VPA. We do not hold funds.
 </p>
 </div>
 ) : (
 <p className="text-xs text-secondary">
 For major platforms (Netflix, Spotify, etc.), leave this unchecked. Manage payments directly on their website.
 </p>
 )}
 </div>
 </div>
 <Button type="submit" className="w-full" size="lg">Add Subscription →</Button>
 </form>
 </div>
 );
}
