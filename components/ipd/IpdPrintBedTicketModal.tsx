"use client";

import { BedDouble, CalendarDays, Printer, UserRound, X } from "lucide-react";
import { hospitalConfig } from "@/config/hospital";
import { formatDate } from "@/lib/utils";
import { IPDAdmission } from "./types";

interface IpdPrintBedTicketModalProps {
  isOpen: boolean;
  admission: IPDAdmission | null;
  onClose: () => void;
}

const titleCase = (value: string) =>
  value.replace(/\b\p{L}/gu, (letter) => letter.toLocaleUpperCase());

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char] || char);

export default function IpdPrintBedTicketModal({
  isOpen,
  admission,
  onClose,
}: IpdPrintBedTicketModalProps) {
  if (!isOpen || !admission) return null;

  const printTicket = () => {
    const printWindow = window.open("", "_blank", "width=900,height=700");
    if (!printWindow) return;
    const field = (label: string, value: string) => `<div class="field"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value || "—")}</strong></div>`;
    printWindow.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Bed ticket · ${escapeHtml(admission.ipdNumber)}</title><style>
      @page { size: A4 portrait; margin: 0; }
      * { box-sizing: border-box; }
      html, body { margin: 0; padding: 0; color: #111827; font-family: Arial, sans-serif; }
      .ticket { width: 210mm; height: 148mm; padding: 10mm 12mm; overflow: hidden; border-bottom: 1px dashed #94a3b8; }
      header { display: flex; justify-content: space-between; align-items: start; border-bottom: 2px solid #0f766e; padding-bottom: 4mm; }
      h1 { margin: 0; font-size: 16pt; text-transform: uppercase; } .address { margin: 1mm 0 0; font-size: 8.5pt; color: #475569; }
      .number { text-align: right; font-size: 9pt; } .number strong { display: block; font-size: 18pt; font-family: monospace; }
      h2 { margin: 5mm 0 4mm; font-size: 11pt; color: #0f766e; text-transform: uppercase; letter-spacing: .06em; }
      .patient { margin-bottom: 5mm; } .patient strong { font-size: 15pt; } .patient small { display: block; margin-top: 1mm; font-size: 9pt; }
      .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm 7mm; }
      .field { min-height: 12mm; border-bottom: 1px solid #cbd5e1; padding-bottom: 1.5mm; }
      .field span { display: block; font-size: 8pt; color: #64748b; margin-bottom: 1mm; } .field strong { display: block; font-size: 10pt; overflow-wrap: anywhere; }
      .wide { grid-column: 1 / -1; }
      @media screen { body { background: #e2e8f0; } .ticket { background: white; margin: 20px auto; box-shadow: 0 8px 30px #94a3b8; } }
    </style></head><body><div class="ticket"><header><div><h1>${escapeHtml(hospitalConfig.name)}</h1><p class="address">${escapeHtml(hospitalConfig.address.fullFormatted)}</p></div><div class="number">IPD Number<strong>${escapeHtml(admission.ipdNumber)}</strong></div></header><h2>Inpatient admission · Bed ticket</h2><div class="patient"><strong>${escapeHtml(titleCase(admission.name))}</strong><small>${escapeHtml(admission.age ? `${admission.age} years` : "Age not recorded")} · ${escapeHtml(admission.sex)}${admission.phone ? ` · ${escapeHtml(admission.phone)}` : ""}</small></div><div class="grid">${field("Ward / Room", admission.ward)}${field("Bed number", admission.bedNumber)}${field("Admission date", formatDate(admission.admissionDate))}${field("Admission time", admission.admissionTime)}${field("UHID / Reference", admission.uhid)}${field("Consultant doctor", admission.consultantDoctor)}<div class="wide">${field("Patient address", admission.address)}</div><div class="wide">${field("Provisional diagnosis", admission.provisionalDiagnosis)}</div></div></div><script>window.addEventListener('load', () => { setTimeout(() => window.print(), 200); });<\/script></body></html>`);
    printWindow.document.close();
  };

  return (
    <div className="ipd-bed-ticket-overlay fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="bed-ticket-title"
        className="ipd-bed-ticket-dialog flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        <div className="ipd-bed-ticket-controls flex items-center justify-between border-b border-slate-200 px-5 py-4 sm:px-6">
          <div>
            <h2
              id="bed-ticket-title"
              className="text-xl font-bold text-slate-950"
            >
              Admission card
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              Review the details before printing the bed ticket.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close admission card"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X size={20} />
          </button>
        </div>

        <div className="ipd-bed-ticket-preview min-h-0 overflow-y-auto bg-slate-50 p-4 sm:p-6">
          <div
            id="ipd-bed-ticket"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
          >
            <header className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-slate-900 pb-4">
              <div>
                <p className="text-lg font-extrabold uppercase tracking-tight text-slate-950">
                  {hospitalConfig.name}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  {hospitalConfig.address.fullFormatted}
                </p>
              </div>
              <div className="rounded-lg border border-slate-300 px-3 py-2 text-right">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  IPD no.
                </p>
                <p className="font-mono text-lg font-bold leading-tight text-slate-950">
                  {admission.ipdNumber}
                </p>
              </div>
            </header>

            <div className="py-4">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-emerald-800">
                Inpatient admission · Bed ticket
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                  <UserRound size={23} />
                </span>
                <div>
                  <h3 className="text-xl font-bold text-slate-950">
                    {titleCase(admission.name)}
                  </h3>
                  <p className="text-sm text-slate-600">
                    {admission.age
                      ? `${admission.age} years`
                      : "Age not recorded"}{" "}
                    · {admission.sex}{" "}
                    {admission.phone ? `· ${admission.phone}` : ""}
                  </p>
                </div>
              </div>
            </div>

            <section className="grid grid-cols-1 gap-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <BedDouble
                  size={19}
                  className="mt-0.5 shrink-0 text-emerald-800"
                />
                <div>
                  <p className="text-xs font-semibold text-emerald-900">
                    Assigned bed
                  </p>
                  <p className="mt-0.5 text-lg font-bold text-slate-950">
                    {admission.bedNumber}
                  </p>
                  <p className="text-sm text-slate-600">{admission.ward}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CalendarDays
                  size={19}
                  className="mt-0.5 shrink-0 text-emerald-800"
                />
                <div>
                  <p className="text-xs font-semibold text-emerald-900">
                    Admitted
                  </p>
                  <p className="mt-0.5 text-base font-bold text-slate-950">
                    {formatDate(admission.admissionDate)}
                  </p>
                  <p className="text-sm text-slate-600">
                    {admission.admissionTime || "Time not recorded"}
                  </p>
                </div>
              </div>
            </section>

            <section className="mt-5 grid grid-cols-1 gap-4 border-b border-slate-200 pb-5 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  UHID / Reference
                </p>
                <p className="mt-1 font-mono text-sm font-semibold text-slate-900">
                  {admission.uhid || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  Consultant doctor
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {admission.consultantDoctor || "—"}
                </p>
              </div>
            </section>

            <section className="mt-5">
              <p className="text-xs font-semibold text-slate-500">Patient address</p>
              <p className="mt-1 text-sm font-medium text-slate-900">{admission.address || "Not recorded"}</p>
            </section>

            <section className="mt-5">
              <p className="text-xs font-semibold text-slate-500">
                Provisional diagnosis
              </p>
              <p className="mt-1 text-sm font-medium text-slate-900">
                {admission.provisionalDiagnosis || "Not recorded"}
              </p>
            </section>
          </div>
        </div>

        <div className="ipd-bed-ticket-controls flex items-center justify-end gap-2 border-t border-slate-200 bg-white px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-lg border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
          <button
            type="button"
            onClick={printTicket}
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-emerald-700 px-5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            <Printer size={17} /> Print bed ticket
          </button>
        </div>
      </div>
    </div>
  );
}
