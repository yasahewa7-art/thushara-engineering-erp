import React, { useState, useEffect } from 'react';
import { Shield, LogOut, Layers } from 'lucide-react';
import { Role, Coil, Invoice } from './types';
import OwnerTab from './OwnerTab';
import DataEntryTab from './DataEntryTab';
import BillingTab from './BillingTab';

const DEFAULT_COILS: Coil[] = [
  {
    id: '1', coilCode: 'COIL-AUS-001', originCountry: 'Australia', azCoating: 'AZ150',
    thicknessTCT: 0.47, widthMm: 1000, color: 'Blue', initialWeightKg: 1200,
    initialLengthFt: 1074.5, remainingLengthFt: 950.0, costPerKg: 680, sellingPricePerFt: 950, warrantyYears: 25
  }
];

export default function App() {
  const [user, setUser] = useState<{ role: Role; name: string } | null>(null);
  const [uName, setUName] = useState('');
  const [uPass, setUPass] = useState('');

  const [coils, setCoils] = useState<Coil[]>(() => JSON.parse(localStorage.getItem('te_coils') || 'null') || DEFAULT_COILS);
  const [invoices, setInvoices] = useState<Invoice[]>(() => JSON.parse(localStorage.getItem('te_invoices') || '[]'));

  useEffect(() => localStorage.setItem('te_coils', JSON.stringify(coils)), [coils]);
  useEffect(() => localStorage.setItem('te_invoices', JSON.stringify(invoices)), [invoices]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (uName === 'owner' && uPass === '1234') setUser({ role: 'OWNER', name: 'Thushara (Owner)' });
    else if (uName === 'data' && uPass === '1234') setUser({ role: 'DATA_ENTRY', name: 'Data Entry Operator' });
    else if (uName === 'bill' && uPass === '1234') setUser({ role: 'BILLING', name: 'Billing Cashier' });
    else alert('Invalid Login! Use owner/1234, data/1234, or bill/1234');
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 p-4">
        <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-md">
          <div className="text-center mb-6">
            <div className="w-14 h-14 bg-blue-600 text-white rounded-xl flex items-center justify-center mx-auto mb-3"><Shield size={28}/></div>
            <h1 className="text-2xl font-bold">THUSHARA ENGINEERING</h1>
            <p className="text-xs text-slate-500">Enterprise Coil & Billing ERP</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <input type="text" placeholder="Username (owner / data / bill)" value={uName} onChange={e => setUName(e.target.value)} className="w-full border rounded-lg p-2.5" required />
            <input type="password" placeholder="Password (1234)" value={uPass} onChange={e => setUPass(e.target.value)} className="w-full border rounded-lg p-2.5" required />
            <button type="submit" className="w-full bg-blue-600 text-white font-bold py-2.5 rounded-lg">Login</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-slate-900 text-white px-6 py-3 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Layers className="text-blue-400" />
          <div>
            <h1 className="font-bold">THUSHARA ENGINEERING ERP</h1>
            <p className="text-xs text-slate-400">{user.name} ({user.role})</p>
          </div>
        </div>
        <button onClick={() => setUser(null)} className="bg-red-600 px-3 py-1.5 rounded text-xs flex items-center gap-1"><LogOut size={14}/> Logout</button>
      </header>
      <main className="flex-1 p-6 max-w-7xl w-full mx-auto">
        {user.role === 'OWNER' && <OwnerTab coils={coils} setCoils={setCoils} invoices={invoices} />}
        {user.role === 'DATA_ENTRY' && <DataEntryTab coils={coils} setCoils={setCoils} />}
        {user.role === 'BILLING' && <BillingTab coils={coils} setCoils={setCoils} invoices={invoices} setInvoices={setInvoices} />}
      </main>
    </div>
  );
}
