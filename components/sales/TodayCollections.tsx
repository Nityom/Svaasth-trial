"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { BillingRegisterButton, useRegisterPrint } from "@/components/BillingRegisterPrint";
import { useQuery } from "convex/react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { api } from "@/convex/_generated/api";
import { clinicDay } from "@/convex/clinicDate";

const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
const paymentColors: Record<string, string> = {
  Cash: "#047857",
  UPI: "#2563eb",
  Card: "#7c3aed",
  "Bank transfer": "#0e7490",
  Cheque: "#b45309",
  Other: "#be185d",
  Unspecified: "#64748b",
};
const freeMethod = "Free / Exempt";

function shiftDay(day: string, offset: number) {
  const date = new Date(`${day}T00:00:00+05:30`);
  return clinicDay(new Date(date.getTime() + offset * 86_400_000));
}

export function TodayCollections() {
  const [today, setToday] = useState(clinicDay);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [printCategory, setPrintCategory] = useState("All");
  const [printDoctor, setPrintDoctor] = useState("All");
  const day = selectedDay ?? today;
  const dayLabel = day.split("-").reverse().join("-");
  const { print, printLayout } = useRegisterPrint();

  useEffect(() => {
    const timer = window.setInterval(() => setToday(clinicDay()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  function selectDay(value: string) {
    if (value && value <= today) setSelectedDay(value === today ? null : value);
  }

  const entries = useQuery(api.payment_transactions.todayCollections, { day });
  const doctors = [...new Set((entries ?? []).map(entry => entry.doctor || "Unassigned"))].sort();
  const selectedEntries = (entries ?? []).filter(entry =>
    (printCategory === "All" || entry.category === printCategory) &&
    (printDoctor === "All" || (entry.doctor || "Unassigned") === printDoctor)
  );
  const totalsByMethod = new Map<string, number>();
  let total = 0;
  let freeCount = 0;

  for (const entry of selectedEntries) {
    if (entry.method === freeMethod) {
      freeCount++;
    } else {
      const amount = Math.round(entry.amount * 100);
      total += amount;
      totalsByMethod.set(entry.method, (totalsByMethod.get(entry.method) ?? 0) + amount);
    }
  }

  const chartData = Object.keys(paymentColors).flatMap((method) => {
    const amount = totalsByMethod.get(method);
    return amount ? [{ method, amount }] : [];
  });
  const methods = ["Cash", "UPI", ...chartData.map(({ method }) => method).filter((method) => method !== "Cash" && method !== "UPI")];

  function printCollections() {
    if (!selectedEntries.length) return;
    const title = `${dayLabel} IST · ${printDoctor === "All" ? "All doctors" : printDoctor} · ${printCategory === "All" ? "All categories" : printCategory}`;
    print(
      <table aria-label="Daily collections">
        <colgroup><col style={{ width: "22%" }} /><col style={{ width: "17%" }} /><col style={{ width: "24%" }} /><col style={{ width: "12%" }} /><col style={{ width: "15%" }} /><col style={{ width: "10%" }} /></colgroup>
        <thead>
          <tr><th colSpan={6}>Collections · {title} · Total received {currency.format(total / 100)} · Free / Exempt visits {freeCount}</th></tr>
          <tr><th scope="col">Patient</th><th scope="col">Doctor</th><th scope="col">Service / category</th><th scope="col">Method</th><th scope="col">Receipt</th><th scope="col" className="register-amount">Amount</th></tr>
        </thead>
        <tbody>
          {selectedEntries.map((entry) => (
            <tr key={entry.id}>
              <td>{entry.name}{entry.uhid && ` (${entry.uhid})`}</td>
              <td>{entry.doctor || "Unassigned"}</td>
              <td>{entry.service} · {entry.category}</td>
              <td>{entry.method}</td>
              <td>{entry.receiptNumber || "—"}</td>
              <td className="register-amount">{currency.format(entry.amount)}</td>
            </tr>
          ))}
        </tbody>
        <tbody aria-label="Collection totals by payment method">
          <tr><td colSpan={6} style={{ borderTop: "1px solid #111", paddingTop: "3mm", fontWeight: 700 }}>Payment method totals</td></tr>
          {methods.map(method => (
            <tr key={method}><td colSpan={5}>{method}</td><td className="register-amount">{currency.format((totalsByMethod.get(method) ?? 0) / 100)}</td></tr>
          ))}
          <tr><td colSpan={5}>Free / Exempt visits</td><td className="register-amount">{freeCount}</td></tr>
          <tr style={{ borderTop: "1px solid #111", fontWeight: 700 }}><td colSpan={5}>Grand total received</td><td className="register-amount">{currency.format(total / 100)}</td></tr>
        </tbody>
        <tfoot aria-hidden="true"><tr><td colSpan={6} /></tr></tfoot>
      </table>,
    );
  }

  return (
    <section aria-labelledby="today-collections" className="rounded-xl border border-slate-200/80 bg-white shadow-sm">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:px-6">
        <div>
          <h1 id="today-collections" className="text-2xl font-bold text-slate-900">{day === today ? "Today’s collections" : "Daily collections"}</h1>
          <p className="mt-1 text-sm text-slate-600">
            {dayLabel} IST · Posted receipts and free OPD visits
          </p>
          <p className="mt-1 text-xs text-slate-500">Mixed-service receipts are split between categories in proportion to each billed service.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-lg border border-slate-300 bg-white">
            <button type="button" aria-label="Previous collection day" onClick={() => selectDay(shiftDay(day, -1))} className="p-2 text-slate-700 hover:bg-slate-50">
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <input type="date" aria-label="Collection date" value={day} max={today} onChange={(event) => selectDay(event.target.value)} className="bg-transparent px-2 py-1.5 text-sm text-slate-800" />
            <button type="button" aria-label="Next collection day" disabled={day >= today} onClick={() => selectDay(shiftDay(day, 1))} className="p-2 text-slate-700 hover:bg-slate-50 disabled:opacity-40">
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>
          <select aria-label="Collection category" value={printCategory} onChange={event => setPrintCategory(event.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800">
            <option value="All">All categories</option><option>Consultation</option><option>Minor OT</option><option>Other</option>
          </select>
          <select aria-label="Collection doctor" value={printDoctor} onChange={event => setPrintDoctor(event.target.value)} className="max-w-48 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800">
            <option value="All">All doctors</option>{doctors.map(doctor => <option key={doctor}>{doctor}</option>)}
          </select>
          <BillingRegisterButton disabled={!selectedEntries.length} onClick={printCollections} label="Print collections" />
        </div>
        {printLayout}
      </header>
      {entries == null ? (
        <p role="status" className="p-6 text-sm text-slate-600">Loading collections…</p>
      ) : (
        <>
          <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-[1fr_1fr]">
            <div className="grid content-start gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3">
                <p className="text-sm font-medium text-emerald-800">Total received</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-950">{currency.format(total / 100)}</p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
                <p className="text-sm font-medium text-slate-700">Free / Exempt visits</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">{freeCount}</p>
              </div>
              <dl className="divide-y divide-slate-100 sm:col-span-2">
                {methods.map((method) => (
                  <div key={method} className="flex items-center justify-between gap-3 px-1 py-2.5 text-sm">
                    <dt className="flex items-center gap-2 text-slate-700">
                      <span aria-hidden="true" className="size-2.5 rounded-full" style={{ backgroundColor: paymentColors[method] }} />
                      {method}
                    </dt>
                    <dd className="font-semibold tabular-nums text-slate-900">{currency.format((totalsByMethod.get(method) ?? 0) / 100)}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <figure className="rounded-lg border border-slate-200 px-4 pt-4">
              <figcaption className="text-sm font-semibold text-slate-900">Money received by payment method</figcaption>
              {chartData.length ? (
                <div className="h-52 min-w-0" aria-hidden="true">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={chartData} dataKey="amount" nameKey="method" innerRadius="49%" outerRadius="80%" isAnimationActive={false}>
                        {chartData.map(({ method }) => <Cell key={method} fill={paymentColors[method]} />)}
                      </Pie>
                      <Tooltip formatter={(value) => currency.format(Number(value) / 100)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="flex h-52 items-center justify-center text-center text-sm text-slate-600">No payments recorded for this date.</p>
              )}
            </figure>
          </div>
          {selectedEntries.length > 0 && (
            <div className="overflow-x-auto border-t border-slate-100">
              <table className="w-full min-w-[540px] text-left text-sm">
                <caption className="px-5 py-3 text-left font-semibold text-slate-900 sm:px-6">Patient payments and free visits · {printCategory === "All" ? "All categories" : printCategory} · {printDoctor === "All" ? "All doctors" : printDoctor}</caption>
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th scope="col" className="px-5 py-2 font-medium sm:px-6">Patient</th>
                    <th scope="col" className="px-3 py-2 font-medium">Doctor</th>
                    <th scope="col" className="px-3 py-2 font-medium">Service / category</th>
                    <th scope="col" className="px-3 py-2 font-medium">Method</th>
                    <th scope="col" className="px-3 py-2 font-medium">Receipt</th>
                    <th scope="col" className="px-5 py-2 text-right font-medium sm:px-6">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {selectedEntries.map((entry) => (
                    <tr key={entry.id}>
                      <td className="px-5 py-2.5 sm:px-6">
                        <div className="font-medium text-slate-900">{entry.name}</div>
                        {entry.uhid && <div className="text-xs text-slate-600">{entry.uhid}</div>}
                      </td>
                      <td className="px-3 py-2.5">{entry.doctor || "Unassigned"}</td>
                      <td className="px-3 py-2.5"><div>{entry.service}</div><div className="text-xs text-slate-500">{entry.category}</div></td>
                      <td className="px-3 py-2.5">{entry.method}</td>
                      <td className="px-3 py-2.5">{entry.receiptNumber || "—"}</td>
                      <td className="whitespace-nowrap px-5 py-2.5 text-right font-semibold tabular-nums sm:px-6">{currency.format(entry.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {entries.length > 0 && selectedEntries.length === 0 && <p className="border-t border-slate-100 p-6 text-center text-sm text-slate-500">No collections match this doctor and category.</p>}
        </>
      )}
    </section>
  );
}
