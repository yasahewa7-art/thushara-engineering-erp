import React, { useState } from 'react';
import { PackagePlus, Trash2, AlertTriangle } from 'lucide-react';
import { Coil, calculateCoilSpecs } from './types';

interface Props {
  coils: Coil[];
  setCoils: React.Dispatch<React.SetStateAction<Coil[]>>;
}

export default function DataEntryTab({ coils, setCoils }: Props) {
  const [newCoil, setNewCoil] = useState({
    coilCode: `COIL-${Math.floor(1000 + Math.random() * 9000)}`,
    originCountry: 'Korea' as Coil['originCountry'],
    azCoating: 'AZ150' as Coil['azCoating'],
    thicknessTCT: 0.47,
    widthMm: 1000,
    color: 'Blue',
    weightKg: 1000,
    costPerKg: 600,
    sellingPricePerFt: 880
  });

  const calc = calculateCoilSpecs(
    newCoil.originCountry, newCoil.azCoating, newCoil.thicknessTCT, newCoil.widthMm, newCoil.weightKg
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const isDuplicate = coils.some(c => c.coilCode.toLowerCase() === newCoil.coilCode.trim().toLowerCase());
    if (isDuplicate) {
      alert(`"${newCoil.coilCode}" කාණ්ඩ අංකය දැනටමත් තොගයේ ඇත! කරුණාකර වෙනත් අංකයක් යොදන්න.`);
      return;
    }

    const created: Coil = {
      id: Date.now().toString(),
      ...newCoil,
      coilCode: newCoil.coilCode.trim().toUpperCase(),
      initialWeightKg: newCoil.weightKg,
      initialLengthFt: calc.lengthInFeet,
      remainingLengthFt: calc.lengthInFeet,
      warrantyYears: 10
    };
    
    setCoils([created, ...coils]);
    alert(`නව Coil තොගය සාර්ථකව ඇතුළත් කරන ලදී! මුළු දිග: අඩි ${calc.lengthInFeet} (වසර 10ක වගකීම)`);
    setNewCoil({ ...newCoil, coilCode: `COIL-${Math.floor(1000 + Math.random() * 9000)}` });
  };

  const handleDelete = (id: string, code: string) => {
    if (window.confirm(`ඔබට ${code} තොගයෙන් ඉවත් කිරීමට (Delete) අවශ්‍ය බව විශ්වාසද?`)) {
      setCoils(coils.filter(c => c.id !== id));
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h2 className="font-bold text-lg mb-5 flex items-center gap-2 text-slate-800 border-b pb-3">
          <PackagePlus className="text-blue-600" size={20} /> නව Amano Coil තොගයක් ඇතුළත් කිරීම
        </h2>
        <form onSubmit={handleAdd} className="space-y-4 text-sm">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">කාණ්ඩ අංකය (Coil Batch Code)</label>
            <input type="text" value={newCoil.coilCode} onChange={e => setNewCoil({...newCoil, coilCode: e.target.value})} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm font-semibold" required />
          </div>

          <div className="grid grid-cols-2 gap-3 items-end">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">ආනයනික රට (Origin)</label>
              <select value={newCoil.originCountry} onChange={e => setNewCoil({...newCoil, originCountry: e.target.value as any})} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm bg-white">
                <option value="Korea">දකුණු කොරියාව (Korea)</option>
                <option value="Australia">ඕස්ට්‍රේලියාව (Australia)</option>
                <option value="Vietnam">වියට්නාමය (Vietnam)</option>
                <option value="China">චීනය (China)</option>
                <option value="India">ඉන්දියාව (India)</option>
                <option value="Japan">ජපානය (Japan)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">AZ ආලේපනය (Coating)</label>
              <select value={newCoil.azCoating} onChange={e => setNewCoil({...newCoil, azCoating: e.target.value as any})} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm bg-white">
                <option>AZ70</option><option>AZ100</option><option>AZ150</option><option>AZ200</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 items-end">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">ඝනකම (Thickness TCT)</label>
              <select value={newCoil.thicknessTCT} onChange={e => setNewCoil({...newCoil, thicknessTCT: Number(e.target.value)})} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm bg-white">
                <option value={0.35}>0.35 mm</option><option value={0.42}>0.42 mm</option>
                <option value={0.47}>0.47 mm</option><option value={0.50}>0.50 mm</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">වර්ණය (Color)</label>
              <input type="text" value={newCoil.color} onChange={e => setNewCoil({...newCoil, color: e.target.value})} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm" required />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 items-end">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">ශුද්ධ බර (Net Weight Kg)</label>
              <input type="number" min="1" value={newCoil.weightKg} onChange={e => setNewCoil({...newCoil, weightKg: Number(e.target.value)})} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm font-bold text-right" required />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">අඩියක විකුණුම් මිල (Rs/Ft)</label>
              <input type="number" min="1" value={newCoil.sellingPricePerFt} onChange={e => setNewCoil({...newCoil, sellingPricePerFt: Number(e.target.value)})} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm font-bold text-right" required />
            </div>
          </div>

          <div className="bg-blue-50 p-3.5 rounded-lg border border-blue-200 space-y-1">
            <p className="text-xs text-blue-800 font-semibold">ස්වයංක්‍රීය ගණනය කිරීම (Auto-Calculated):</p>
            <p className="text-lg font-bold text-blue-900">මුළු දිග: අඩි {calc.lengthInFeet}</p>
            <p className="text-xs text-blue-700">වගකීම: වසර 10ක වගකීම් සහතිකය හා මාස 6ක සේවා කාලය</p>
          </div>

          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition shadow-sm">
            තොගයට ඇතුළත් කරන්න (Add to Stock)
          </button>
        </form>
      </div>
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 lg:col-span-2">
        <div className="flex justify-between items-center mb-4 border-b pb-3">
          <h2 className="font-bold text-lg text-slate-800">දැනට කර්මාන්තශාලාවේ ඇති Coil තොග</h2>
          <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-semibold">
            මුළු රෝල් ගණන: {coils.length}
          </span>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead className="bg-slate-50 border-b text-slate-700">
              <tr>
                <th className="p-3 font-semibold">කේතය (Code)</th>
                <th className="p-3 font-semibold">විස්තරය (Spec)</th>
                <th className="p-3 font-semibold text-right">බර (Weight)</th>
                <th className="p-3 font-semibold text-right">ඉතිරි අඩි (Available Ft)</th>
                <th className="p-3 font-semibold text-center">ක්‍රියාව (Action)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {coils.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-slate-400">දැනට තොග කිසිවක් ඇතුළත් කර නොමැත.</td>
                </tr>
              ) : (
                coils.map(c => {
                  const isLowStock = c.remainingLengthFt < 100;
                  return (
                    <tr key={c.id} className={`hover:bg-slate-50/80 transition ${isLowStock ? 'bg-red-50/70' : ''}`}>
                      <td className="p-3 font-semibold text-slate-800 whitespace-nowrap">{c.coilCode}</td>
                      <td className="p-3 text-slate-600">{c.originCountry} {c.azCoating} ({c.thicknessTCT}mm) - {c.color}</td>
                      <td className="p-3 text-right font-medium text-slate-700 whitespace-nowrap">{c.initialWeightKg} Kg</td>
                      <td className={`p-3 font-bold text-right whitespace-nowrap ${isLowStock ? 'text-red-600' : 'text-emerald-600'}`}>
                        <div className="flex items-center justify-end gap-1.5">
                          {isLowStock && <AlertTriangle size={15} className="text-red-600" />}
                          <span>අඩි {c.remainingLengthFt}</span>
                        </div>
                      </td>
                      <td className="p-3 text-center">
                        <button
                          onClick={() => handleDelete(c.id, c.coilCode)}
                          className="text-red-500 hover:text-red-700 p-1.5 rounded-lg hover:bg-red-50 transition"
                          title="ඉවත් කරන්න (Delete)"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
