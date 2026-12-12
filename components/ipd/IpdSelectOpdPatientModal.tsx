"use client";

import { CalendarDays, Search, UserRound, X } from "lucide-react";

interface IpdSelectOpdPatientModalProps {
  isOpen: boolean;
  onClose: () => void;
  opdPatients: any[];
  selectedOpdDate: string;
  setSelectedOpdDate: (date: string) => void;
  opdSearchQuery: string;
  setOpdSearchQuery: (query: string) => void;
  onSelectOpdPatient: (patient: any) => void;
}

const localDate = (offset = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const titleCase = (value: string) =>
  value.replace(/\b\p{L}/gu, (letter) => letter.toLocaleUpperCase());

export default function IpdSelectOpdPatientModal({
  isOpen,
  onClose,
  opdPatients,
  selectedOpdDate,
  setSelectedOpdDate,
  opdSearchQuery,
  setOpdSearchQuery,
  onSelectOpdPatient,
}: IpdSelectOpdPatientModalProps) {
  if (!isOpen) return null;

  const query = opdSearchQuery.trim().toLowerCase();
  const filtered = opdPatients.filter((patient) => {
    const registeredDate = patient.registeredAt?.slice(0, 10) || "";
    if (selectedOpdDate && registeredDate !== selectedOpdDate) return false;
    if (!query) return true;
    return [
      patient.name,
      patient.phone,
      patient.uhid,
      patient.token,
      patient.doctor,
    ].some((value) =>
      String(value || "")
        .toLowerCase()
        .includes(query),
    );
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="opd-picker-title"
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-5 sm:px-6">
          <div>
            <h2
              id="opd-picker-title"
              className="text-xl font-bold text-slate-950"
            >
              Choose an OPD patient
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Selecting a patient fills their details in the admission form.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close OPD patient picker"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X size={20} />
          </button>
        </header>

        <div className="space-y-3 border-b border-slate-200 bg-slate-50/70 px-5 py-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <label className="relative min-w-44 flex-1 sm:flex-none">
              <CalendarDays
                size={17}
                className="pointer-events-none absolute left-3 top-3 text-slate-400"
              />
              <span className="sr-only">OPD visit date</span>
              <input
                type="date"
                value={selectedOpdDate}
                onChange={(event) => setSelectedOpdDate(event.target.value)}
                className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-3 text-sm focus:border-emerald-700 focus:outline-none"
              />
            </label>
            {[
              { label: "Today", date: localDate() },
              { label: "Yesterday", date: localDate(-1) },
              { label: "All dates", date: "" },
            ].map((option) => (
              <button
                key={option.label}
                type="button"
                onClick={() => setSelectedOpdDate(option.date)}
                className={`h-11 rounded-lg border px-3 text-sm font-semibold ${selectedOpdDate === option.date ? "border-emerald-700 bg-emerald-700 text-white" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"}`}
              >
                {option.label}
              </button>
            ))}
          </div>
          <label className="relative block">
            <Search
              size={18}
              className="pointer-events-none absolute left-3 top-3 text-slate-400"
            />
            <span className="sr-only">Search OPD patients</span>
            <input
              value={opdSearchQuery}
              onChange={(event) => setOpdSearchQuery(event.target.value)}
              placeholder="Search name, phone, UHID or token"
              className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-3 text-sm focus:border-emerald-700 focus:outline-none"
            />
          </label>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
            {filtered.length} patient{filtered.length === 1 ? "" : "s"}
          </p>
          {filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 px-6 py-12 text-center">
              <UserRound size={28} className="mx-auto text-slate-400" />
              <p className="mt-3 font-semibold text-slate-800">
                No patients found
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Try another date or search term.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 rounded-xl border border-slate-200">
              {filtered.map((patient) => (
                <div
                  key={patient.id}
                  className="flex flex-wrap items-center gap-3 px-4 py-3 hover:bg-slate-50 sm:flex-nowrap"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                    <UserRound size={19} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-950">
                      {titleCase(String(patient.name || "Unknown patient"))}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {patient.age ? `${patient.age} yrs · ` : ""}
                      {patient.sex || ""}
                      {patient.phone ? ` · ${patient.phone}` : ""}
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                      {patient.uhid || "No UHID"} · Token {patient.token || "—"}{" "}
                      · {patient.doctor || "General OPD"}
                      {patient.registeredAt
                        ? ` · ${patient.registeredAt.slice(0, 10)}`
                        : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectOpdPatient(patient)}
                    className="min-h-10 w-full rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-800 sm:w-auto"
                  >
                    Select patient
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
