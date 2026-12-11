"use client";

import { useEffect, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { Download, Printer } from "lucide-react";
import { saveAs } from "file-saver";
import { hospitalConfig } from "@/config/hospital";
import { billingReportDate, clinicToday, dailyBillingColumns, dailyBillingCsv, dailyBillingRows } from "@/lib/daily-billing-report";
import { getBillsForDate } from "@/services/bills";

const actionClass = "inline-flex h-9 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50";

export default function DailyBillingExport() {
  const [date, setDate] = useState(clinicToday);
  const [busy, setBusy] = useState<"csv" | "print" | null>(null);
  const [message, setMessage] = useState("");
  const [printRows, setPrintRows] = useState<ReturnType<typeof dailyBillingRows> | null>(null);

  useEffect(() => {
    const clearPrintRows = () => setPrintRows(null);
    window.addEventListener("afterprint", clearPrintRows);
    return () => window.removeEventListener("afterprint", clearPrintRows);
  }, []);

  async function exportBills(format: "csv" | "print") {
    setBusy(format);
    setMessage("");
    setPrintRows(null);
    try {
      const bills = await getBillsForDate(date);
      if (!bills.length) {
        setMessage("No bills found for this date.");
        return;
      }

      const rows = dailyBillingRows(bills.reverse(), date);
      if (format === "csv") {
        saveAs(new Blob([dailyBillingCsv(rows)], { type: "text/csv;charset=utf-8" }), `daily-billing-${date}.csv`);
      } else {
        flushSync(() => setPrintRows(rows));
        window.print();
      }
    } catch (error) {
      setPrintRows(null);
      console.error("Daily billing export failed:", error);
      setMessage("Could not export bills. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <section aria-label="Daily billing export" className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-xs font-semibold text-slate-700">
          Bill date
          <input
            type="date"
            value={date}
            disabled={!!busy}
            onChange={(event) => {
              setDate(event.target.value);
              setMessage("");
              setPrintRows(null);
            }}
            className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-sm"
          />
        </label>
        <button type="button" onClick={() => exportBills("csv")} disabled={!date || !!busy} className={actionClass}>
          <Download aria-hidden="true" className="h-4 w-4" />
          {busy === "csv" ? "Exporting…" : "Export daily CSV"}
        </button>
        <button type="button" onClick={() => exportBills("print")} disabled={!date || !!busy} className={actionClass}>
          <Printer aria-hidden="true" className="h-4 w-4" />
          {busy === "print" ? "Preparing…" : "Print daily register"}
        </button>
      </div>
      {message && <p role="status" className="mt-2 text-xs text-slate-700">{message}</p>}
      {printRows && createPortal(
        <div id="daily-billing-print" className="hidden print:block">
          <style>{`
            @page daily-billing { size: A4 landscape; margin: 12mm; }
            @media print {
              body:has(> #daily-billing-print) > :not(#daily-billing-print) { display: none !important; }
              #daily-billing-print { page: daily-billing; color: #000; font: 10pt Arial, sans-serif; }
              #daily-billing-print table { width: 100%; border-collapse: collapse; }
              #daily-billing-print thead { display: table-header-group; }
              #daily-billing-print tr { break-inside: avoid; }
              #daily-billing-print th, #daily-billing-print td {
                padding: 5px; border-bottom: 1px solid #ccc; vertical-align: top;
                text-align: left; white-space: pre-line; overflow-wrap: anywhere;
              }
              #daily-billing-print :is(th, td):nth-child(n+4):nth-child(-n+8) { text-align: right; }
            }
          `}</style>
          <h1 className="mb-1 text-xl font-bold">Daily billing register</h1>
          <p className="mb-3">{hospitalConfig.legalName} · {billingReportDate(date)}</p>
          <table>
            <thead>
              <tr>{dailyBillingColumns.map((column) => <th key={column} scope="col">{column}</th>)}</tr>
            </thead>
            <tbody>
              {printRows.map((row, rowIndex) => (
                <tr key={rowIndex}>{row.map((value, columnIndex) => <td key={columnIndex}>{value}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>,
        document.body,
      )}
    </section>
  );
}
