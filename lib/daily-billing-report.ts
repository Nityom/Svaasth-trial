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

export function dailyBillingRows(bills: ReportBill[], date: string) {
  return bills.map((bill) => {
    const items = getBillItems(bill.items);
    const prices = items.map(itemPrice);
    const services = items.map((item) => {
      const name = item.description ?? item.name ?? "";
      const quantity = Number(item.quantity);
      return quantity > 1 ? `${name} × ${quantity}` : String(name);
    });
    return [
      bill.bill_number ?? "",
      billingReportDate(date),
      bill.patient_name ?? "",
      bill.total_amount,
      bill.paid_amount,
      bill.discount_amount ?? 0,
      "", // The billing ledger does not store refunds.
      prices.length === 1 ? prices[0] : prices.join("\n"),
      services.join("\n"),
      bill.doctor_name ?? "",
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
