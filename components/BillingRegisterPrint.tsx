"use client";

import { useEffect, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { hospitalConfig } from "@/config/hospital";
import { billingReportDate, type BillingRegisterEntry } from "@/lib/daily-billing-report";

const columnGroups = [
  { label: "Bill details", columns: [
    { label: "#Order", width: 12 }, { label: "Bill Date", width: 9 }, { label: "Patient Name", width: 17 },
  ] },
  { label: "Bill amounts (INR)", columns: [
    { label: "Billed", width: 7, amount: true }, { label: "Paid", width: 6, amount: true },
    { label: "Discount", width: 8, amount: true }, { label: "Refund", width: 7, amount: true },
  ] },
  { label: "Service details", columns: [
    { label: "Item Price", width: 8, amount: true }, { label: "Service Name", width: 14 },
    { label: "Billed Doctor", width: 12 },
  ] },
];

const printAmount = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

type PrintReport = { entries: BillingRegisterEntry[]; startDate: string; endDate: string; scope?: string };

export function useBillingRegisterPrint() {
  const [report, setReport] = useState<PrintReport | null>(null);
  useEffect(() => {
    const close = () => setReport(null);
    window.addEventListener("afterprint", close);
    return () => window.removeEventListener("afterprint", close);
  }, []);

  function printRegister(entries: BillingRegisterEntry[], startDate: string, endDate: string, scope?: string) {
    flushSync(() => setReport({ entries, startDate, endDate, scope }));
    window.print();
  }

  return {
    printRegister,
    printLayout: report && createPortal(<BillingRegisterPrint {...report} />, document.body),
  };
}

function BillingRegisterPrint({ entries, startDate, endDate, scope }: PrintReport) {
  const dateLabel = startDate === endDate
    ? billingReportDate(startDate)
    : `${billingReportDate(startDate)} to ${billingReportDate(endDate)}`;

  return (
    <div id="billing-register-print" className="hidden print:block">
      <style>{`
        @page billing-register {
          size: A4 landscape;
          margin: 9mm 10mm;
          @top-left { content: ""; }
          @top-center { content: ""; }
          @top-right { content: ""; }
          @bottom-left { content: ""; }
          @bottom-center { content: ""; }
          @bottom-right { content: ""; }
        }
        @media print {
          body:has(> #billing-register-print) > :not(#billing-register-print) { display: none !important; }
          #billing-register-print { page: billing-register; color: #111; font: 8.5pt/1.25 Arial, sans-serif; }
          #billing-register-print .register-heading {
            display: flex; justify-content: space-between; align-items: end; gap: 6mm; margin-bottom: 4mm;
          }
          #billing-register-print h1 { font-size: 14pt; font-weight: 700; margin: 0 0 0.5mm; }
          #billing-register-print p { margin: 0; }
          #billing-register-print .register-period { text-align: right; }
          #billing-register-print .register-date { white-space: nowrap; font-variant-numeric: tabular-nums; }
          #billing-register-print table { width: 100%; table-layout: fixed; border-collapse: collapse; }
          #billing-register-print thead { display: table-header-group; }
          #billing-register-print tbody, #billing-register-print tr { break-inside: avoid; }
          #billing-register-print :is(th, td) {
            text-align: left; vertical-align: top; padding: 1mm 1.6mm; overflow-wrap: anywhere;
          }
          #billing-register-print .register-band th {
            background: #f0f0f0; print-color-adjust: exact; font-weight: 700;
            border-top: 0.6pt solid #999; border-bottom: 0.4pt solid #c0c0c0;
          }
          #billing-register-print thead tr:last-child th { font-size: 8pt; border-bottom: 0.8pt solid #444; }
          #billing-register-print tbody { border-bottom: 0.4pt solid #c0c0c0; }
          #billing-register-print tbody tr + tr td { padding-top: 0; }
          #billing-register-print .register-divider { border-left: 0.4pt solid #c0c0c0; }
          #billing-register-print .register-amount { text-align: right; font-variant-numeric: tabular-nums; }
          #billing-register-print .register-refund { color: #575757; }
        }
      `}</style>
      <header className="register-heading">
        <div>
          <h1>Billing register</h1>
          <p>{hospitalConfig.legalName}</p>
        </div>
        <div className="register-period">
          <p className="register-date">{dateLabel}</p>
          {scope && <p>{scope}</p>}
        </div>
      </header>
      <table aria-label="Billing register">
        {columnGroups.map(({ label, columns }) => (
          <colgroup key={label}>
            {columns.map(({ label: columnLabel, width }) => <col key={columnLabel} style={{ width: `${width}%` }} />)}
          </colgroup>
        ))}
        <thead>
          <tr className="register-band">
            {columnGroups.map(({ label, columns }, index) => (
              <th key={label} scope="colgroup" colSpan={columns.length} className={index > 0 ? "register-divider" : undefined}>
                {label}
              </th>
            ))}
          </tr>
          <tr>
            {columnGroups.flatMap(({ columns }, groupIndex) => columns.map(({ label, amount }, columnIndex) => (
              <th
                key={label}
                scope="col"
                className={[amount && "register-amount", groupIndex > 0 && columnIndex === 0 && "register-divider"].filter(Boolean).join(" ")}
              >
                {label}
              </th>
            )))}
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
                <td rowSpan={rowSpan}>{entry.name}</td>
                <td rowSpan={rowSpan} className="register-divider register-amount">{printAmount.format(entry.billed)}</td>
                <td rowSpan={rowSpan} className="register-amount">{printAmount.format(entry.paid)}</td>
                <td rowSpan={rowSpan} className="register-amount">{printAmount.format(entry.discount)}</td>
                <td rowSpan={rowSpan} className="register-amount register-refund">{entry.refund || "-"}</td>
                <td className="register-divider register-amount">
                  {typeof firstItem?.price === "number" ? printAmount.format(firstItem.price) : firstItem?.price}
                </td>
                <td>{firstItem?.name}</td>
                <td rowSpan={rowSpan}>{entry.doctor}</td>
              </tr>
              {entry.items.slice(1).map((item, itemIndex) => (
                <tr key={itemIndex}>
                  <td className="register-divider register-amount">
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
