"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeftRight,
  BedDouble,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  IndianRupee,
  Pencil,
  Plus,
  Printer,
  Receipt,
  Search,
  Settings2,
  Stethoscope,
  X,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import {
  IPDAdmission,
  WardBedConfigItem,
  calculateRunningBill,
  calculateStayDays,
} from "./types";

interface IpdBedMatrixTabProps {
  wardBedConfig: WardBedConfigItem[];
  occupiedBeds: Map<string, IPDAdmission>;
  activeAdmissions: IPDAdmission[];
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedWardFilter: string;
  setSelectedWardFilter: (ward: string) => void;
  selectedDoctorFilter: string;
  setSelectedDoctorFilter: (doc: string) => void;
  onOpenBedConfigModal: () => void;
  onSelectBedForAdmit: (ward: string, bed: string) => void;
  onOpenProfile: (adm: IPDAdmission) => void;
  onOpenBilling: (adm: IPDAdmission) => void;
  onOpenRecordPayment: (adm: IPDAdmission) => void;
  onOpenPatientReceipt: (adm: IPDAdmission) => void;
  onOpenEditAdmission: (adm: IPDAdmission) => void;
  onOpenDischarge: (adm: IPDAdmission) => void;
  onOpenPrintTicket: (adm: IPDAdmission) => void;
  onOpenTransferBed: (adm: IPDAdmission) => void;
  onSwitchToAdmitTab: () => void;
}

const money = (value: number) => `₹${value.toLocaleString("en-IN")}`;
const action =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600";

