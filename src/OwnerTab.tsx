import React, { useState } from 'react';
import { TrendingUp, AlertCircle, FileText, Search } from 'lucide-react';
import { Coil, Invoice } from './types';

interface Props {
  coils: Coil[];
  setCoils: React.Dispatch<React.SetStateAction<Coil[]>>;
  invoices: Invoice[];
}

export default function OwnerTab({ coils, setCoils, invoices }: Props) {
  const [searchTerm, setSearchTerm] = useState('');

  const allInvoices = invoices.filter(i => i.docType === 'INVOICE');
  const totalSales = allInvoices.reduce((s, i) => s + i.totalAmount, 0);
  const totalDue = allInvoices.reduce((s, i) => s + i.balanceDue, 0);
  const totalFeet = coils.reduce((s, c) => s + c.remainingLengthFt, 0);

  const pendingInvoices = allInvoices.filter(i => i.balanceDue > 0);
  const filteredInvoices = invoices.filter(i =>
    i.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.invoiceNo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <p className="text-xs text-slate-500 uppercase font-semibold">Total Sales Revenue</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">Rs. {totalSales.toLocaleString()}</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <p className="text-xs text-slate-500 uppercase font-semibold">Pending Balance Due</p>
          <p className="text-2xl font-bold text-red-600 mt-1">Rs. {totalDue.toLocaleString()}</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <p className="text-xs text-slate-500 uppercase font-semibold">Active Coils</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">{coils.length} Rolls</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <p className="text-xs text-slate-500 uppercase font-semibold">Total Remaining Feet</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{totalFeet.toLocaleString()} ft</p>
        </div>
      </div>

      {/* Pending Customer Balances (ණය විස්තර) */}
      {pendingInvoices.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-red-200 p-5">
          <h2 className="font-bold text-lg mb-4 flex items-center gap-2 text-red-700">
            <AlertCircle size={20} /> Pending Customer Balances (අයවිය යුතු හිඟ මුදල්)
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-red-50 border-b text-red-900">
                <tr>
                  <th className="p-3">Invoice No</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Customer Name</th>
                  <th className="p-3">Phone</th>
                  <th className="p-3 text-right">Total</th>
                  <th className="p-3 text-right">Advance</th>
                  <th className="p-3 text-right">Balance Due</th>
                </tr>
              </thead>
              <tbody>
                {pendingInvoices.map(inv => (
                  <tr key={inv.id} className="border-b hover:bg-red-50/40">
                    <td className="p-3 font-bold">{inv.invoiceNo}</td>
                    <td className="p-3">{inv.date}</td>
                    <td className="p-3 font-semibold">{inv.customerName}</td>
                    <td className="p-3">{inv.customerPhone || '-'}</td>
                    <td className="p-3 text-right">Rs. {inv.totalAmount.toLocaleString()}</td>
                    <td className="p-3 text-right text-emerald-700">Rs. {inv.advancePaid.toLocaleString()}</td>
                    <td className="p-3 text-right font-bold text-red-600">Rs. {inv.balanceDue.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {/* Master Coil Stock & Price Control */}
      <div className="bg-white rounded-xl shadow-sm border p-5">
        <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
          <TrendingUp size={20} className="text-blue-600"/> Master Coil Stock & Price Control
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="p-3">Coil Code</th>
                <th className="p-3">Origin & Grade</th>
                <th className="p-3">TCT / Color</th>
                <th className="p-3">Initial Weight</th>
                <th className="p-3">Remaining Ft</th>
                <th className="p-3">Selling Price / Ft</th>
              </tr>
            </thead>
            <tbody>
              {coils.map(c => (
                <tr key={c.id} className="border-b hover:bg-slate-50">
                  <td className="p-3 font-semibold">{c.coilCode}</td>
                  <td className="p-3">
                    {c.originCountry} - <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded text-xs font-bold">{c.azCoating}</span>
                  </td>
                  <td className="p-3">{c.thicknessTCT}mm | {c.color}</td>
                  <td className="p-3">{c.initialWeightKg} Kg ({c.initialLengthFt} ft)</td>
                  <td className="p-3 font-bold text-emerald-700">{c.remainingLengthFt} ft</td>
                  <td className="p-3">
                    <input 
                      type="number" 
                      value={c.sellingPricePerFt} 
                      onWheel={e => (e.target as HTMLInputElement).blur()}
                      onChange={e => {
                        const val = Number(e.target.value);
                        setCoils(coils.map(item => item.id === c.id ? { ...item, sellingPricePerFt: val } : item));
                      }}
                      className="border rounded px-2 py-1 w-28 font-semibold"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* All Invoices & Quotations History */}
      <div className="bg-white rounded-xl shadow-sm border p-5">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 mb-4">
          <h2 className="font-bold text-lg flex items-center gap-2">
            <FileText size={20} className="text-slate-700"/> Recent Invoices & Quotations
          </h2>
          <div className="relative w-full md:w-64">
            <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search Name or Inv No..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full border rounded-lg pl-9 pr-3 py-1.5 text-sm"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="p-3">No</th>
                <th className="p-3">Type</th>
                <th className="p-3">Date</th>
                <th className="p-3">Customer</th>
                <th className="p-3 text-right">Total (Rs.)</th>
                <th className="p-3 text-right">Balance Due</th>
              </tr>
            </thead>
            <tbody>
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-slate-400">
                    බිල්පත් වාර්තා හමු නොවීය.
                  </td>
                </tr>
              ) : (
                filteredInvoices.map(inv => (
                  <tr key={inv.id} className="border-b hover:bg-slate-50">
                    <td className="p-3 font-bold">{inv.invoiceNo}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                        inv.docType === 'INVOICE' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {inv.docType}
                      </span>
                    </td>
                    <td className="p-3">{inv.date}</td>
                    <td className="p-3 font-medium">{inv.customerName}</td>
                    <td className="p-3 text-right font-semibold">{inv.totalAmount.toLocaleString()}</td>
                    <td className={`p-3 text-right font-bold ${inv.balanceDue > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                      {inv.balanceDue.toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
