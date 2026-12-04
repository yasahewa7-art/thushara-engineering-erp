import React, { useState } from 'react';
import { Receipt, Plus, Trash2, CheckCircle, Printer } from 'lucide-react';
import { Coil, Invoice, InvoiceItem } from './types';
import {
  SHEET_ITEMS,
  WIDTH_OPTIONS,
  MATERIAL_PRICES,
  ACCESSORY_ITEMS,
} from './priceList';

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
  const [custAddress, setCustAddress] = useState('');
  const [dNo, setDNo] = useState('');

  const [itemMode, setItemMode] = useState<'SHEET' | 'ACCESSORY' | 'COIL'>('SHEET');

  const [selectedSheet, setSelectedSheet] = useState(SHEET_ITEMS[0]);
  const [selectedMaterial, setSelectedMaterial] = useState(MATERIAL_PRICES[0].id);
  const [selectedWidth, setSelectedWidth] = useState(WIDTH_OPTIONS[2]);
  const [hasCuttingCharge, setHasCuttingCharge] = useState(false);

  const [selectedAccessory, setSelectedAccessory] = useState(ACCESSORY_ITEMS[0].id);
  const [selectedCoilId, setSelectedCoilId] = useState(coils[0]?.id || '');

  const [sheetLength, setSheetLength] = useState(10);
  const [sheetQty, setSheetQty] = useState(1);
  const [isReturned, setIsReturned] = useState(false);

  const [cart, setCart] = useState<InvoiceItem[]>([]);
  const [advancePaid, setAdvancePaid] = useState(0);
  const [printInv, setPrintInv] = useState<(Invoice & { address?: string; dNo?: string }) | null>(null);

  const getCurrentUnitPrice = () => {
    if (itemMode === 'SHEET') {
      const mat = MATERIAL_PRICES.find((m) => m.id === selectedMaterial);
      const base = mat ? mat.prices[selectedWidth] || 0 : 0;
      return hasCuttingCharge ? base + 10 : base;
    }
    if (itemMode === 'ACCESSORY') {
      const acc = ACCESSORY_ITEMS.find((a) => a.id === selectedAccessory);
      return acc ? acc.price : 0;
    }
    const coil = coils.find((c) => c.id === selectedCoilId);
    return coil ? coil.sellingPricePerFt : 0;
  };

  const addToCart = () => {
    if ((itemMode !== 'ACCESSORY' && sheetLength <= 0) || sheetQty <= 0) {
      alert('කරුණාකර නිවැරදි දිග හෝ ප්‍රමාණය ඇතුළත් කරන්න.');
      return;
    }

    const uPrice = getCurrentUnitPrice();
    let description = '';
    let coilIdToUse = 'CATALOG-ITEM';
    let totalFt = 0;

    if (itemMode === 'SHEET') {
      const mat = MATERIAL_PRICES.find((m) => m.id === selectedMaterial);
      totalFt = Number((sheetLength * sheetQty).toFixed(2));
      description = `${selectedSheet} - ${mat?.name} [පළල: ${selectedWidth}]${hasCuttingCharge ? ' (කැප්වම් +10)' : ''}`;
    } else if (itemMode === 'ACCESSORY') {
      const acc = ACCESSORY_ITEMS.find((a) => a.id === selectedAccessory);
      if (!acc) return;
      totalFt = sheetQty;
      description = `${acc.name} (${acc.unit})`;
    } else {
      const coil = coils.find((c) => c.id === selectedCoilId);
      if (!coil) return;
      coilIdToUse = coil.id;
      totalFt = Number((sheetLength * sheetQty).toFixed(2));
      if (docType === 'INVOICE' && !isReturned && totalFt > coil.remainingLengthFt) {
        alert(`තොග ප්‍රමාණවත් නොවේ! ඉතිරිව ඇත්තේ අඩි ${coil.remainingLengthFt} ක් පමණි.`);
        return;
      }
      description = `${coil.originCountry} ${coil.azCoating} (${coil.thicknessTCT}mm) - ${coil.color} [වසර 10 වගකීම]`;
    }

    const rawSubtotal = Number((totalFt * uPrice).toFixed(2));
    const finalSubtotal = isReturned ? -rawSubtotal : rawSubtotal;

    const item: InvoiceItem = {
      id: Date.now().toString(),
      coilId: coilIdToUse,
      description: isReturned ? `[ආපසු භාරදීම / RETURNED] ${description}` : description,
      lengthPerSheetFt: itemMode === 'ACCESSORY' ? 1 : sheetLength,
      quantity: sheetQty,
      totalFeet: totalFt,
      unitPricePerFt: uPrice,
      subtotal: finalSubtotal,
    };

    setCart([...cart, item]);
    setIsReturned(false);
  };

  const finalizeBill = () => {
    if (!custName.trim() || cart.length === 0) {
      return alert('කරුණාකර පාරිභෝගිකයාගේ නම සහ භාණ්ඩ ඇතුළත් කරන්න!');
    }
    const totalAmount = cart.reduce((s, i) => s + i.subtotal, 0);
    const inv: Invoice = {
      id: Date.now().toString(),
      invoiceNo: `${docType === 'INVOICE' ? 'INV' : 'QTN'}-${13218 + invoices.length + 1}`,
      docType,
      customerName: custName,
      customerPhone: custPhone,
      items: cart,
      totalAmount,
      advancePaid,
      balanceDue: totalAmount - advancePaid,
      date: new Date().toLocaleDateString('en-GB'),
    };

    if (docType === 'INVOICE') {
      setCoils(
        coils.map((c) => {
          const used = cart
            .filter((i) => i.coilId === c.id && i.subtotal > 0)
            .reduce((s, i) => s + i.totalFeet, 0);
          return { ...c, remainingLengthFt: Number((c.remainingLengthFt - used).toFixed(2)) };
        })
      );
    }

    setInvoices([inv, ...invoices]);
    setPrintInv({ ...inv, address: custAddress, dNo });
    setCart([]);
    setCustName('');
    setCustPhone('');
    setCustAddress('');
    setDNo('');
    setAdvancePaid(0);
  };
  if (printInv) {
    return (
      <div className="p-8 max-w-3xl mx-auto bg-white shadow-lg border border-slate-300 text-black print:shadow-none print:border-none print:p-2">
        <div className="flex justify-between items-start border-b-2 border-black pb-4 gap-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-wide leading-tight">
              තුෂාර ඉංජිනියරින් (THUSHARA ENGINEERING)
            </h1>
            <p className="text-xs font-bold text-blue-800 mt-0.5">
              TUSKER ROOFING - සෙවිලි තහඩු සහ වැහි පීලි විශේෂඥයෝ
            </p>
            <p className="text-xs text-slate-700 mt-1">
              නො. 25, මුත්තෙට්ටුව, වේරදූව, මාතර. | දු.ක: 071 4305678 / 071 8717770
            </p>
          </div>
          <div className="text-right shrink-0">
            <span className="inline-block px-3 py-1 bg-black text-white text-xs font-bold uppercase tracking-wider">
              {printInv.docType === 'INVOICE' ? 'විකුණුම් බිල්පත (INVOICE)' : 'මිල ගණන් (QUOTATION)'}
            </span>
            <p className="font-bold text-base mt-2 tabular-nums">අංකය (No): {printInv.invoiceNo}</p>
            {printInv.dNo && <p className="text-xs font-semibold tabular-nums">D. No: {printInv.dNo}</p>}
            <p className="text-xs mt-1 tabular-nums">දිනය: {printInv.date}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 my-4 text-sm border-b border-slate-300 pb-3">
          <div className="space-y-1">
            <p><strong>පාරිභෝගිකයා:</strong> {printInv.customerName}</p>
            <p><strong>ලිපිනය:</strong> {printInv.address || 'මාතර'}</p>
          </div>
          <div className="text-right space-y-1">
            <p className="tabular-nums"><strong>දුරකථන:</strong> {printInv.customerPhone || '-'}</p>
          </div>
        </div>

        <table className="w-full text-sm border-collapse border border-black my-4">
          <thead className="bg-slate-100">
            <tr>
              <th className="border border-black p-2 text-left">භාණ්ඩය සහ විස්තරය</th>
              <th className="border border-black p-2 text-center whitespace-nowrap">දිග x ප්‍රමාණය</th>
              <th className="border border-black p-2 text-center whitespace-nowrap">මුළු අඩි/ගණන</th>
              <th className="border border-black p-2 text-right whitespace-nowrap">ඒකක මිල</th>
              <th className="border border-black p-2 text-right whitespace-nowrap">මුදල (රු.)</th>
            </tr>
          </thead>
          <tbody>
            {printInv.items.map((i) => (
              <tr key={i.id} className={i.subtotal < 0 ? 'text-red-700 font-medium' : ''}>
                <td className="border border-black p-2">{i.description}</td>
                <td className="border border-black p-2 text-center tabular-nums whitespace-nowrap">
                  {i.lengthPerSheetFt > 1 ? `අඩි ${i.lengthPerSheetFt} x ${i.quantity}` : `${i.quantity} ක්`}
                </td>
                <td className="border border-black p-2 text-center tabular-nums">{i.totalFeet}</td>
                <td className="border border-black p-2 text-right tabular-nums">{i.unitPricePerFt.toFixed(2)}</td>
                <td className="border border-black p-2 text-right font-semibold tabular-nums">
                  {i.subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-between items-start mt-4 gap-6">
          <div className="text-xs text-slate-700 space-y-1 max-w-sm">
            <p className="font-bold text-black">චෙක්පත් "M. A. Chaminda Thushara" නමට ලිවිය යුතුය.</p>
            <p>• වසර 10ක වගකීම් සහතිකය හා මාස 6ක සේවා කාලය (Tusker Roofing)</p>
            <p>• පාරිභෝගික සේවා (Customer Care): <strong>071-6805289</strong></p>
          </div>
          <div className="text-right text-sm space-y-1.5 min-w-[230px] tabular-nums">
            <p className="flex justify-between">
              <span>මුළු මුදල:</span>
              <strong>රු. {printInv.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</strong>
            </p>
            <p className="flex justify-between text-green-700">
              <span>අත්තිකාරම් ගෙවූ මුදල:</span>
              <span>රු. {printInv.advancePaid.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
            </p>
            <p className="flex justify-between text-red-600 font-bold text-base border-t border-black pt-1.5">
              <span>ගෙවීමට ඇති ශේෂය:</span>
              <span>රු. {printInv.balanceDue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
            </p>
          </div>
        </div>

        <div className="mt-12 pt-4 flex justify-between text-xs text-slate-700">
          <div>_________________________<br />පරීක්ෂා කළේ (Checked by)</div>
          <div className="text-right">_________________________<br />බලයලත් අත්සන (Signature)</div>
        </div>

        <div className="mt-8 flex gap-3 print:hidden">
          <button
            onClick={() => window.print()}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg flex items-center gap-2 transition"
          >
            <Printer size={18} /> බිල්පත මුද්‍රණය කරන්න (Print)
          </button>
          <button
            onClick={() => setPrintInv(null)}
            className="px-5 py-2.5 bg-slate-200 hover:bg-slate-300 font-semibold rounded-lg transition"
          >
            නව බිල්පතක් / ආපසු
          </button>
        </div>
      </div>
    );
  }
  const totalAmount = cart.reduce((s, i) => s + i.subtotal, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 lg:col-span-2 space-y-5">
        <div className="flex flex-wrap justify-between items-center gap-3 border-b border-slate-200 pb-3">
          <h2 className="font-bold text-lg text-slate-800 flex items-center gap-2">
            <Receipt className="text-blue-600" /> බිල්පත් සෑදීම (Billing POS)
          </h2>
          <div className="flex gap-2">
            <button
              onClick={() => setDocType('INVOICE')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                docType === 'INVOICE' ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              විකුණුම් බිල්පත (INVOICE)
            </button>
            <button
              onClick={() => setDocType('QUOTATION')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                docType === 'QUOTATION' ? 'bg-amber-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              මිල ගණන් (QUOTATION)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">පාරිභෝගිකයාගේ නම *</label>
            <input
              type="text"
              placeholder="නම ඇතුළත් කරන්න"
              value={custName}
              onChange={(e) => setCustName(e.target.value)}
              className="w-full h-[38px] border border-slate-300 rounded-lg px-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">දුරකථන අංකය</label>
            <input
              type="text"
              placeholder="07X XXXXXXX"
              value={custPhone}
              onChange={(e) => setCustPhone(e.target.value)}
              className="w-full h-[38px] border border-slate-300 rounded-lg px-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">D. No (අත්‍යවශ්‍ය නොවේ)</label>
            <input
              type="text"
              placeholder="Delivery Note අංකය"
              value={dNo}
              onChange={(e) => setDNo(e.target.value)}
              className="w-full h-[38px] border border-slate-300 rounded-lg px-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">ලිපිනය</label>
            <input
              type="text"
              placeholder="පාරිභෝගිකයාගේ ලිපිනය"
              value={custAddress}
              onChange={(e) => setCustAddress(e.target.value)}
              className="w-full h-[38px] border border-slate-300 rounded-lg px-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4 text-sm">
          <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
            <button
              onClick={() => { setItemMode('SHEET'); setSheetLength(10); setSheetQty(1); }}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                itemMode === 'SHEET' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
              }`}
            >
              වැහි පීලි සහ තහඩු (මිල ලැයිස්තුව)
            </button>
            <button
              onClick={() => { setItemMode('ACCESSORY'); setSheetLength(1); setSheetQty(1); }}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                itemMode === 'ACCESSORY' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
              }`}
            >
              උපාංග සහ ඇණ වර්ග (Accessories)
            </button>
            <button
              onClick={() => { setItemMode('COIL'); setSheetLength(12); setSheetQty(10); }}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                itemMode === 'COIL' ? 'bg-slate-900 text-white shadow-sm' : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
              }`}
            >
              කර්මාන්තශාලා Coil තොගයෙන්
            </button>
          </div>

          {itemMode === 'SHEET' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">භාණ්ඩය (Item)</label>
                <select
                  value={selectedSheet}
                  onChange={(e) => setSelectedSheet(e.target.value)}
                  className="w-full h-[40px] border border-slate-300 rounded-lg px-2.5 bg-white"
                >
                  {SHEET_ITEMS.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">තහඩු වර්ගය (Material)</label>
                <select
                  value={selectedMaterial}
                  onChange={(e) => setSelectedMaterial(e.target.value)}
                  className="w-full h-[40px] border border-slate-300 rounded-lg px-2.5 bg-white"
                >
                  {MATERIAL_PRICES.map((mat) => (
                    <option key={mat.id} value={mat.id}>{mat.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">පළල (Width)</label>
                <select
                  value={selectedWidth}
                  onChange={(e) => setSelectedWidth(e.target.value)}
                  className="w-full h-[40px] border border-slate-300 rounded-lg px-2.5 bg-white"
                >
                  {WIDTH_OPTIONS.map((w) => (
                    <option key={w} value={w}>{w}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {itemMode === 'ACCESSORY' && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">උපාංගය තෝරන්න (Select Accessory)</label>
              <select
                value={selectedAccessory}
                onChange={(e) => setSelectedAccessory(e.target.value)}
                className="w-full h-[40px] border border-slate-300 rounded-lg px-2.5 bg-white"
              >
                {ACCESSORY_ITEMS.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} — රු. {acc.price} / {acc.unit}
                  </option>
                ))}
              </select>
            </div>
          )}

          {itemMode === 'COIL' && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Coil රෝලය තෝරන්න</label>
              <select
                value={selectedCoilId}
                onChange={(e) => setSelectedCoilId(e.target.value)}
                className="w-full h-[40px] border border-slate-300 rounded-lg px-2.5 bg-white"
              >
                {coils.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.coilCode} | {c.originCountry} {c.azCoating} ({c.thicknessTCT}mm) - {c.color} [ඉතිරි: අඩි {c.remainingLengthFt} | රු.{c.sellingPricePerFt}/ft]
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className={`grid grid-cols-1 ${itemMode !== 'ACCESSORY' ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-3 items-end`}>
            {itemMode !== 'ACCESSORY' && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">දිග - අඩි (Length Lft)</label>
                <input
                  type="number"
                  min="1"
                  value={sheetLength}
                  onChange={(e) => setSheetLength(Number(e.target.value))}
                  className="w-full h-[40px] border border-slate-300 rounded-lg px-3 bg-white tabular-nums"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {itemMode === 'ACCESSORY' ? 'ප්‍රමාණය (ගණන / පෙට්ටි)' : 'තහඩු/කැබලි ගණන (Qty)'}
              </label>
              <input
                type="number"
                min="1"
                value={sheetQty}
                onChange={(e) => setSheetQty(Number(e.target.value))}
                className="w-full h-[40px] border border-slate-300 rounded-lg px-3 bg-white tabular-nums"
              />
            </div>
            <button
              onClick={addToCart}
              className="w-full h-[40px] bg-slate-900 hover:bg-slate-800 text-white font-semibold px-4 rounded-lg flex items-center justify-center gap-1.5 transition"
            >
              <Plus size={16} /> එකතු කරන්න (රු. {getCurrentUnitPrice()}/ඒකකය)
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-3 border-t border-slate-200">
            {itemMode === 'SHEET' && (
              <div className="flex items-center gap-2">
                <input
                  id="cutting-chk"
          <div className="flex flex-wrap items-center gap-6 pt-3 border-t border-slate-200">
            {itemMode === 'SHEET' && (
              <div className="flex items-center gap-2">
                <input
                  id="cutting-chk"
                  type="checkbox"
                  checked={hasCuttingCharge}
                  onChange={(e) => setHasCuttingCharge(e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600 cursor-pointer"
                />
                <label htmlFor="cutting-chk" className="text-xs font-semibold text-slate-700 cursor-pointer">
                  කැප්වම් නම් +රු. 10 එකතු කරන්න
                </label>
              </div>
            )}
            <div className="flex items-center gap-2">
              <input
                id="return-chk"
                type="checkbox"
                checked={isReturned}
                onChange={(e) => setIsReturned(e.target.checked)}
                className="w-4 h-4 rounded text-red-600 cursor-pointer"
              />
              <label htmlFor="return-chk" className="text-xs font-semibold text-red-600 cursor-pointer">
                ආපසු භාරදීමක් (Returned Item - බිලෙන් අඩු කරන්න)
              </label>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-sm">
            <thead className="bg-slate-100 text-slate-600 text-xs uppercase border-b border-slate-200">
              <tr>
                <th className="p-3 text-left">භාණ්ඩය</th>
                <th className="p-3 text-center whitespace-nowrap">මුළු අඩි/ගණන</th>
                <th className="p-3 text-right whitespace-nowrap">ඒකක මිල</th>
                <th className="p-3 text-right whitespace-nowrap">මුදල (රු.)</th>
                <th className="p-3 text-center w-12"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {cart.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-400">
                    තවම බිල්පතට භාණ්ඩ ඇතුළත් කර නොමැත.
                  </td>
                </tr>
              ) : (
                cart.map((i) => (
                  <tr key={i.id} className={i.subtotal < 0 ? 'bg-red-50 text-red-700' : 'hover:bg-slate-50'}>
                    <td className="p-3 font-medium">
                      {i.description}{' '}
                      {i.lengthPerSheetFt > 1 && (
                        <span className="text-xs text-slate-500 whitespace-nowrap">
                          (අඩි {i.lengthPerSheetFt} x {i.quantity})
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-center font-bold tabular-nums">{i.totalFeet}</td>
                    <td className="p-3 text-right tabular-nums whitespace-nowrap">රු. {i.unitPricePerFt}</td>
                    <td className="p-3 text-right font-bold tabular-nums whitespace-nowrap">
                      රු. {i.subtotal.toLocaleString()}
                    </td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => setCart(cart.filter((x) => x.id !== i.id))}
                        className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-100 transition"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-fit space-y-5">
        <h3 className="font-bold text-lg text-slate-800 border-b border-slate-200 pb-3">
          බිල්පත් සාරාංශය (Summary)
        </h3>
        <div className="flex justify-between items-center text-base">
          <span className="text-slate-600 font-medium">මුළු මුදල:</span>
          <span className="text-2xl font-extrabold text-slate-900 tabular-nums">
            රු. {totalAmount.toLocaleString()}
          </span>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            අත්තිකාරම් ගෙවූ මුදල (Advance Paid - රු.)
          </label>
          <input
            type="number"
            min="0"
            value={advancePaid}
            onChange={(e) => setAdvancePaid(Number(e.target.value))}
            className="w-full h-[42px] border border-slate-300 rounded-lg px-3 font-bold text-base tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <div className="flex justify-between items-center pt-3 border-t border-slate-200 text-base">
          <span className="text-red-600 font-bold">ගෙවීමට ඇති ශේෂය:</span>
          <span className="text-xl font-extrabold text-red-600 tabular-nums">
            රු. {(totalAmount - advancePaid).toLocaleString()}
          </span>
        </div>
        <button
          onClick={finalizeBill}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 shadow-sm transition"
        >
          <CheckCircle size={20} /> බිල්පත අවසන් කර මුද්‍රණය කරන්න
        </button>
      </div>
    </div>
  );
}
