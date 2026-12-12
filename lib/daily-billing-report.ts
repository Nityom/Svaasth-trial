import type { Bill } from "@/services/bills";

type ReportBill = Pick<Bill, "bill_number" | "patient_name" | "total_amount" | "paid_amount" | "discount_amount"> & {
  doctor_name?: string;
  items: unknown;
};

export const dailyBillingColumns = [
  "#Order", "Bill Date", "Name", "Billed (₹)", "Paid (₹)", "Discount (₹)",
  "Refund (₹)", "Item Price (₹)", "Service Name", "Billed Doctor",
];

export function clinicToday() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
}

export function billingReportDate(date: string) {
  return date.split("-").reverse().join("-");
}

function getBillItems(items: unknown): Record<string, unknown>[] {
  if (typeof items === "string") {
    try {
      items = JSON.parse(items);
    } catch {
      return [];
    }
  }
  return Array.isArray(items) ? items.filter((item) => item && typeof item === "object") : [];
}

function itemPrice(item: Record<string, unknown>) {
  const price = item.unit_price ?? item.unitPrice ?? item.price ?? item.rate;
  if (typeof price === "number" && Number.isFinite(price)) return price;
  if (typeof price === "string" && price.trim() && Number.isFinite(Number(price))) return Number(price);
  return "";
}

export function billingRegisterEntry(bill: ReportBill, date: string) {
  const items = getBillItems(bill.items).map((item) => {
    const name = item.description ?? item.name ?? "";
    const quantity = Number(item.quantity);
    return { name: quantity > 1 ? `${name} × ${quantity}` : String(name), price: itemPrice(item) };
  });
  return {
    date,
    order: bill.bill_number ?? "",
    name: bill.patient_name ?? "",
    billed: bill.total_amount,
    paid: bill.paid_amount,
    discount: bill.discount_amount ?? 0,
    refund: "", // The billing ledger does not store refunds.
    doctor: bill.doctor_name ?? "",
    items,
  };
}

export type BillingRegisterEntry = ReturnType<typeof billingRegisterEntry>;

export function minorOtRegisterEntry(bill: ReportBill, date: string): BillingRegisterEntry | null {
  const entry = billingRegisterEntry(bill, date);
  const rawItems = getBillItems(bill.items).filter((item) => /\bminor\s*(?:o\.?\s*t\.?|operation\s*theat(?:re|er))/i.test(String(item.description ?? item.name ?? "")));
  const items = rawItems.map((item) => {
    const quantity = Number(item.quantity) || 1;
    const unitPrice = itemPrice(item);
    const total = Number(item.total ?? (typeof unitPrice === "number" ? unitPrice * quantity : 0));
    return { name: `${String(item.description ?? item.name ?? "")}${quantity > 1 ? ` × ${quantity}` : ""}`, price: Number.isFinite(total) ? total : 0 };
  });
  if (!items.length) return null;
  const billed = items.reduce((sum, item) => sum + (typeof item.price === "number" ? item.price : 0), 0);
  const paidRatio = bill.total_amount > 0 ? Math.min(1, Math.max(0, bill.paid_amount / bill.total_amount)) : 1;
  return { ...entry, billed, paid: Math.round(billed * paidRatio * 100) / 100, discount: 0, items };
}

export function dailyBillingRows(bills: ReportBill[], date: string) {
  return bills.map((bill) => {
    const entry = billingRegisterEntry(bill, date);
    return [
      entry.order, billingReportDate(entry.date), entry.name, entry.billed, entry.paid, entry.discount,
      entry.refund, entry.items.length === 1 ? entry.items[0].price : entry.items.map((item) => item.price).join("\n"),
      entry.items.map((item) => item.name).join("\n"), entry.doctor,
    ];
  });
}

function csvCell(value: string | number) {
  if (typeof value === "number") return String(value);
  // Prevent names and other imported text from executing as spreadsheet formulas.
  const text = /^[\t\r\n]|^[\s\uFEFF]*[=+\-@]/u.test(value) ? "'" + value : value;
  return `"${text.replaceAll('"', '""')}"`;
}

export function dailyBillingCsv(rows: (string | number)[][]) {
  return "\uFEFF" + [dailyBillingColumns, ...rows]
    .map((row) => row.map(csvCell).join(","))
    .join("\r\n") + "\r\n";
}
