"use client";

import { useMemo, useState } from "react";
import { CalendarDays, FileText, Pencil, Receipt, Search } from "lucide-react";
import { IPDAdmission, calculateRunningBill } from "./types";
import { formatDate } from "@/lib/utils";

interface IpdDischargedArchiveTabProps {
  dischargedAdmissions: IPDAdmission[];
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onOpenEditAdmission: (adm: IPDAdmission) => void;
  onOpenDischargeModal: (adm: IPDAdmission) => void;
  onGenerateFinalBill: (adm: IPDAdmission) => void;
  onOpenPatientReceipt: (adm: IPDAdmission) => void;
  onOpenPrintDischarge: (adm: IPDAdmission) => void;
}

const money = (value: number) => `₹${value.toLocaleString("en-IN")}`;

export default function IpdDischargedArchiveTab({
  dischargedAdmissions,
  searchQuery,
  setSearchQuery,
  onOpenEditAdmission,
  onOpenDischargeModal,
  onGenerateFinalBill,
  onOpenPatientReceipt,
  onOpenPrintDischarge,
}: IpdDischargedArchiveTabProps) {
  const [date, setDate] = useState("");
  const [doctor, setDoctor] = useState("All");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const doctors = [
    ...new Set(
      dischargedAdmissions
        .map((admission) => admission.consultantDoctor)
        .filter(Boolean),
    ),
  ];
  const filtered = useMemo(
    () =>
      dischargedAdmissions.filter((admission) => {
        if (
          date &&
          admission.admissionDate !== date &&
          admission.dischargeDate !== date
        )
          return false;
        if (doctor !== "All" && admission.consultantDoctor !== doctor)
          return false;
        const query = searchQuery.trim().toLowerCase();
        return (
          !query ||
          [
            admission.name,
            admission.phone,
            admission.ipdNumber,
            admission.uhid,
            admission.bedNumber,
            admission.ward,
          ].some((value) =>
            String(value || "")
              .toLowerCase()
              .includes(query),
          )
        );
      }),
    [dischargedAdmissions, date, doctor, searchQuery],
  );
  const selected =
    dischargedAdmissions.find((admission) => admission.id === selectedId) ||
    null;

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-lg font-bold text-slate-950">
              Discharged cases
            </h2>
            <p className="text-sm text-slate-500">
              Find a completed stay and open its summary or bill.
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700">
            {filtered.length} records
          </span>
        </div>
        <div className="flex flex-wrap gap-2 border-b border-slate-200 bg-slate-50/70 px-5 py-3 sm:px-6">
          <label className="relative min-w-[220px] flex-1 sm:max-w-md">
            <span className="sr-only">Search discharged cases</span>
            <Search
              size={18}
              className="pointer-events-none absolute left-3 top-3 text-slate-400"
            />
            <input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search name, phone, IPD number or bed"
              className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-3 text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
            />
          </label>
          <label>
            <span className="sr-only">Filter by date</span>
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700"
            />
          </label>
          <label>
            <span className="sr-only">Filter by doctor</span>
            <select
              value={doctor}
              onChange={(event) => setDoctor(event.target.value)}
              className="h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700"
            >
              <option value="All">All doctors</option>
              {doctors.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          {(searchQuery || date || doctor !== "All") && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setDate("");
                setDoctor("All");
              }}
              className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Clear filters
            </button>
          )}
        </div>
        {filtered.length ? (
          <>
            <div className="divide-y divide-slate-100 md:hidden">
              {filtered.map((admission) => (
                <button
                  key={admission.id}
                  type="button"
                  onClick={() => setSelectedId(admission.id)}
                  className="block w-full px-5 py-4 text-left hover:bg-slate-50"
                >
                  <strong className="block text-base text-slate-950">
                    {admission.name}
                  </strong>
                  <span className="mt-0.5 block text-xs text-slate-500">
                    IPD {admission.ipdNumber} · {admission.uhid}
                  </span>
                  <span className="mt-3 flex items-end justify-between gap-3 text-sm">
                    <span className="text-slate-600">
                      Discharged{" "}
                      {admission.dischargeDate
                        ? formatDate(admission.dischargeDate)
                        : "—"}
                      <span className="block text-xs text-slate-500">
                        {admission.bedNumber} · {admission.ward}
                      </span>
                    </span>
                    <span className="font-bold tabular-nums text-slate-900">
                      {money(
                        admission.finalSettlement?.netTotal ??
                          calculateRunningBill(admission).grossTotal,
                      )}
                    </span>
                  </span>
                </button>
              ))}
            </div>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[800px] text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3">IPD / Patient</th>
                    <th className="px-4 py-3">Room & bed</th>
                    <th className="px-4 py-3">Admitted</th>
                    <th className="px-4 py-3">Discharged</th>
                    <th className="px-4 py-3">Doctor</th>
                    <th className="px-4 py-3 text-right">Final bill</th>
                    <th className="px-5 py-3 text-right">Case</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((admission) => (
                    <tr
                      key={admission.id}
                      className={
                        selectedId === admission.id
                          ? "bg-emerald-50/60"
                          : "hover:bg-slate-50"
                      }
                    >
                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => setSelectedId(admission.id)}
                          className="text-left"
                        >
                          <span className="font-bold text-slate-950">
                            {admission.name}
                          </span>
                          <span className="block text-xs text-slate-500">
                            IPD {admission.ipdNumber} · {admission.uhid} ·{" "}
                            {admission.age}y {admission.sex}
                          </span>
                        </button>
                      </td>
                      <td className="px-4 py-4 text-slate-700">
                        {admission.bedNumber}
                        <span className="block text-xs text-slate-500">
                          {admission.ward}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-slate-700">
                        {formatDate(admission.admissionDate)}
                      </td>
                      <td className="px-4 py-4 text-slate-700">
                        {admission.dischargeDate
                          ? formatDate(admission.dischargeDate)
                          : "—"}
                      </td>
                      <td className="px-4 py-4 text-slate-700">
                        {admission.consultantDoctor}
                      </td>
                      <td className="px-4 py-4 text-right font-bold tabular-nums text-slate-900">
                        {money(
                          admission.finalSettlement?.netTotal ??
                            calculateRunningBill(admission).grossTotal,
                        )}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedId(admission.id)}
                          className="min-h-9 rounded-lg border border-emerald-200 bg-emerald-50 px-3 font-semibold text-emerald-800 hover:bg-emerald-100"
                        >
                          Open
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="px-6 py-14 text-center">
            <CalendarDays size={30} className="mx-auto text-slate-300" />
            <p className="mt-3 font-semibold text-slate-800">
              No discharged cases found
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Try a different search or date.
            </p>
          </div>
        )}
      </section>

      {selected && (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 px-5 py-5 sm:px-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                Completed IPD stay
              </p>
              <h2 className="mt-1 text-2xl font-bold text-slate-950">
                {selected.name}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                IPD {selected.ipdNumber} · {selected.uhid} · {selected.phone}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              className="text-sm font-semibold text-slate-500 hover:text-slate-900"
            >
              Close
            </button>
          </div>
          <div className="grid gap-4 border-b border-slate-200 bg-slate-50/70 px-5 py-4 sm:grid-cols-2 lg:grid-cols-4 sm:px-6">
            {[
              ["Admitted", formatDate(selected.admissionDate)],
              [
                "Discharged",
                selected.dischargeDate
                  ? formatDate(selected.dischargeDate)
                  : "—",
              ],
              ["Bed", `${selected.bedNumber} · ${selected.ward}`],
              [
                "Final billed",
                money(
                  selected.finalSettlement?.netTotal ??
                    calculateRunningBill(selected).grossTotal,
                ),
              ],
            ].map(([label, value]) => (
              <div key={label}>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {label}
                </p>
                <p className="mt-1 font-semibold text-slate-900">{value}</p>
              </div>
            ))}
          </div>
          <div className="grid gap-4 px-5 py-5 sm:grid-cols-2 sm:px-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Final diagnosis
              </p>
              <p className="mt-1 text-sm text-slate-800">
                {selected.dischargeSummary?.finalDiagnosis ||
                  selected.provisionalDiagnosis ||
                  "—"}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Condition at discharge
              </p>
              <p className="mt-1 text-sm text-slate-800">
                {selected.dischargeSummary?.conditionAtDischarge || "—"}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 border-t border-slate-200 px-5 py-4 sm:px-6">
            {[
              {
                label: "Discharge summary",
                icon: FileText,
                click: () => onOpenPrintDischarge(selected),
              },
              {
                label: "Final bill",
                icon: Receipt,
                click: () => onGenerateFinalBill(selected),
              },
              {
                label: "Receipts",
                icon: Receipt,
                click: () => onOpenPatientReceipt(selected),
              },
              {
                label: "Edit case",
                icon: Pencil,
                click: () => onOpenEditAdmission(selected),
              },
              {
                label: "Edit bill & settlement",
                icon: Pencil,
                click: () => onOpenDischargeModal(selected),
              },
            ].map(({ label, icon: Icon, click }) => (
              <button
                key={label}
                type="button"
                onClick={click}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Icon size={15} />
                {label}
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
