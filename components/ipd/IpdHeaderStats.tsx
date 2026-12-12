"use client";

import {
  Activity,
  BedDouble,
  CheckCircle2,
  ClipboardList,
  Plus,
  UserRoundPlus,
  Users,
  Wallet,
  X,
} from "lucide-react";

interface IpdStats {
  admittedCount: number;
  availableBeds: number;
  totalBeds: number;
  dischargedCount: number;
  totalActiveRevenue: number;
  totalAdvances: number;
  occupancyPercent: number;
}

interface IpdHeaderStatsProps {
  activeTab: "dashboard" | "admit" | "history";
  setActiveTab: (tab: "dashboard" | "admit" | "history") => void;
  stats: IpdStats;
  successToast: string | null;
  setSuccessToast: (msg: string | null) => void;
  onOpenOpdModal: () => void;
}

export default function IpdHeaderStats({
  activeTab,
  setActiveTab,
  stats,
  successToast,
  setSuccessToast,
  onOpenOpdModal,
}: IpdHeaderStatsProps) {
  return (
    <div className="space-y-4">
      <header className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm sm:px-7">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
              Inpatient department
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">
              IPD cases
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage admissions, beds, care and payments in one place.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onOpenOpdModal}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
            >
              <UserRoundPlus size={17} /> From OPD
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("admit")}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            >
              <Plus size={18} /> New admission
            </button>
          </div>
        </div>
        <nav
          aria-label="IPD sections"
          className="mt-5 flex flex-wrap gap-1 border-t border-slate-100 pt-4"
        >
          {(
            [
              {
                key: "dashboard",
                label: "Active cases",
                icon: Activity,
                count: stats.admittedCount,
              },
              {
                key: "history",
                label: "Discharged",
                icon: ClipboardList,
                count: stats.dischargedCount,
              },
              {
                key: "admit",
                label: "Admission form",
                icon: Users,
                count: null,
              },
            ] as const
          ).map(({ key, label, icon: Icon, count }) => (
            <button
              key={key}
              type="button"
              aria-current={activeTab === key ? "page" : undefined}
              onClick={() => setActiveTab(key)}
              className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold transition-colors ${activeTab === key ? "bg-emerald-50 text-emerald-900" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}
            >
              <Icon size={16} /> {label}
              {count !== null && (
                <span className="rounded-full bg-white px-2 py-0.5 text-xs tabular-nums text-slate-600">
                  {count}
                </span>
              )}
            </button>
          ))}
        </nav>
      </header>

      {successToast && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-950"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 size={18} />
            {successToast}
          </span>
          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setSuccessToast(null)}
            className="rounded-lg p-1 hover:bg-emerald-100"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {activeTab === "dashboard" && (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Admitted",
              value: String(stats.admittedCount),
              detail: "patients in care",
              icon: Users,
            },
            {
              label: "Available beds",
              value: `${stats.availableBeds} / ${stats.totalBeds}`,
              detail: `${stats.occupancyPercent}% occupied`,
              icon: BedDouble,
            },
            {
              label: "Running charges",
              value: `₹${stats.totalActiveRevenue.toLocaleString("en-IN")}`,
              detail: "active cases",
              icon: Wallet,
            },
            {
              label: "Payments received",
              value: `₹${stats.totalAdvances.toLocaleString("en-IN")}`,
              detail: "active cases",
              icon: CheckCircle2,
            },
          ].map(({ label, value, detail, icon: Icon }) => (
            <div
              key={label}
              className="flex items-start justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div>
                <p className="text-xs font-semibold text-slate-500">{label}</p>
                <p className="mt-1 text-2xl font-bold tabular-nums tracking-tight text-slate-950">
                  {value}
                </p>
                <p className="mt-1 text-xs text-slate-500">{detail}</p>
              </div>
              <Icon size={19} className="text-emerald-700" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