export default function IpdBedMatrixTab(props: IpdBedMatrixTabProps) {
  const {
    wardBedConfig,
    occupiedBeds,
    activeAdmissions,
    searchQuery,
    setSearchQuery,
    selectedWardFilter,
    setSelectedWardFilter,
    selectedDoctorFilter,
    setSelectedDoctorFilter,
    onOpenBedConfigModal,
    onSelectBedForAdmit,
    onOpenProfile,
    onOpenBilling,
    onOpenRecordPayment,
    onOpenPatientReceipt,
    onOpenEditAdmission,
    onOpenDischarge,
    onOpenPrintTicket,
    onOpenTransferBed,
    onSwitchToAdmitTab,
  } = props;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [caseTab, setCaseTab] = useState<"bills" | "payments" | "clinical">(
    "bills",
  );
  const [showBeds, setShowBeds] = useState(false);
  const selected = activeAdmissions.find((a) => a.id === selectedId) || null;
  const doctors = [
    ...new Set(activeAdmissions.map((a) => a.consultantDoctor).filter(Boolean)),
  ];
  const filtered = useMemo(
    () =>
      activeAdmissions.filter((adm) => {
        if (selectedWardFilter !== "All" && adm.ward !== selectedWardFilter)
          return false;
        if (
          selectedDoctorFilter !== "All" &&
          adm.consultantDoctor !== selectedDoctorFilter
        )
          return false;
        const query = searchQuery.trim().toLowerCase();
        if (!query) return true;
        return [
          adm.name,
          adm.phone,
          adm.ipdNumber,
          adm.uhid,
          adm.ward,
          adm.bedNumber,
          adm.consultantDoctor,
          adm.provisionalDiagnosis,
        ].some((value) =>
          String(value || "")
            .toLowerCase()
            .includes(query),
        );
      }),
    [activeAdmissions, selectedWardFilter, selectedDoctorFilter, searchQuery],
  );
  const openCase = (adm: IPDAdmission) => {
    setSelectedId(adm.id);
    setCaseTab("bills");
    requestAnimationFrame(() =>
      document
        .getElementById("ipd-case-workspace")
        ?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  };

  return (
    <div className="space-y-5">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-lg font-bold text-slate-950">
              Admitted patients
            </h2>
            <p className="text-sm text-slate-500">
              Open a case to review the stay, charges and payments.
            </p>
          </div>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-800">
            {filtered.length} active
          </span>
        </div>
        <div className="flex flex-wrap gap-2 border-b border-slate-200 bg-slate-50/70 px-5 py-3 sm:px-6">
          <label className="relative min-w-[220px] flex-1 sm:max-w-md">
            <Search
              size={18}
              className="pointer-events-none absolute left-3 top-3 text-slate-400"
            />
            <span className="sr-only">Search IPD patients</span>
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, phone, IPD number or bed"
              className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-3 text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
            />
          </label>
          <label>
            <span className="sr-only">Filter by room</span>
            <select
              value={selectedWardFilter}
              onChange={(e) => setSelectedWardFilter(e.target.value)}
              className="h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700"
            >
              <option value="All">All rooms</option>
              {wardBedConfig.map((w) => (
                <option key={w.ward} value={w.ward}>
                  {w.ward}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="sr-only">Filter by doctor</span>
            <select
              value={selectedDoctorFilter}
              onChange={(e) => setSelectedDoctorFilter(e.target.value)}
              className="h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700"
            >
              <option value="All">All doctors</option>
              {doctors.map((doctor) => (
                <option key={doctor} value={doctor}>
                  {doctor}
                </option>
              ))}
            </select>
          </label>
          {(searchQuery ||
            selectedWardFilter !== "All" ||
            selectedDoctorFilter !== "All") && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedWardFilter("All");
                setSelectedDoctorFilter("All");
              }}
              className={action}
            >
              Clear filters
            </button>
          )}
        </div>
        {filtered.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <BedDouble size={34} className="mx-auto text-slate-300" />
            <p className="mt-3 font-semibold text-slate-800">No cases found</p>
            <p className="mt-1 text-sm text-slate-500">
              Change the filters or create a new admission.
            </p>
            <button
              type="button"
              onClick={onSwitchToAdmitTab}
              className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white"
            >
              <Plus size={16} /> New admission
            </button>
          </div>
        ) : (
          <>
            <div className="divide-y divide-slate-100 md:hidden">
              {filtered.map((adm) => {
                const bill = calculateRunningBill(adm);
                return (
                  <button
                    key={adm.id}
                    type="button"
                    onClick={() => openCase(adm)}
                    className="block w-full px-5 py-4 text-left hover:bg-emerald-50/50"
                  >
                    <span className="flex items-start justify-between gap-3">
                      <span>
                        <strong className="block text-base text-slate-950">
                          {adm.name}
                        </strong>
                        <span className="mt-0.5 block text-xs text-slate-500">
                          IPD {adm.ipdNumber} · {adm.uhid}
                        </span>
                      </span>
                      <ChevronRight
                        size={18}
                        className="mt-1 shrink-0 text-slate-400"
                      />
                    </span>
                    <span className="mt-3 grid grid-cols-2 gap-2 text-sm">
                      <span className="text-slate-600">
                        {adm.bedNumber || "Bed pending"}
                        <span className="block text-xs text-slate-500">
                          {adm.ward}
                        </span>
                      </span>
                      <span className="text-right font-semibold text-rose-700">
                        Due {money(bill.balanceDue)}
                        <span className="block text-xs font-normal text-slate-500">
                          Paid {money(bill.totalAdvances)}
                        </span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[880px] text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3">IPD / Patient</th>
                    <th className="px-4 py-3">Room & bed</th>
                    <th className="px-4 py-3">Admitted</th>
                    <th className="px-4 py-3">Doctor</th>
                    <th className="px-4 py-3 text-right">Billed</th>
                    <th className="px-4 py-3 text-right">Paid</th>
                    <th className="px-4 py-3 text-right">Due</th>
                    <th className="px-5 py-3 text-right">Case</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((adm) => {
                    const bill = calculateRunningBill(adm);
                    return (
                      <tr
                        key={adm.id}
                        className={`hover:bg-emerald-50/40 ${selectedId === adm.id ? "bg-emerald-50/60" : ""}`}
                      >
                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() => openCase(adm)}
                            className="text-left"
                          >
                            <span className="font-bold text-slate-950 hover:text-emerald-800">
                              {adm.name}
                            </span>
                            <span className="mt-0.5 block text-xs text-slate-500">
                              IPD {adm.ipdNumber} · {adm.uhid} · {adm.age}y{" "}
                              {adm.sex}
                            </span>
                          </button>
                        </td>
                        <td className="px-4 py-4 font-medium text-slate-800">
                          {adm.bedNumber || "Bed pending"}
                          <span className="block text-xs font-normal text-slate-500">
                            {adm.ward}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-slate-700">
                          {formatDate(adm.admissionDate)}
                          <span className="block text-xs text-slate-500">
                            Day {calculateStayDays(adm.admissionDate)}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-slate-700">
                          {adm.consultantDoctor}
                        </td>
                        <td className="px-4 py-4 text-right tabular-nums text-slate-700">
                          {money(bill.grossTotal)}
                        </td>
                        <td className="px-4 py-4 text-right tabular-nums text-emerald-700">
                          {money(bill.totalAdvances)}
                        </td>
                        <td
                          className={`px-4 py-4 text-right font-bold tabular-nums ${bill.balanceDue > 0 ? "text-rose-700" : "text-slate-800"}`}
                        >
                          {money(bill.balanceDue)}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => openCase(adm)}
                            className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3 font-semibold text-emerald-800 hover:bg-emerald-100"
                          >
                            Open <ChevronRight size={15} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      {selected &&
        (() => {
          const bill = calculateRunningBill(selected);
          const charges = [
            ...(bill.bedCharges
              ? [{ label: "Bed charges", date: "", amount: bill.bedCharges }]
              : []),
            ...(bill.nursingCharges
              ? [
                  {
                    label: "Nursing charges",
                    date: "",
                    amount: bill.nursingCharges,
                  },
                ]
              : []),
            ...(bill.doctorCharges
              ? [
                  {
                    label: "Doctor charges",
                    date: "",
                    amount: bill.doctorCharges,
                  },
                ]
              : []),
            ...(selected.customCharges || []).map((c) => ({
              label: c.description,
              date: c.date,
              amount: Number(c.amount) || 0,
            })),
            ...(selected.investigations || []).map((i) => ({
              label: i.name,
              date: i.date,
              amount: Number(i.cost) || 0,
            })),
            ...(selected.procedures || []).map((p) => ({
              label: p.name,
              date: p.date,
              amount: Number(p.cost) || 0,
            })),
          ];
          return (
            <section
              id="ipd-case-workspace"
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 px-5 py-5 sm:px-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-2xl font-bold text-slate-950">
                      {selected.name}
                    </h2>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                      Admitted
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">
                    {selected.age}y · {selected.sex} · {selected.phone} · UHID{" "}
                    {selected.uhid}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  aria-label="Close case"
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                >
                  <X size={19} />
                </button>
              </div>
              <div className="grid gap-4 border-b border-slate-200 bg-slate-50/70 px-5 py-4 sm:grid-cols-2 lg:grid-cols-4 sm:px-6">
                {[
                  ["IPD number", selected.ipdNumber],
                  [
                    "Admitted",
                    `${formatDate(selected.admissionDate)} ${selected.admissionTime || ""}`,
                  ],
                  [
                    "Bed",
                    `${selected.bedNumber || "Pending"} · ${selected.ward}`,
                  ],
                  ["Consultant", selected.consultantDoctor],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      {label}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-900">
                      {value}
                    </p>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenBilling(selected)}
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-800"
                  >
                    <Plus size={16} /> Add bill / charge
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenRecordPayment(selected)}
                    className={action}
                  >
                    <IndianRupee size={16} /> Record payment
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenProfile(selected)}
                    className={action}
                  >
                    <Stethoscope size={16} /> Clinical sheet
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenEditAdmission(selected)}
                    className={action}
                  >
                    <Pencil size={15} /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenTransferBed(selected)}
                    className={action}
                  >
                    <ArrowLeftRight size={15} /> Transfer bed
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenPrintTicket(selected)}
                    className={action}
                  >
                    <Printer size={15} /> Bed ticket
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenDischarge(selected)}
                    className={`${action} text-amber-800`}
                  >
                    Discharge
                  </button>
                </div>
              </div>
              <div className="grid gap-3 border-y border-slate-200 bg-slate-50/70 px-5 py-4 sm:grid-cols-3 sm:px-6">
                {[
                  ["Total billed", bill.grossTotal, "text-slate-950"],
                  ["Paid", bill.totalAdvances, "text-emerald-700"],
                  [
                    "Due",
                    bill.balanceDue,
                    bill.balanceDue > 0 ? "text-rose-700" : "text-slate-950",
                  ],
                ].map(([label, amount, color]) => (
                  <div key={String(label)}>
                    <p className="text-xs font-semibold text-slate-500">
                      {label}
                    </p>
                    <p
                      className={`mt-1 text-2xl font-bold tabular-nums ${color}`}
                    >
                      {money(Number(amount))}
                    </p>
                  </div>
                ))}
              </div>
              <div className="flex gap-1 overflow-x-auto border-b border-slate-200 px-5 sm:px-6">
                {(["bills", "payments", "clinical"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setCaseTab(tab)}
                    className={`min-h-12 whitespace-nowrap border-b-2 px-4 text-sm font-semibold capitalize ${caseTab === tab ? "border-emerald-700 text-emerald-800" : "border-transparent text-slate-500 hover:text-slate-800"}`}
                  >
                    {tab === "bills"
                      ? `Bills (${charges.length})`
                      : tab === "payments"
                        ? `Payments (${selected.advances?.length || 0})`
                        : "Clinical"}
                  </button>
                ))}
              </div>
              {caseTab === "bills" && (
                <div className="px-5 py-5 sm:px-6">
                  {charges.length ? (
                    <div className="overflow-x-auto rounded-xl border border-slate-200">
                      <table className="w-full min-w-[520px] text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                          <tr>
                            <th className="px-4 py-3">Service / charge</th>
                            <th className="px-4 py-3">Date</th>
                            <th className="px-4 py-3 text-right">Amount</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {charges.map((c, index) => (
                            <tr key={`${c.label}-${index}`}>
                              <td className="px-4 py-3 font-medium text-slate-800">
                                {c.label}
                              </td>
                              <td className="px-4 py-3 text-slate-500">
                                {c.date ? formatDate(c.date) : "—"}
                              </td>
                              <td className="px-4 py-3 text-right font-semibold tabular-nums text-slate-800">
                                {money(c.amount)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-slate-300 px-5 py-8 text-center">
                      <Receipt size={24} className="mx-auto text-slate-400" />
                      <p className="mt-2 font-semibold text-slate-700">
                        No charges recorded
                      </p>
                      <p className="text-sm text-slate-500">
                        Add a bill when a service is provided.
                      </p>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => onOpenBilling(selected)}
                    className="mt-4 text-sm font-semibold text-emerald-700 hover:underline"
                  >
                    Open full billing ledger →
                  </button>
                </div>
              )}
              {caseTab === "payments" && (
                <div className="px-5 py-5 sm:px-6">
                  {selected.advances?.length ? (
                    <div className="space-y-2">
                      {selected.advances.map((payment) => (
                        <div
                          key={payment.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3"
                        >
                          <div>
                            <p className="font-semibold text-slate-900">
                              {money(Number(payment.amount) || 0)}{" "}
                              <span className="text-sm font-normal text-slate-500">
                                · {payment.mode}
                              </span>
                            </p>
                            <p className="text-xs text-slate-500">
                              {payment.receiptNumber} ·{" "}
                              {formatDate(payment.date)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onOpenPatientReceipt(selected)}
                            className={action}
                          >
                            <Receipt size={15} /> Receipt
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="rounded-xl border border-dashed border-slate-300 px-5 py-8 text-center text-sm text-slate-500">
                      No payments recorded.
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => onOpenRecordPayment(selected)}
                    className="mt-4 text-sm font-semibold text-emerald-700 hover:underline"
                  >
                    Record a payment →
                  </button>
                </div>
              )}
              {caseTab === "clinical" && (
                <div className="grid gap-4 px-5 py-5 sm:grid-cols-2 sm:px-6">
                  <div className="rounded-xl border border-slate-200 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Provisional diagnosis
                    </p>
                    <p className="mt-2 text-sm font-medium text-slate-900">
                      {selected.provisionalDiagnosis || "No diagnosis recorded"}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Care recorded
                    </p>
                    <p className="mt-2 text-sm text-slate-800">
                      {selected.vitals?.length || 0} vitals ·{" "}
                      {selected.doctorNotes?.length || 0} doctor notes ·{" "}
                      {selected.medications?.length || 0} medicines
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenProfile(selected)}
                    className={`${action} sm:col-span-2 sm:justify-self-start`}
                  >
                    <ClipboardList size={16} /> Open clinical sheet
                  </button>
                </div>
              )}
            </section>
          );
        })()}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-lg font-bold text-slate-950">Bed board</h2>
            <p className="text-sm text-slate-500">
              Select an occupied bed to open its case or a vacant bed to admit a
              patient.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onOpenBedConfigModal}
              className={action}
            >
              <Settings2 size={16} /> Beds & rates
            </button>
            <button
              type="button"
              onClick={() => setShowBeds((value) => !value)}
              aria-expanded={showBeds}
              className={action}
            >
              {showBeds ? "Hide beds" : "Show beds"}
              <ChevronDown size={16} className={showBeds ? "rotate-180" : ""} />
            </button>
          </div>
        </div>
        {showBeds && (
          <div className="grid gap-3 border-t border-slate-200 bg-slate-50/60 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:p-5">
            {wardBedConfig.map((ward) => (
              <div
                key={ward.ward}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-slate-900">{ward.ward}</h3>
                  <span className="text-xs text-slate-500">
                    {ward.beds.filter((bed) => occupiedBeds.has(bed)).length}/
                    {ward.beds.length} used
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {money(ward.dailyRate)} / day
                </p>
                <div className="mt-3 space-y-2">
                  {ward.beds.map((bed) => {
                    const admission = occupiedBeds.get(bed);
                    return (
                      <button
                        key={bed}
                        type="button"
                        onClick={() =>
                          admission
                            ? openCase(admission)
                            : onSelectBedForAdmit(ward.ward, bed)
                        }
                        className={`flex min-h-12 w-full items-center justify-between rounded-lg border px-3 text-left text-sm ${admission ? "border-amber-200 bg-amber-50 text-amber-950 hover:bg-amber-100" : "border-emerald-200 bg-emerald-50 text-emerald-900 hover:bg-emerald-100"}`}
                      >
                        <span>
                          <strong className="block">{bed}</strong>
                          <span className="text-xs">
                            {admission ? admission.name : "Vacant · admit"}
                          </span>
                        </span>
                        <ChevronRight size={16} />
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
