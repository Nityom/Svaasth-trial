"use client";

import { useState } from "react";
import { Download, Printer } from "lucide-react";
import { saveAs } from "file-saver";
import { useBillingRegisterPrint } from "@/components/BillingRegisterPrint";
import { billingRegisterEntry, clinicToday, dailyBillingCsv, dailyBillingRows } from "@/lib/daily-billing-report";
import { getBillsForDate } from "@/services/bills";

const actionClass = "inline-flex h-9 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50";

export default function DailyBillingExport() {
  const [date, setDate] = useState(clinicToday);
  const [busy, setBusy] = useState<"csv" | "print" | null>(null);
  const [message, setMessage] = useState("");
  const { printRegister, printLayout } = useBillingRegisterPrint();

  async function exportBills(format: "csv" | "print") {
    setBusy(format);
    setMessage("");
    try {
      const bills = await getBillsForDate(date);
      if (!bills.length) {
        setMessage("No bills found for this date.");
        return;
      }

      bills.reverse();
      if (format === "csv") {
        saveAs(new Blob([dailyBillingCsv(dailyBillingRows(bills, date))], { type: "text/csv;charset=utf-8" }), `daily-billing-${date}.csv`);
      } else {
        printRegister(bills.map((bill) => billingRegisterEntry(bill, date)), date, date);
      }
    } catch (error) {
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
      {printLayout}
    </section>
  );
}
