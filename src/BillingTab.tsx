import React, { useState } from 'react';
import { Receipt, Plus, Trash2, CheckCircle, Printer } from 'lucide-react';
import { Coil, Invoice, InvoiceItem } from './types';

interface Props {
  coils: Coil[];
  setCoils: React.Dispatch<React.SetStateAction<Coil[]>>;
  invoices: Invoice[];
  setInvoices: React.Dispatch<React.SetStateAction<Invoice[]>>;
}

export default function BillingTab({ coils, setCoils, invoices, setInvoices }: Props) {
  const [docType, setDocType] = useState<'QUOTATION' | 'INVOICE'>('INVOICE');
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [selectedCoilId, setSelectedCoilId] = useState(coils[0]?.id || '');
  const [sheetLength, setSheetLength] = useState(12);
  const [sheetQty, setSheetQty] = useState(10);
  const [cart, setCart] = useState<InvoiceItem[]>([]);
  const [advancePaid, setAdvancePaid] = useState(0);
  const [printInv, setPrintInv] = useState<Invoice | null>(null);

  const addToCart = () => {
    const coil = coils.find(c => c.id === selectedCoilId);
    if (!coil) return;
    const totalFt = Number((sheetLength * sheetQty).toFixed(2));
    if (docType === 'INVOICE' && totalFt > coil.remainingLengthFt) {
      alert(`Insufficient Stock! Only ${coil.remainingLengthFt} ft remaining.`);
      return;
    }
    const item: InvoiceItem = {
      id: Date.now().toString(),
      coilId: coil.id,
      description: `${coil.originCountry} ${coil.azCoating} (${coil.thicknessTCT}mm) - ${coil.color} [${coil.warrantyYears}Y]`,
      lengthPerSheetFt: sheetLength,
      quantity: sheetQty,
      totalFeet: totalFt,
      unitPricePerFt: coil.sellingPricePerFt,
      subtotal: Number((totalFt * coil.sellingPricePerFt).toFixed(2))
    };
    setCart([...cart, item]);
  };

  const finalizeBill = () => {
    if (!custName || cart.length === 0) return alert('Enter customer name & items!');
    const totalAmount = cart.reduce((s, i) => s + i.subtotal, 0);
    const inv: Invoice = {
      id: Date.now().toString(),
      invoiceNo: `${docType === 'INVOICE' ? 'INV' : 'QTN'}-${1000 + invoices.length + 1}`,
      docType, customerName: custName, customerPhone: custPhone,
      items: cart, totalAmount, advancePaid,
      balanceDue: totalAmount - advancePaid,
      date: new Date().toLocaleDateString()
    };

    if (docType === 'INVOICE') {
      setCoils(coils.map(c => {
        const used = cart.filter(i => i.coilId === c.id).reduce((s, i) => s + i.totalFeet, 0);
        return { ...c, remainingLengthFt: Number((c.remainingLengthFt - used).toFixed(2)) };
      }));
    }
    setInvoices([inv, ...invoices]);
    setPrintInv(inv);
    setCart([]); setCustName(''); setCustPhone(''); setAdvancePaid(0);
  };

  if (printInv) {
    return (
      <div className="p-8 max-w-3xl mx-auto bg-white shadow-lg border">
        <div className="flex justify-between border-b pb-4">
          <div>
            <h1 className="text-2xl font-bold">THUSHARA ENGINEERING</h1>
            <p className="text-xs font-bold text-blue-700">TUSKER ROOFING & STEEL SOLUTIONS - MATARA</p>
          </div>
          <div className="text-right">
            <span className="px-2 py-1 bg-slate-900 text-white text-xs font-bold rounded">{printInv.docType}</span>
            <p className="font-bold mt-1">{printInv.invoiceNo} | {printInv.date}</p>
          </div>
        </div>
        <p className="my-3 text-sm"><strong>Customer:</strong> {printInv.customerName} ({printInv.customerPhone})</p>
        <table className="w-full text-sm border-collapse border my-4">
          <thead className="bg-slate-100">
            <tr><th className="border p-2 text-left">Material</th><th className="border p-2">Size x Qty</th><th className="border p-2">Total Ft</th><th className="border p-2 text-right">Amount</th></tr>
          </thead>
          <tbody>
            {printInv.items.map(i => (
              <tr key={i.id}>
                <td className="border p-2">{i.description}</td>
                <td className="border p-2 text-center">{i.lengthPerSheetFt}ft x {i.quantity}</td>
                <td className="border p-2 text-center">{i.totalFeet}</td>
                <td className="border p-2 text-right">Rs. {i.subtotal.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="text-right text-sm space-y-1">
          <p>Total: <strong>Rs. {printInv.totalAmount.toLocaleString()}</strong></p>
          <p className="text-green-700">Advance: Rs. {printInv.advancePaid.toLocaleString()}</p>
          <p className="text-red-600 font-bold text-base">Balance Due: Rs. {printInv.balanceDue.toLocaleString()}</p>
        </div>
        <div className="mt-6 flex gap-3 print:hidden">
          <button onClick={() => window.print()} className="px-4 py-2 bg-blue-600 text-white rounded flex items-center gap-2"><Printer size={16}/> Print</button>
          <button onClick={() => setPrintInv(null)} className="px-4 py-2 bg-slate-200 rounded">Back</button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border lg:col-span-2 space-y-4">
        <div className="flex justify-between items-center border-b pb-3">
          <h2 className="font-bold text-lg flex items-center gap-2"><Receipt className="text-blue-600"/> Billing POS</h2>
          <div className="flex gap-2">
            <button onClick={() => setDocType('INVOICE')} className={`px-3 py-1 rounded text-xs font-bold ${docType === 'INVOICE' ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}>INVOICE</button>
            <button onClick={() => setDocType('QUOTATION')} className={`px-3 py-1 rounded text-xs font-bold ${docType === 'QUOTATION' ? 'bg-amber-600 text-white' : 'bg-slate-100'}`}>QUOTATION</button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <input type="text" placeholder="Customer Name *" value={custName} onChange={e => setCustName(e.target.value)} className="border rounded p-2" />
          <input type="text" placeholder="Phone Number" value={custPhone} onChange={e => setCustPhone(e.target.value)} className="border rounded p-2" />
        </div>
        <div className="bg-slate-50 p-4 rounded-lg border space-y-3 text-sm">
          <select value={selectedCoilId} onChange={e => setSelectedCoilId(e.target.value)} className="w-full border rounded p-2 bg-white">
            {coils.map(c => (
              <option key={c.id} value={c.id}>{c.coilCode} | {c.originCountry} {c.azCoating} ({c.thicknessTCT}mm) - {c.color} [Avl: {c.remainingLengthFt}ft | Rs.{c.sellingPricePerFt}/ft]</option>
            ))}
          </select>
          <div className="grid grid-cols-3 gap-3">
            <input type="number" value={sheetLength} onChange={e => setSheetLength(Number(e.target.value))} placeholder="Length (ft)" className="border rounded p-2 bg-white" />
            <input type="number" value={sheetQty} onChange={e => setSheetQty(Number(e.target.value))} placeholder="Qty" className="border rounded p-2 bg-white" />
            <button onClick={addToCart} className="bg-slate-900 text-white rounded flex items-center justify-center gap-1"><Plus size={16}/> Add</button>
          </div>
        </div>
        <table className="w-full text-sm border">
          <thead className="bg-slate-100"><tr><th className="p-2 text-left">Item</th><th className="p-2">Total Ft</th><th className="p-2 text-right">Amount</th><th className="p-2"></th></tr></thead>
          <tbody>
            {cart.map(i => (
              <tr key={i.id} className="border-t">
                <td className="p-2">{i.description} ({i.lengthPerSheetFt}ft x {i.quantity})</td>
                <td className="p-2 text-center font-bold">{i.totalFeet}</td>
                <td className="p-2 text-right font-bold">Rs. {i.subtotal.toLocaleString()}</td>
                <td className="p-2 text-center"><button onClick={() => setCart(cart.filter(x => x.id !== i.id))} className="text-red-500"><Trash2 size={16}/></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border space-y-4">
        <h3 className="font-bold text-lg border-b pb-2">Summary</h3>
        <div className="flex justify-between text-lg font-bold"><span>Total:</span><span>Rs. {cart.reduce((s, i) => s + i.subtotal, 0).toLocaleString()}</span></div>
        <div>
          <label className="block text-xs font-medium">Advance Paid (Rs.)</label>
          <input type="number" value={advancePaid} onChange={e => setAdvancePaid(Number(e.target.value))} className="w-full border rounded p-2 font-bold text-green-700" />
        </div>
        <div className="flex justify-between text-red-600 font-bold border-t pt-2">
          <span>Balance Due:</span><span>Rs. {(cart.reduce((s, i) => s + i.subtotal, 0) - advancePaid).toLocaleString()}</span>
        </div>
        <button onClick={finalizeBill} className="w-full bg-emerald-600 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2"><CheckCircle size={18}/> Complete & Print</button>
      </div>
    </div>
  );
}
import React, { useState, useEffect } from 'react';
import { Shield, LogOut, Layers, Download } from 'lucide-react';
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
