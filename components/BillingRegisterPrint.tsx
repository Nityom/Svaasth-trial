"use client";

import { useEffect, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { hospitalConfig } from "@/config/hospital";
import { billingReportDate, type BillingRegisterEntry } from "@/lib/daily-billing-report";

const columns = [
  ["#Order", 12], ["Bill Date", 9], ["Name", 18], ["Billed", 7], ["Paid", 7],
  ["Discount", 7], ["Refund", 6], ["Item Price", 8], ["Service Name", 15], ["Billed Doctor", 11],
] as const;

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
          #billing-register-print h1 { font-size: 13pt; font-weight: 700; margin: 0; }
          #billing-register-print p { margin: 1mm 0 3mm; }
          #billing-register-print table { width: 100%; table-layout: fixed; border-collapse: collapse; }
          #billing-register-print thead { display: table-header-group; }
          #billing-register-print tbody, #billing-register-print tr { break-inside: avoid; }
          #billing-register-print :is(th, td) { text-align: left; vertical-align: top; padding: 1mm 1.3mm; }
          #billing-register-print th { white-space: nowrap; border-bottom: 1px solid #555; }
          #billing-register-print td { overflow-wrap: anywhere; }
          #billing-register-print tbody tr:last-child > td { border-bottom: 0.5px solid #ddd; }
          #billing-register-print tbody > tr:first-child > td:nth-child(2) { white-space: nowrap; }
          #billing-register-print :is(th, td):nth-child(n+4):nth-child(-n+8),
          #billing-register-print td.item-price {
            text-align: right; font-variant-numeric: tabular-nums;
          }
        }
      `}</style>
      <h1>Billing register</h1>
      <p>{hospitalConfig.legalName} · {dateLabel}{scope && ` · ${scope}`} · Amounts in INR</p>
      <table>
        <colgroup>
          {columns.map(([label, width]) => <col key={label} style={{ width: `${width}%` }} />)}
        </colgroup>
        <thead>
          <tr>{columns.map(([label]) => <th key={label} scope="col">{label}</th>)}</tr>
        </thead>
        {entries.map((entry, index) => (
          <tbody key={index}>
            <tr>
              <td>{entry.order}</td>
              <td>{billingReportDate(entry.date)}</td>
              <td>{entry.name}</td>
              <td>{entry.billed}</td>
              <td>{entry.paid}</td>
              <td>{entry.discount}</td>
              <td>{entry.refund || "–"}</td>
              <td>{entry.items[0]?.price}</td>
              <td>{entry.items[0]?.name}</td>
              <td>{entry.doctor}</td>
            </tr>
            {entry.items.slice(1).map((item, itemIndex) => (
              <tr key={itemIndex}>
                <td colSpan={7} />
                <td className="item-price">{item.price}</td>
                <td>{item.name}</td>
                <td />
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}
