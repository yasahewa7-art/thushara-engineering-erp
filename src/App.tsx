import React, { useState, useEffect } from 'react';
import { Shield, LogOut, Layers, LayoutDashboard, Receipt, PackagePlus } from 'lucide-react';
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

  const [coils, setCoils] = useState<Coil[]>(() => JSON.parse(localStorage.getItem('te_coils') || 'null') || DEFAULT_COILS);
  const [invoices, setInvoices] = useState<Invoice[]>(() => JSON.parse(localStorage.getItem('te_invoices') || '[]'));

  useEffect(() => localStorage.setItem('te_coils', JSON.stringify(coils)), [coils]);
  useEffect(() => localStorage.setItem('te_invoices', JSON.stringify(invoices)), [invoices]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (uName === 'owner' && uPass === '1234') {
      setUser({ role: 'OWNER', name: 'තුෂාර (ආයතන හිමිකරු)' });
      setActiveTab('OWNER');
    } else if (uName === 'data' && uPass === '1234') {
      setUser({ role: 'DATA_ENTRY', name: 'දත්ත ඇතුළත් කරන්නා' });
      setActiveTab('DATA_ENTRY');
    } else if (uName === 'bill' && uPass === '1234') {
      setUser({ role: 'BILLING', name: 'බිල්පත් අයකැමි' });
      setActiveTab('BILLING');
    } else {
      alert('ඇතුළත් කළ තොරතුරු වැරදිය! කරුණාකර owner/1234, data/1234, හෝ bill/1234 භාවිතා කරන්න.');
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 p-4">
        <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-md">
          <div className="text-center mb-6">
            <div className="w-14 h-14 bg-blue-600 text-white rounded-xl flex items-center justify-center mx-auto mb-3">
              <Shield size={28} />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">තුෂාර ඉංජිනියරින් (ERP)</h1>
            <p className="text-xs text-slate-500 mt-1">සින්ක් ඇලුමිනියම් තොග සහ බිල්පත් කළමනාකරණ පද්ධතිය</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">පරිශීලක නාමය (Username)</label>
              <input
                type="text"
                placeholder="owner / data / bill"
                value={uName}
                onChange={e => setUName(e.target.value)}
                className="w-full border rounded-lg p-2.5 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">මුරපදය (Password)</label>
              <input
                type="password"
                placeholder="1234"
                value={uPass}
                onChange={e => setUPass(e.target.value)}
                className="w-full border rounded-lg p-2.5 text-sm"
                required
              />
            </div>
            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-lg transition">
              පද්ධතියට පිවිසෙන්න (Login)
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="bg-slate-900 text-white px-6 py-3 flex flex-wrap justify-between items-center gap-4 print:hidden">
        <div className="flex items-center gap-3">
          <Layers className="text-blue-400" />
          <div>
            <h1 className="font-bold text-base">තුෂාර ඉංජිනියරින් ERP</h1>
            <p className="text-xs text-slate-400">{user.name}</p>
          </div>
        </div>

        {/* Owner ට පිටු අතර මාරු වීමට මෙනුවක් */}
        {user.role === 'OWNER' && (
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('OWNER')}
              className={`px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5 ${
                activeTab === 'OWNER' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <LayoutDashboard size={14} /> ප්‍රධාන පුවරුව
            </button>
            <button
              onClick={() => setActiveTab('BILLING')}
              className={`px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5 ${
                activeTab === 'BILLING' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Receipt size={14} /> බිල්පත් සෑදීම
            </button>
            <button
              onClick={() => setActiveTab('DATA_ENTRY')}
              className={`px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5 ${
                activeTab === 'DATA_ENTRY' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <PackagePlus size={14} /> තොග ඇතුළත් කිරීම
            </button>
          </div>
        )}

        <button onClick={() => setUser(null)} className="bg-red-600 hover:bg-red-700 px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-1">
          <LogOut size={14} /> ඉවත් වන්න (Logout)
        </button>
      </header>

      <main className="flex-1 p-6 max-w-7xl w-full mx-auto">
        {activeTab === 'OWNER' && <OwnerTab coils={coils} setCoils={setCoils} invoices={invoices} />}
        {activeTab === 'DATA_ENTRY' && <DataEntryTab coils={coils} setCoils={setCoils} />}
        {activeTab === 'BILLING' && <BillingTab coils={coils} setCoils={setCoils} invoices={invoices} setInvoices={setInvoices} />}
      </main>
    </div>
  );
}
