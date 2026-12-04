import React, { useState, useEffect } from 'react';
import { Shield, LogOut, Layers, LayoutDashboard, Receipt, PackagePlus, Eye, EyeOff } from 'lucide-react';
import { Role, Coil, Invoice } from './types';
import OwnerTab from './OwnerTab';
import DataEntryTab from './DataEntryTab';
import BillingTab from './BillingTab';

const DEFAULT_COILS: Coil[] = [
  {
    id: '1', coilCode: 'COIL-AUS-001', originCountry: 'Australia', azCoating: 'AZ150',
    thicknessTCT: 0.47, widthMm: 1000, color: 'Blue', initialWeightKg: 1200,
    initialLengthFt: 1074.5, remainingLengthFt: 950.0, costPerKg: 680, sellingPricePerFt: 950, warrantyYears: 10
  }
];

export default function App() {
  const [user, setUser] = useState<{ role: Role; name: string } | null>(null);
  const [activeTab, setActiveTab] = useState<Role>('OWNER');
  const [uName, setUName] = useState('');
  const [uPass, setUPass] = useState('');
  const [showPass, setShowPass] = useState(false);

  // ආරක්ෂිතව localStorage දත්ත ලබා ගැනීම
  const [coils, setCoils] = useState<Coil[]>(() => {
    try {
      const saved = localStorage.getItem('te_coils');
      return saved ? JSON.parse(saved) : DEFAULT_COILS;
    } catch {
      return DEFAULT_COILS;
    }
  });

  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    try {
      const saved = localStorage.getItem('te_invoices');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => localStorage.setItem('te_coils', JSON.stringify(coils)), [coils]);
  useEffect(() => localStorage.setItem('te_invoices', JSON.stringify(invoices)), [invoices]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUser = uName.trim().toLowerCase();
    
    if (cleanUser === 'owner' && uPass === '1234') {
      setUser({ role: 'OWNER', name: 'තුෂාර (ආයතන හිමිකරු)' });
      setActiveTab('OWNER');
    } else if (cleanUser === 'data' && uPass === '1234') {
      setUser({ role: 'DATA_ENTRY', name: 'දත්ත ඇතුළත් කරන්නා' });
      setActiveTab('DATA_ENTRY');
    } else if (cleanUser === 'bill' && uPass === '1234') {
      setUser({ role: 'BILLING', name: 'බිල්පත් අයකැමි' });
      setActiveTab('BILLING');
    } else {
      alert('ඇතුළත් කළ තොරතුරු වැරදිය! කරුණාකර owner/1234, data/1234, හෝ bill/1234 භාවිතා කරන්න.');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setUName('');
    setUPass('');
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md border border-slate-100">
          <div className="text-center mb-6">
            <div className="w-14 h-14 bg-blue-600 text-white rounded-xl flex items-center justify-center mx-auto mb-3 shadow-lg shadow-blue-200">
              <Shield size={28} />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">තුෂාර ඉංජිනියරින් (ERP)</h1>
            <p className="text-xs text-slate-500 mt-1">සින්ක් ඇලුමිනියම් තොග සහ බිල්පත් කළමනාකරණ පද්ධතිය</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">පරිශීලක නාමය (Username)</label>
              <input
                type="text"
                placeholder="owner / data / bill"
                value={uName}
                onChange={e => setUName(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">මුරපදය (Password)</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="••••"
                  value={uPass}
                  onChange={e => setUPass(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-lg transition shadow-md">
              පද්ධතියට පිවිසෙන්න (Login)
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Main Content හා සමාන පළලකට Header එක පෙළගැස්වීම */}
      <header className="bg-slate-900 text-white shadow-md print:hidden sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-3 flex flex-wrap justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600/20 p-2 rounded-lg border border-blue-500/30">
              <Layers className="text-blue-400" size={20} />
            </div>
            <div>
              <h1 className="font-bold text-base leading-tight">තුෂාර ඉංජිනියරින් ERP</h1>
              <p className="text-xs text-slate-400">{user.name}</p>
            </div>
          </div>

          {user.role === 'OWNER' && (
            <nav className="flex flex-wrap gap-2 bg-slate-800/80 p-1 rounded-lg border border-slate-700">
              <button
                onClick={() => setActiveTab('OWNER')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition ${
                  activeTab === 'OWNER' ? 'bg-blue-600 text-white shadow' : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
                }`}
              >
                <LayoutDashboard size={14} /> ප්‍රධාන පුවරුව
              </button>
              <button
                onClick={() => setActiveTab('BILLING')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition ${
                  activeTab === 'BILLING' ? 'bg-blue-600 text-white shadow' : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
                }`}
              >
                <Receipt size={14} /> බිල්පත් සෑදීම
              </button>
              <button
                onClick={() => setActiveTab('DATA_ENTRY')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition ${
                  activeTab === 'DATA_ENTRY' ? 'bg-blue-600 text-white shadow' : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
                }`}
              >
                <PackagePlus size={14} /> තොග ඇතුළත් කිරීම
              </button>
            </nav>
          )}

          <button 
            onClick={handleLogout} 
            className="bg-red-600 hover:bg-red-700 px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shadow-sm"
          >
            <LogOut size={14} /> ඉවත් වන්න (Logout)
          </button>
        </div>
      </header>

      <main className="flex-1 p-6 max-w-7xl w-full mx-auto">
        {activeTab === 'OWNER' && <OwnerTab coils={coils} setCoils={setCoils} invoices={invoices} />}
        {activeTab === 'DATA_ENTRY' && <DataEntryTab coils={coils} setCoils={setCoils} />}
        {activeTab === 'BILLING' && <BillingTab coils={coils} setCoils={setCoils} invoices={invoices} setInvoices={setInvoices} />}
      </main>
    </div>
  );
}
