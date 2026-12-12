"use client";

import { IndianRupee, Printer, X } from "lucide-react";
import { IPDAdmission, calculateRunningBill } from "./types";

interface IpdRecordPaymentModalProps {
  admission: IPDAdmission;
  editingAdvanceId: string | null;
  editingReceiptNumber: string;
  quickPaymentForm: {
    amount: string;
    mode: "Cash" | "UPI" | "Card" | "Bank Transfer" | "Cheque";
    date: string;
    notes: string;
    receivedBy: string;
  };
  setQuickPaymentForm: (value: any) => void;
  onClose: () => void;
  onSave: (printReceipt: boolean) => void;
}

const inputClass =
  "mt-1 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100";
const titleCase = (value: string) =>
  value.replace(/\b\p{L}/gu, (letter) => letter.toLocaleUpperCase());

export function IpdRecordPaymentModal({
  admission,
  editingAdvanceId,
  editingReceiptNumber,
  quickPaymentForm: form,
  setQuickPaymentForm,
  onClose,
  onSave,
}: IpdRecordPaymentModalProps) {
  const bill = calculateRunningBill(admission);
  const paid = (admission.advances || []).reduce(
    (sum, payment) => sum + (Number(payment.amount) || 0),
    0,
  );
  const balance = Math.max(0, bill.grossTotal - paid);
  const update = (change: Partial<typeof form>) =>
    setQuickPaymentForm({ ...form, ...change });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-5">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ipd-payment-title"
        className="flex max-h-[94vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        <header className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-5 sm:px-6">
          <div>
            <h2
              id="ipd-payment-title"
              className="text-xl font-bold text-slate-950"
            >
              {editingAdvanceId ? "Edit payment" : "Record payment"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {editingAdvanceId
                ? `Receipt ${editingReceiptNumber}`
                : "Enter the amount received from this patient."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close payment"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X size={20} />
          </button>
        </header>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
          <section className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-bold text-slate-950">
                  {titleCase(admission.name)}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  IPD {admission.ipdNumber} · UHID {admission.uhid}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  {admission.ward} · {admission.bedNumber}
                </p>
              </div>
              <div className="text-right text-xs text-slate-600">
                <p>
                  Paid{" "}
                  <span className="font-semibold text-slate-950">
                    ₹{paid.toLocaleString("en-IN")}
                  </span>
                </p>
                <p className="mt-1">
                  Balance{" "}
                  <span className="font-semibold text-slate-950">
                    ₹{balance.toLocaleString("en-IN")}
                  </span>
                </p>
              </div>
            </div>
          </section>

          <div>
            <label
              htmlFor="ipd-payment-amount"
              className="block text-sm font-semibold text-slate-800"
            >
              Amount received <span className="text-rose-600">*</span>
            </label>
            <div className="relative">
              <IndianRupee
                size={19}
                className="pointer-events-none absolute left-3 top-4 text-slate-500"
              />
              <input
                id="ipd-payment-amount"
                type="number"
                min="1"
                step="0.01"
                inputMode="decimal"
                autoFocus
                required
                value={form.amount}
                onChange={(event) => update({ amount: event.target.value })}
                placeholder="Enter amount"
                className={`${inputClass} h-12 pl-10 text-lg font-semibold`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="text-sm font-medium text-slate-700">
              Payment mode
              <select
                value={form.mode}
                onChange={(event) =>
                  update({ mode: event.target.value as typeof form.mode })
                }
                className={inputClass}
              >
                <option value="Cash">Cash</option>
                <option value="UPI">UPI</option>
                <option value="Card">Card</option>
                <option value="Bank Transfer">Bank transfer</option>
                <option value="Cheque">Cheque</option>
              </select>
            </label>
            <label className="text-sm font-medium text-slate-700">
              Payment date
              <input
                type="date"
                value={form.date}
                onChange={(event) => update({ date: event.target.value })}
                className={inputClass}
              />
            </label>
          </div>

          <label className="block text-sm font-medium text-slate-700">
            Notes <span className="font-normal text-slate-500">(optional)</span>
            <input
              value={form.notes}
              onChange={(event) => update({ notes: event.target.value })}
              placeholder="e.g. Part payment"
              className={inputClass}
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Received by
            <input
              value={form.receivedBy}
              onChange={(event) => update({ receivedBy: event.target.value })}
              className={inputClass}
            />
          </label>
        </div>

        <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 bg-white px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-lg border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onSave(false)}
            className="h-11 rounded-lg border border-emerald-700 px-4 text-sm font-semibold text-emerald-800 hover:bg-emerald-50"
          >
            {editingAdvanceId ? "Save changes" : "Save payment"}
          </button>
          <button
            type="button"
            onClick={() => onSave(true)}
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            <Printer size={17} />{" "}
            {editingAdvanceId ? "Save & print" : "Save & print receipt"}
          </button>
        </footer>
      </div>
    </div>
  );
}
