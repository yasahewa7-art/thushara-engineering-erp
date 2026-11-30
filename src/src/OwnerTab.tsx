import React from 'react';
import { TrendingUp } from 'lucide-react';
import { Coil, Invoice } from './types';

interface Props { 
  coils: Coil[];
  setCoils: React.Dispatch<React.SetStateAction<Coil[]>>;
  invoices: Invoice[];
}

export default function OwnerTab({ coils, setCoils, invoices }: Props) {
  const totalSales = invoices.filter(i => i.docType === 'INVOICE').reduce((s, i) => s + i.totalAmount, 0);
  const totalDue = invoices.filter(i => i.docType === 'INVOICE').reduce((s, i) => s + i.balanceDue, 0);
  const totalFeet = coils.reduce((s, c) => s + c.remainingLengthFt, 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <p className="text-xs text-slate-500 uppercase">Total Sales Revenue</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">Rs. {totalSales.toLocaleString()}</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <p className="text-xs text-slate-500 uppercase">Pending Balance Due</p>
          <p className="text-2xl font-bold text-red-600 mt-1">Rs. {totalDue.toLocaleString()}</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <p className="text-xs text-slate-500 uppercase">Active Coils</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">{coils.length} Rolls</p>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <p className="text-xs text-slate-500 uppercase">Total Remaining Feet</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{totalFeet.toLocaleString()} ft</p>
        </div>
      </div>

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
                  <td className="p-3">{c.originCountry} - <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded text-xs font-bold">{c.azCoating}</span></td>
                  <td className="p-3">{c.thicknessTCT}mm | {c.color}</td>
                  <td className="p-3">{c.initialWeightKg} Kg ({c.initialLengthFt} ft)</td>
                  <td className="p-3 font-bold text-emerald-700">{c.remainingLengthFt} ft</td>
                  <td className="p-3">
                    <input 
                      type="number" 
                      value={c.sellingPricePerFt} 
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
    </div>
  );
}
