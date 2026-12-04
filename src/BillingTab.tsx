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
    if (sheetLength <= 0 || sheetQty <= 0) {
      alert('කරුණාකර නිවැරදි දිග/ප්‍රමාණය ඇතුළත් කරන්න.');
      return;
    }

    const uPrice = getCurrentUnitPrice();
    let description = '';
    let coilIdToUse = 'CATALOG-ITEM';
    let totalFt = 0;

    if (itemMode === 'SHEET') {
      const mat = MATERIAL_PRICES.find((m) => m.id === selectedMaterial);
      totalFt = Number((sheetLength * sheetQty).toFixed(2));
      description = `${selectedSheet} - ${mat?.name} [Width: ${selectedWidth}]${hasCuttingCharge ? ' (Cut +10)' : ''}`;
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
        alert(`Insufficient Stock! Only ${coil.remainingLengthFt} ft remaining.`);
        return;
      }
      description = `${coil.originCountry} ${coil.azCoating} (${coil.thicknessTCT}mm) - ${coil.color} [10Y Warranty]`;
    }

    const rawSubtotal = Number((totalFt * uPrice).toFixed(2));
    const finalSubtotal = isReturned ? -rawSubtotal : rawSubtotal;

    const item: InvoiceItem = {
      id: Date.now().toString(),
      coilId: coilIdToUse,
      description: isReturned ? `[RETURNED] ${description}` : description,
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
      <div className="p-8 max-w-3xl mx-auto bg-white shadow-lg border border-slate-300 text-black">
        <div className="flex justify-between items-start border-b-2 border-black pb-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-wide">THUSHARA ENGINEERING</h1>
            <p className="text-xs font-bold text-blue-800">TUSKER ROOFING - SPECIALISTS IN ROOFING & GUTTERS</p>
            <p className="text-xs text-slate-700 mt-1">No. 25, Muththatuwa, Weraduwa, Matara.</p>
            <p className="text-xs text-slate-700">Tel: 071 4305678 / 071 8717770 | Fax: 041 2236640</p>
          </div>
          <div className="text-right">
            <span className="px-3 py-1 bg-black text-white text-xs font-bold uppercase tracking-wider">
              {printInv.docType === 'INVOICE' ? 'SALES INVOICE' : 'QUOTATION'}
            </span>
            <p className="font-bold text-base mt-2">No: {printInv.invoiceNo}</p>
            {printInv.dNo && <p className="text-xs font-semibold">D. No: {printInv.dNo}</p>}
            <p className="text-xs mt-1">Date: {printInv.date}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 my-4 text-sm border-b border-slate-300 pb-3">
          <div>
            <p><strong>Name:</strong> {printInv.customerName}</p>
            <p><strong>Address:</strong> {printInv.address || 'Matara'}</p>
          </div>
          <div className="text-right">
            <p><strong>Tel:</strong> {printInv.customerPhone || '-'}</p>
          </div>
        </div>

        <table className="w-full text-sm border-collapse border border-black my-4">
          <thead className="bg-slate-100">
            <tr>
              <th className="border border-black p-2 text-left">Item & Specification</th>
              <th className="border border-black p-2 text-center">Size x Qty</th>
              <th className="border border-black p-2 text-center">Total Lft/Qty</th>
              <th className="border border-black p-2 text-right">U/Price</th>
              <th className="border border-black p-2 text-right">Amount (Rs.)</th>
            </tr>
          </thead>
          <tbody>
            {printInv.items.map((i) => (
              <tr key={i.id} className={i.subtotal < 0 ? 'text-red-700 font-medium' : ''}>
                <td className="border border-black p-2">{i.description}</td>
                <td className="border border-black p-2 text-center">
                  {i.lengthPerSheetFt > 1 ? `${i.lengthPerSheetFt}ft x ${i.quantity}` : `${i.quantity} Nos`}
                </td>
                <td className="border border-black p-2 text-center">{i.totalFeet}</td>
                <td className="border border-black p-2 text-right">{i.unitPricePerFt.toFixed(2)}</td>
                <td className="border border-black p-2 text-right font-semibold">
                  {i.subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="flex justify-between items-start mt-4">
          <div className="text-xs text-slate-700 space-y-1 max-w-sm">
            <p className="font-bold text-black">Cheques should be drawn in favour of M. A. Chaminda Thushara</p>
            <p>• 10 Years Warranty & 6 Months Service Period (Tusker Roofing)</p>
            <p>• Authorised Installer Customer Care: <strong>071-6805289</strong></p>
          </div>
          <div className="text-right text-sm space-y-1 min-w-[200px]">
            <p>Total: <strong>Rs. {printInv.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</strong></p>
            <p className="text-green-700">Advance Paid: Rs. {printInv.advancePaid.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
            <p className="text-red-600 font-bold text-base border-t border-black pt-1">
              Balance Due: Rs. {printInv.balanceDue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </p>
          </div>
        </div>

        <div className="mt-10 pt-4 flex justify-between text-xs text-slate-700">
          <div>_________________________<br />Checked by</div>
          <div className="text-right">_________________________<br />Authorised Signature</div>
        </div>

        <div className="mt-8 flex gap-3 print:hidden">
          <button onClick={() => window.print()} className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg flex items-center gap-2">
            <Printer size={18} /> Print Invoice
          </button>
          <button onClick={() => setPrintInv(null)} className="px-5 py-2.5 bg-slate-200 hover:bg-slate-300 font-semibold rounded-lg">
            New Bill / Back
          </button>
        </div>
      </div>
    );
  }

  const totalAmount = cart.reduce((s, i) => s + i.subtotal, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border lg:col-span-2 space-y-4">
        <div className="flex justify-between items-center border-b pb-3">
          <h2 className="font-bold text-lg flex items-center gap-2">
            <Receipt className="text-blue-600" /> Billing POS
          </h2>
          <div className="flex gap-2">
            <button
              onClick={() => setDocType('INVOICE')}
              className={`px-3 py-1.5 rounded text-xs font-bold ${
                docType === 'INVOICE' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              INVOICE
            </button>
            <button
              onClick={() => setDocType('QUOTATION')}
              className={`px-3 py-1.5 rounded text-xs font-bold ${
                docType === 'QUOTATION' ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              QUOTATION
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Customer Name *</label>
            <input
              type="text"
              placeholder="Customer Name"
              value={custName}
              onChange={(e) => setCustName(e.target.value)}
              className="w-full border rounded-lg p-2"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Phone Number</label>
            <input
              type="text"
              placeholder="07X XXXXXXX"
              value={custPhone}
              onChange={(e) => setCustPhone(e.target.value)}
              className="w-full border rounded-lg p-2"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">D. No (Optional)</label>
            <input
              type="text"
              placeholder="Delivery Note No"
              value={dNo}
              onChange={(e) => setDNo(e.target.value)}
              className="w-full border rounded-lg p-2"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Address</label>
            <input
              type="text"
              placeholder="Customer Address"
              value={custAddress}
              onChange={(e) => setCustAddress(e.target.value)}
              className="w-full border rounded-lg p-2"
            />
          </div>
        </div>
        <div className="bg-slate-50 p-4 rounded-xl border space-y-4 text-sm">
          <div className="flex flex-wrap gap-2 border-b pb-3">
            <button
              onClick={() => { setItemMode('SHEET'); setSheetLength(10); setSheetQty(1); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                itemMode === 'SHEET' ? 'bg-slate-900 text-white' : 'bg-white border text-slate-700'
              }`}
            >
              Gutters & Sheets (Price List)
            </button>
            <button
              onClick={() => { setItemMode('ACCESSORY'); setSheetLength(1); setSheetQty(1); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                itemMode === 'ACCESSORY' ? 'bg-slate-900 text-white' : 'bg-white border text-slate-700'
              }`}
            >
              Accessories & Hardware
            </button>
            <button
              onClick={() => { setItemMode('COIL'); setSheetLength(12); setSheetQty(10); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                itemMode === 'COIL' ? 'bg-slate-900 text-white' : 'bg-white border text-slate-700'
              }`}
            >
              Factory Coil Stock
            </button>
          </div>

          {itemMode === 'SHEET' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Item</label>
                <select value={selectedSheet} onChange={(e) => setSelectedSheet(e.target.value)} className="w-full border rounded-lg p-2 bg-white">
                  {SHEET_ITEMS.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Material</label>
                <select value={selectedMaterial} onChange={(e) => setSelectedMaterial(e.target.value)} className="w-full border rounded-lg p-2 bg-white">
                  {MATERIAL_PRICES.map((mat) => (
                    <option key={mat.id} value={mat.id}>{mat.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Width</label>
                <select value={selectedWidth} onChange={(e) => setSelectedWidth(e.target.value)} className="w-full border rounded-lg p-2 bg-white">
                  {WIDTH_OPTIONS.map((w) => (
                    <option key={w} value={w}>{w}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {itemMode === 'ACCESSORY' && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Select Hardware / Accessory</label>
              <select value={selectedAccessory} onChange={(e) => setSelectedAccessory(e.target.value)} className="w-full border rounded-lg p-2 bg-white">
                {ACCESSORY_ITEMS.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} — Rs. {acc.price} / {acc.unit}
                  </option>
                ))}
              </select>
            </div>
          )}

          {itemMode === 'COIL' && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Select Factory Coil</label>
              <select value={selectedCoilId} onChange={(e) => setSelectedCoilId(e.target.value)} className="w-full border rounded-lg p-2 bg-white">
                {coils.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.coilCode} | {c.originCountry} {c.azCoating} ({c.thicknessTCT}mm) - {c.color} [Avl: {c.remainingLengthFt}ft | Rs.{c.sellingPricePerFt}/ft]
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
            {itemMode !== 'ACCESSORY' && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Length (Lft)</label>
                <input
                  type="number"
                  min="1"
                  value={sheetLength}
                  onChange={(e) => setSheetLength(Number(e.target.value))}
                  className="w-full border rounded-lg p-2 bg-white"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {itemMode === 'ACCESSORY' ? 'Quantity (Nos/Box)' : 'No. of Pieces (Qty)'}
              </label>
              <input
                type="number"
                min="1"
                value={sheetQty}
                onChange={(e) => setSheetQty(Number(e.target.value))}
                className="w-full border rounded-lg p-2 bg-white"
              />
            </div>
            <button
              onClick={addToCart}
              className="bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2 px-4 rounded-lg flex items-center justify-center gap-1 h-[38px]"
            >
              <Plus size={16} /> Add (Rs. {getCurrentUnitPrice()}/unit)
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-2 border-t">
            {itemMode === 'SHEET' && (
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasCuttingCharge}
                  onChange={(e) => setHasCuttingCharge(e.target.checked)}
                  className="rounded text-blue-600"
                />
                <span>කැප්වම් නම් +Rs. 10 එකතු කරන්න</span>
              </label>
            )}
            <label className="flex items-center gap-2 text-xs font-semibold text-red-600 cursor-pointer">
              <input
                type="checkbox"
                checked={isReturned}
                onChange={(e) => setIsReturned(e.target.checked)}
                className="rounded text-red-600"
              />
              <span>Returned Item (ආපසු භාරදෙන භාණ්ඩයක් ලෙස අඩු කරන්න)</span>
            </label>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border rounded-lg overflow-hidden">
            <thead className="bg-slate-100 text-slate-600 text-xs uppercase">
              <tr>
                <th className="p-2.5 text-left">Item</th>
                <th className="p-2.5 text-center">Total Lft/Qty</th>
                <th className="p-2.5 text-right">U/Price</th>
                <th className="p-2.5 text-right">Amount</th>
                <th className="p-2.5 text-center"></th>
              </tr>
            </thead>
            <tbody>
              {cart.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-slate-400">
                    තවම භාණ්ඩ ඇතුළත් කර නොමැත.
                  </td>
                </tr>
              ) : (
                cart.map((i) => (
                  <tr key={i.id} className={`border-t ${i.subtotal < 0 ? 'bg-red-50 text-red-700' : ''}`}>
                    <td className="p-2.5 font-medium">
                      {i.description}{' '}
                      {i.lengthPerSheetFt > 1 && <span className="text-xs text-slate-500">({i.lengthPerSheetFt}ft x {i.quantity})</span>}
                    </td>
                    <td className="p-2.5 text-center font-bold">{i.totalFeet}</td>
                    <td className="p-2.5 text-right">Rs. {i.unitPricePerFt}</td>
                    <td className="p-2.5 text-right font-bold">Rs. {i.subtotal.toLocaleString()}</td>
                    <td className="p-2.5 text-center">
                      <button onClick={() => setCart(cart.filter((x) => x.id !== i.id))} className="text-red-500 hover:text-red-700">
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

      <div className="bg-white p-6 rounded-xl shadow-sm border h-fit space-y-5">
        <h3 className="font-bold text-lg border-b pb-3">Summary</h3>
        <div className="flex justify-between items-center text-base">
          <span className="text-slate-600 font-medium">Total:</span>
          <span className="text-2xl font-extrabold text-slate-900">Rs. {totalAmount.toLocaleString()}</span>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Advance Paid (Rs.)</label>
          <input
            type="number"
            min="0"
            value={advancePaid}
            onChange={(e) => setAdvancePaid(Number(e.target.value))}
            className="w-full border rounded-lg p-2.5 font-bold text-base"
          />
        </div>
        <div className="flex justify-between items-center pt-3 border-t text-base">
          <span className="text-red-600 font-bold">Balance Due:</span>
          <span className="text-xl font-extrabold text-red-600">
            Rs. {(totalAmount - advancePaid).toLocaleString()}
          </span>
        </div>
        <button
          onClick={finalizeBill}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 shadow-sm transition"
        >
          <CheckCircle size={20} /> Complete & Print
        </button>
      </div>
    </div>
  );
}
