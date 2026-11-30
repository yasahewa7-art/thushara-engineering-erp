export type Role = 'OWNER' | 'DATA_ENTRY' | 'BILLING';

export interface Coil {
  id: string;
  coilCode: string;
  originCountry: 'Korea' | 'Australia' | 'Vietnam' | 'China' | 'India' | 'Japan';
  azCoating: 'AZ70' | 'AZ100' | 'AZ150' | 'AZ200';
  thicknessTCT: number;
  widthMm: number;
  color: string;
  initialWeightKg: number;
  initialLengthFt: number;
  remainingLengthFt: number;
  costPerKg: number;
  sellingPricePerFt: number;
  warrantyYears: number;
}

export interface InvoiceItem {
  id: string;
  coilId: string;
  description: string;
  lengthPerSheetFt: number;
  quantity: number;
  totalFeet: number;
  unitPricePerFt: number;
  subtotal: number;
}

export interface Invoice {
  id: string;
  invoiceNo: string;
  docType: 'QUOTATION' | 'INVOICE';
  customerName: string;
  customerPhone: string;
  items: InvoiceItem[];
  totalAmount: number;
  advancePaid: number;
  balanceDue: number;
  date: string;
}

export function calculateCoilSpecs(origin: string, az: string, tct: number, widthMm: number, weightKg: number) {
  const effectiveDensity = (az === 'AZ150' || az === 'AZ200') ? 7.80 : 7.85;
  const lengthInMeters = (weightKg * 1000) / (tct * widthMm * effectiveDensity);
  const lengthInFeet = Number((lengthInMeters * 3.28084).toFixed(2));
  
  let warrantyYears = 10;
  if (origin === 'Australia' || origin === 'Japan') {
    warrantyYears = (az === 'AZ150' || az === 'AZ200') ? 25 : 15;
  } else if (origin === 'Korea' || origin === 'Vietnam') {
    warrantyYears = (az === 'AZ150') ? 20 : 12;
  }
  return { lengthInFeet, warrantyYears };
}
