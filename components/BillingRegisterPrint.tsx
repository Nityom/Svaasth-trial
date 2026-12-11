"use client";

import { useEffect, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { billingReportDate, type BillingRegisterEntry } from "@/lib/daily-billing-report";

const columns = [
  { label: "#Order", width: 12 },
  { label: "Bill Date", width: 9 },
  { label: "Name", width: 20 },
  { label: "Billed", width: 6, amount: true },
  { label: "Paid", width: 6, amount: true },
  { label: "Discount", width: 7, amount: true },
  { label: "Refund", width: 6, amount: true },
  { label: "Item Price", width: 7, amount: true },
  { label: "Service Name", width: 15 },
  { label: "Billed Doctor", width: 12 },
];

const printAmount = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

export function useBillingRegisterPrint() {
  const [entries, setEntries] = useState<BillingRegisterEntry[] | null>(null);
  useEffect(() => {
    const close = () => setEntries(null);
    window.addEventListener("afterprint", close);
    return () => window.removeEventListener("afterprint", close);
  }, []);

  function printRegister(bills: BillingRegisterEntry[]) {
    flushSync(() => setEntries(bills));
    window.print();
  }

  return {
    printRegister,
    printLayout: entries && createPortal(<BillingRegisterPrint entries={entries} />, document.body),
  };
}

function BillingRegisterPrint({ entries }: { entries: BillingRegisterEntry[] }) {
  const context = document.createElement("canvas").getContext("2d");
  if (context) context.font = "8.5pt Arial";

  function fitName(name: string, columnWidth: number) {
    // The A4 landscape content width is 273mm, with 1.3mm padding on each side of a cell.
    const available = (273 * columnWidth / 100 - 2.6) * 96 / 25.4;
    const measured = context?.measureText(name).width ?? 0;
    return measured > available ? { fontSize: `${8.5 * available / measured}pt` } : undefined;
  }

  return (
    <div id="billing-register-print" className="hidden print:block">
      <style>{`
        @page {
          size: A4 landscape;
          margin: 10mm 12mm;
          @top-left { content: ""; }
          @top-center { content: ""; }
          @top-right { content: ""; }
          @bottom-left { content: ""; }
          @bottom-center { content: ""; }
          @bottom-right { content: ""; }
        }
        @media print {
          body:has(> #billing-register-print) > :not(#billing-register-print) { display: none !important; }
          #billing-register-print { color: #111; font: 8.5pt/1.25 Arial, sans-serif; }
          #billing-register-print table { width: 100%; table-layout: fixed; border-collapse: collapse; }
          #billing-register-print thead { display: table-header-group; }
          #billing-register-print tbody, #billing-register-print tr { break-inside: avoid; }
          #billing-register-print :is(th, td) {
            text-align: left; vertical-align: top; padding: 0.55mm 1.3mm; overflow-wrap: anywhere;
          }
          #billing-register-print th { font-size: 8pt; font-weight: 600; padding-bottom: 1.3mm; }
          #billing-register-print th, #billing-register-print .register-name { white-space: nowrap; }
          #billing-register-print tbody tr + tr td { padding-top: 0; }
          #billing-register-print .register-date { white-space: nowrap; font-variant-numeric: tabular-nums; }
          #billing-register-print .register-amount { text-align: right; font-variant-numeric: tabular-nums; }
        }
      `}</style>
      <table aria-label="Billing register">
        <colgroup>
          {columns.map(({ label, width }) => <col key={label} style={{ width: `${width}%` }} />)}
        </colgroup>
        <thead>
          <tr>
            {columns.map(({ label, amount }) => (
              <th key={label} scope="col" className={amount ? "register-amount" : undefined}>{label}</th>
            ))}
          </tr>
        </thead>
        {entries.map((entry, index) => {
          const rowSpan = Math.max(entry.items.length, 1);
          const firstItem = entry.items[0];

          return (
            <tbody key={index}>
              <tr>
                <td rowSpan={rowSpan}>{entry.order}</td>
                <td rowSpan={rowSpan} className="register-date">{billingReportDate(entry.date)}</td>
                <td rowSpan={rowSpan} className="register-name" style={fitName(entry.name, columns[2].width)}>{entry.name}</td>
                <td rowSpan={rowSpan} className="register-amount">{printAmount.format(entry.billed)}</td>
                <td rowSpan={rowSpan} className="register-amount">{printAmount.format(entry.paid)}</td>
                <td rowSpan={rowSpan} className="register-amount">{printAmount.format(entry.discount)}</td>
                <td rowSpan={rowSpan} className="register-amount">{entry.refund || "-"}</td>
                <td className="register-amount">
                  {typeof firstItem?.price === "number" ? printAmount.format(firstItem.price) : firstItem?.price}
                </td>
                <td>{firstItem?.name}</td>
                <td rowSpan={rowSpan} className="register-name" style={fitName(entry.doctor, columns[9].width)}>{entry.doctor}</td>
              </tr>
              {entry.items.slice(1).map((item, itemIndex) => (
                <tr key={itemIndex}>
                  <td className="register-amount">
                    {typeof item.price === "number" ? printAmount.format(item.price) : item.price}
                  </td>
                  <td>{item.name}</td>
                </tr>
              ))}
            </tbody>
          );
        })}
      </table>
    </div>
  );
}
