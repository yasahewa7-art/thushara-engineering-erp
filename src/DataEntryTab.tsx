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
    const created: Coil = {
      id: Date.now().toString(),
      ...newCoil,
      initialWeightKg: newCoil.weightKg,
      initialLengthFt: calc.lengthInFeet,
      remainingLengthFt: calc.lengthInFeet,
      warrantyYears: 10
    };
    setCoils([created, ...coils]);
    alert(`Coil Added! Total Length: ${calc.lengthInFeet} Feet (10 Years Warranty)`);
    setNewCoil({ ...newCoil, coilCode: `COIL-${Math.floor(1000 + Math.random() * 9000)}` });
  };

  const handleDelete = (id: string, code: string) => {
    if (window.confirm(`ඔබට ${code} තොගයෙන් ඉවත් කිරීමට (Delete) අවශ්‍ය බව විශ්වාසද?`)) {
      setCoils(coils.filter(c => c.id !== id));
    }
  };
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border">
        <h2 className="font-bold text-lg mb-4 flex items-center gap-2"><PackagePlus className="text-blue-600"/> Register Amano Coil</h2>
        <form onSubmit={handleAdd} className="space-y-3 text-sm">
          <div>
            <label className="block font-medium">Coil Batch Code</label>
            <input type="text" value={newCoil.coilCode} onChange={e => setNewCoil({...newCoil, coilCode: e.target.value})} className="w-full border rounded p-2" required />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-medium">Origin Country</label>
              <select value={newCoil.originCountry} onChange={e => setNewCoil({...newCoil, originCountry: e.target.value as any})} className="w-full border rounded p-2">
                <option>Korea</option><option>Australia</option><option>Vietnam</option>
                <option>China</option><option>India</option><option>Japan</option>
              </select>
            </div>
            <div>
              <label className="block font-medium">AZ Coating</label>
              <select value={newCoil.azCoating} onChange={e => setNewCoil({...newCoil, azCoating: e.target.value as any})} className="w-full border rounded p-2">
                <option>AZ70</option><option>AZ100</option><option>AZ150</option><option>AZ200</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-medium">Thickness (TCT mm)</label>
              <select value={newCoil.thicknessTCT} onChange={e => setNewCoil({...newCoil, thicknessTCT: Number(e.target.value)})} className="w-full border rounded p-2">
                <option value={0.35}>0.35 mm</option><option value={0.42}>0.42 mm</option>
                <option value={0.47}>0.47 mm</option><option value={0.50}>0.50 mm</option>
              </select>
            </div>
            <div>
              <label className="block font-medium">Color</label>
              <input type="text" value={newCoil.color} onChange={e => setNewCoil({...newCoil, color: e.target.value})} className="w-full border rounded p-2" required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-medium">Net Weight (Kg)</label>
              <input type="number" value={newCoil.weightKg} onChange={e => setNewCoil({...newCoil, weightKg: Number(e.target.value)})} className="w-full border rounded p-2 font-bold" required />
            </div>
            <div>
              <label className="block font-medium">Selling Price / Ft</label>
              <input type="number" value={newCoil.sellingPricePerFt} onChange={e => setNewCoil({...newCoil, sellingPricePerFt: Number(e.target.value)})} className="w-full border rounded p-2" required />
            </div>
          </div>
          <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
            <p className="text-xs text-blue-800 font-semibold">Auto-Calculated Output:</p>
            <p className="text-lg font-bold text-blue-900">{calc.lengthInFeet} Total Feet</p>
            <p className="text-xs text-blue-700">Warranty: 10 Years & 6 Months Service</p>
          </div>
          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg">Add Coil to Stock</button>
        </form>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border lg:col-span-2">
        <h2 className="font-bold text-lg mb-4">Current Factory Coil Stock</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="p-2.5">Code</th>
                <th className="p-2.5">Spec</th>
                <th className="p-2.5">Weight</th>
                <th className="p-2.5">Available Ft</th>
                <th className="p-2.5 text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {coils.map(c => {
                const isLowStock = c.remainingLengthFt < 100;
                return (
                  <tr key={c.id} className={`border-b ${isLowStock ? 'bg-red-50' : ''}`}>
                    <td className="p-2.5 font-semibold">{c.coilCode}</td>
                    <td className="p-2.5">{c.originCountry} {c.azCoating} ({c.thicknessTCT}mm) - {c.color}</td>
                    <td className="p-2.5">{c.initialWeightKg} Kg</td>
                    <td className={`p-2.5 font-bold ${isLowStock ? 'text-red-600' : 'text-emerald-600'}`}>
                      <div className="flex items-center gap-1">
                        {isLowStock && <AlertTriangle size={15} className="text-red-600" />}
                        {c.remainingLengthFt} ft
                      </div>
                    </td>
                    <td className="p-2.5 text-center">
                      <button
                        onClick={() => handleDelete(c.id, c.coilCode)}
                        className="text-red-500 hover:text-red-700 p-1 rounded"
                        title="Delete Coil"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
