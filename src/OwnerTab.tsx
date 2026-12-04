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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
          <p className="text-xs text-slate-500 font-semibold">මුළු විකුණුම් ආදායම (Total Sales)</p>
          <p className="text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">රු. {totalSales.toLocaleString()}</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
          <p className="text-xs text-slate-500 font-semibold">අයවිය යුතු හිඟ මුදල් (Balance Due)</p>
          <p className="text-2xl font-bold text-red-600 mt-1.5 tabular-nums">රු. {totalDue.toLocaleString()}</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
          <p className="text-xs text-slate-500 font-semibold">දැනට ඇති Coil රෝල් ගණන</p>
          <p className="text-2xl font-bold text-blue-600 mt-1.5 tabular-nums">රෝල් {coils.length}</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
          <p className="text-xs text-slate-500 font-semibold">ඉතිරිව ඇති මුළු අඩි ප්‍රමාණය</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1.5 tabular-nums">අඩි {totalFeet.toLocaleString()}</p>
        </div>
      </div>

      {pendingInvoices.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-red-200 p-5">
          <h2 className="font-bold text-lg mb-4 flex items-center gap-2 text-red-700">
            <AlertCircle size={20} /> පාරිභෝගිකයන්ගෙන් අයවිය යුතු හිඟ මුදල් (Pending Balances)
          </h2>
          <div className="overflow-x-auto border border-red-100 rounded-lg">
            <table className="w-full text-sm text-left">
              <thead className="bg-red-50 border-b border-red-200 text-red-900 text-xs uppercase">
                <tr>
                  <th className="p-3 whitespace-nowrap">බිල්පත් අංකය</th>
                  <th className="p-3 whitespace-nowrap">දිනය</th>
                  <th className="p-3">පාරිභෝගිකයාගේ නම</th>
                  <th className="p-3 whitespace-nowrap">දුරකථන අංකය</th>
                  <th className="p-3 text-right whitespace-nowrap">මුළු මුදල</th>
                  <th className="p-3 text-right whitespace-nowrap">අත්තිකාරම්</th>
                  <th className="p-3 text-right whitespace-nowrap">ගෙවීමට ඇති ශේෂය</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-red-100">
                {pendingInvoices.map(inv => (
                  <tr key={inv.id} className="hover:bg-red-50/40">
                    <td className="p-3 font-bold tabular-nums whitespace-nowrap">{inv.invoiceNo}</td>
                    <td className="p-3 tabular-nums whitespace-nowrap">{inv.date}</td>
                    <td className="p-3 font-semibold">{inv.customerName}</td>
                    <td className="p-3 tabular-nums whitespace-nowrap">{inv.customerPhone || '-'}</td>
                    <td className="p-3 text-right tabular-nums whitespace-nowrap">රු. {inv.totalAmount.toLocaleString()}</td>
                    <td className="p-3 text-right text-emerald-700 tabular-nums whitespace-nowrap">රු. {inv.advancePaid.toLocaleString()}</td>
                    <td className="p-3 text-right font-bold text-red-600 tabular-nums whitespace-nowrap">රු. {inv.balanceDue.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
        <h2 className="font-bold text-lg text-slate-800 mb-4 flex items-center gap-2">
          <TrendingUp size={20} className="text-blue-600" /> ප්‍රධාන Coil තොග සහ මිල පාලනය (Stock & Price Control)
        </h2>
        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs uppercase">
              <tr>
                <th className="p-3 whitespace-nowrap">Coil කේතය</th>
                <th className="p-3 whitespace-nowrap">රට සහ වර්ගය</th>
                <th className="p-3 whitespace-nowrap">ඝනකම / වර්ණය</th>
                <th className="p-3 text-right whitespace-nowrap">ආරම්භක බර (බර/දිග)</th>
                <th className="p-3 text-right whitespace-nowrap">ඉතිරි අඩි ප්‍රමාණය</th>
                <th className="p-3 text-right whitespace-nowrap">අඩියක විකුණුම් මිල (රු.)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {coils.map(c => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="p-3 font-semibold whitespace-nowrap">{c.coilCode}</td>
                  <td className="p-3 whitespace-nowrap">
                    {c.originCountry} - <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded text-xs font-bold">{c.azCoating}</span>
                  </td>
                  <td className="p-3 whitespace-nowrap">{c.thicknessTCT}mm | {c.color}</td>
                  <td className="p-3 text-right tabular-nums whitespace-nowrap">{c.initialWeightKg} Kg (අඩි {c.initialLengthFt})</td>
                  <td className="p-3 text-right font-bold text-emerald-700 tabular-nums whitespace-nowrap">අඩි {c.remainingLengthFt}</td>
                  <td className="p-3 text-right">
                    <input
                      type="number"
                      value={c.sellingPricePerFt}
                      onWheel={e => (e.target as HTMLInputElement).blur()}
                      onChange={e => {
                        const val = Number(e.target.value);
                        setCoils(coils.map(item => item.id === c.id ? { ...item, sellingPricePerFt: val } : item));
                      }}
                      className="border border-slate-300 rounded-lg px-2.5 py-1.5 w-28 text-right font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 mb-4">
          <h2 className="font-bold text-lg text-slate-800 flex items-center gap-2">
            <FileText size={20} className="text-slate-700" /> මෑතකදී නිකුත් කළ බිල්පත් සහ මිල ගණන් (Invoices & Quotations)
          </h2>
          <div className="relative w-full md:w-72">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="නම හෝ බිල් අංකය සොයන්න..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full h-[38px] border border-slate-300 rounded-lg pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs uppercase">
              <tr>
                <th className="p-3 whitespace-nowrap">අංකය</th>
                <th className="p-3 whitespace-nowrap">වර්ගය</th>
                <th className="p-3 whitespace-nowrap">දිනය</th>
                <th className="p-3">පාරිභෝගිකයා</th>
                <th className="p-3 text-right whitespace-nowrap">මුළු මුදල (රු.)</th>
                <th className="p-3 text-right whitespace-nowrap">හිඟ ශේෂය (රු.)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">
                    බිල්පත් වාර්තා හමු නොවීය.
                  </td>
                </tr>
              ) : (
                filteredInvoices.map(inv => (
                  <tr key={inv.id} className="hover:bg-slate-50">
                    <td className="p-3 font-bold tabular-nums whitespace-nowrap">{inv.invoiceNo}</td>
                    <td className="p-3 whitespace-nowrap">
                      <span className={`px-2.5 py-0.5 rounded text-xs font-bold ${
                        inv.docType === 'INVOICE' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {inv.docType === 'INVOICE' ? 'බිල්පතක් (INVOICE)' : 'මිල ගණන් (QUOTATION)'}
                      </span>
                    </td>
                    <td className="p-3 tabular-nums whitespace-nowrap">{inv.date}</td>
                    <td className="p-3 font-medium">{inv.customerName}</td>
                    <td className="p-3 text-right font-semibold tabular-nums whitespace-nowrap">{inv.totalAmount.toLocaleString()}</td>
                    <td className={`p-3 text-right font-bold tabular-nums whitespace-nowrap ${inv.balanceDue > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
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
