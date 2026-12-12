"use client";

import React from "react";
import { BedDouble, Save, X } from "lucide-react";
import { WardBedConfigItem, IPDAdmission, DOCTORS, DEPARTMENTS } from "./types";

interface IpdEditAdmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  editAdmissionForm: {
    id: string;
    name: string;
    age: string;
    sex: "Male" | "Female" | "Other";
    phone: string;
    address: string;
    uhid: string;
    ipdNumber: string;
    department: string;
    consultantDoctor: string;
    ward: string;
    isCustomWard: boolean;
    bedNumber: string;
    isCustomBed: boolean;
    dailyRate: number;
    nursingRatePerDay: number;
    doctorRatePerVisit: number;
    provisionalDiagnosis: string;
    admissionDate: string;
    admissionTime: string;
    paymentCategory:
      | "Cash"
      | "TPA / Insurance"
      | "Ayushman Bharat / MJPJAY"
      | "Corporate";
    status: "Admitted" | "Discharged";
    dischargeDate: string;
    dischargeTime: string;
    conditionAtDischarge: string;
    finalDiagnosis: string;
    treatmentGiven: string;
    dischargeMeds: string;
    followupDate: string;
    doctorNotes: string;
  };
  setEditAdmissionForm: React.Dispatch<React.SetStateAction<any>>;
  wardBedConfig: WardBedConfigItem[];
  occupiedBeds: Map<string, IPDAdmission>;
  onOpenBedConfig: () => void;
  onSave: () => void;
}

const inputClass =
  "mt-1 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100";
const titleCase = (value: string) =>
  value.replace(/\b\p{L}/gu, (letter) => letter.toLocaleUpperCase());

function Field({
  label,
  children,
  className = "",
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label
      className={`block min-w-0 text-sm font-medium text-slate-700 ${className}`}
    >
      {label}
      {children}
    </label>
  );
}

export default function IpdEditAdmissionModal({
  isOpen,
  onClose,
  editAdmissionForm: form,
  setEditAdmissionForm,
  wardBedConfig,
  occupiedBeds,
  onOpenBedConfig,
  onSave,
}: IpdEditAdmissionModalProps) {
  if (!isOpen) return null;

  const update = (change: Record<string, unknown>) =>
    setEditAdmissionForm((current: typeof form) => ({ ...current, ...change }));
  const currentWard = wardBedConfig.find((ward) => ward.ward === form.ward);
  const currentBedIsInWard =
    currentWard?.beds.includes(form.bedNumber) || false;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-5">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-ipd-title"
        className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-5 sm:px-6">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600">
              <span className="rounded-md bg-emerald-50 px-2 py-1 text-emerald-800">
                IPD {form.ipdNumber}
              </span>
              <span>UHID {form.uhid}</span>
            </div>
            <h2
              id="edit-ipd-title"
              className="text-xl font-bold text-slate-950"
            >
              Edit {titleCase(form.name)}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Update patient details, bed, dates and rates.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close edit admission"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X size={20} />
          </button>
        </header>

        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
          <section>
            <h3 className="mb-3 text-base font-bold text-slate-950">Patient</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <Field label="Full name" className="sm:col-span-2">
                <input
                  value={form.name}
                  onChange={(event) =>
                    update({ name: titleCase(event.target.value) })
                  }
                  className={inputClass}
                  required
                />
              </Field>
              <Field label="Mobile number" className="sm:col-span-2">
                <input
                  type="tel"
                  inputMode="numeric"
                  value={form.phone}
                  onChange={(event) =>
                    update({
                      phone: event.target.value.replace(/\D/g, "").slice(0, 10),
                    })
                  }
                  className={inputClass}
                  required
                />
              </Field>
              <Field label="Age">
                <input
                  type="number"
                  min="0"
                  max="125"
                  value={form.age}
                  onChange={(event) => update({ age: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label="Sex">
                <select
                  value={form.sex}
                  onChange={(event) => update({ sex: event.target.value })}
                  className={inputClass}
                >
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </Field>
              <Field label="UHID">
                <input
                  value={form.uhid}
                  onChange={(event) => update({ uhid: event.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label="IPD number">
                <input
                  value={form.ipdNumber}
                  onChange={(event) =>
                    update({ ipdNumber: event.target.value })
                  }
                  className={inputClass}
                />
              </Field>
              <Field label="Address" className="sm:col-span-4">
                <input
                  value={form.address}
                  onChange={(event) => update({ address: event.target.value })}
                  className={inputClass}
                />
              </Field>
            </div>
          </section>

          <section className="border-t border-slate-200 pt-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold text-slate-950">
                Bed and admission
              </h3>
              <button
                type="button"
                onClick={onOpenBedConfig}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 hover:text-emerald-950"
              >
                <BedDouble size={16} /> Manage wards and beds
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Ward">
                <select
                  value={form.ward}
                  onChange={(event) => {
                    const ward = wardBedConfig.find(
                      (item) => item.ward === event.target.value,
                    );
                    update({
                      ward: event.target.value,
                      bedNumber:
                        ward?.beds.find((bed) => !occupiedBeds.has(bed)) || "",
                      dailyRate: ward?.dailyRate ?? form.dailyRate,
                      isCustomWard: false,
                      isCustomBed: false,
                    });
                  }}
                  className={inputClass}
                >
                  {!currentWard && (
                    <option value={form.ward}>{form.ward} (current)</option>
                  )}
                  {wardBedConfig.map((ward) => (
                    <option key={ward.ward} value={ward.ward}>
                      {ward.ward}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Bed">
                <select
                  value={form.bedNumber}
                  onChange={(event) =>
                    update({
                      bedNumber: event.target.value,
                      isCustomBed: false,
                    })
                  }
                  className={inputClass}
                >
                  <option value="" disabled>
                    Select an available bed
                  </option>
                  {!currentBedIsInWard && form.bedNumber && (
                    <option value={form.bedNumber}>
                      {form.bedNumber} (current)
                    </option>
                  )}
                  {currentWard?.beds.map((bed) => {
                    const occupant = occupiedBeds.get(bed);
                    const isOtherPatient = Boolean(
                      occupant && occupant.id !== form.id,
                    );
                    return (
                      <option key={bed} value={bed} disabled={isOtherPatient}>
                        {bed}
                        {isOtherPatient
                          ? " · Occupied"
                          : bed === form.bedNumber
                            ? " · Current"
                            : " · Available"}
                      </option>
                    );
                  })}
                </select>
              </Field>
              <Field label="Admission date">
                <input
                  type="date"
                  value={form.admissionDate}
                  onChange={(event) =>
                    update({ admissionDate: event.target.value })
                  }
                  className={inputClass}
                />
              </Field>
              <Field label="Admission time">
                <input
                  value={form.admissionTime}
                  onChange={(event) =>
                    update({ admissionTime: event.target.value })
                  }
                  placeholder="e.g. 12:20 AM"
                  className={inputClass}
                />
              </Field>
            </div>
          </section>

          <section className="border-t border-slate-200 pt-5">
            <h3 className="mb-3 text-base font-bold text-slate-950">
              Care team and diagnosis
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Consultant doctor">
                <select
                  value={form.consultantDoctor}
                  onChange={(event) => {
                    const doctor = DOCTORS.find(
                      (item) => item.name === event.target.value,
                    );
                    update({
                      consultantDoctor: event.target.value,
                      department: doctor?.specialty || form.department,
                    });
                  }}
                  className={inputClass}
                >
                  {DOCTORS.map((doctor) => (
                    <option key={doctor.name} value={doctor.name}>
                      {doctor.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Department">
                <select
                  value={form.department}
                  onChange={(event) =>
                    update({ department: event.target.value })
                  }
                  className={inputClass}
                >
                  {DEPARTMENTS.map((department) => (
                    <option key={department} value={department}>
                      {department}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Provisional diagnosis" className="sm:col-span-2">
                <input
                  value={form.provisionalDiagnosis}
                  onChange={(event) =>
                    update({ provisionalDiagnosis: event.target.value })
                  }
                  className={inputClass}
                />
              </Field>
            </div>
          </section>

          <section className="border-t border-slate-200 pt-5">
            <h3 className="mb-3 text-base font-bold text-slate-950">
              Daily rates
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Field label="Room / bed (₹ per day)">
                <input
                  type="number"
                  min="0"
                  value={form.dailyRate}
                  onChange={(event) =>
                    update({ dailyRate: Number(event.target.value) })
                  }
                  className={inputClass}
                />
              </Field>
              <Field label="Nursing (₹ per day)">
                <input
                  type="number"
                  min="0"
                  value={form.nursingRatePerDay}
                  onChange={(event) =>
                    update({ nursingRatePerDay: Number(event.target.value) })
                  }
                  className={inputClass}
                />
              </Field>
              <Field label="Doctor round (₹ per visit)">
                <input
                  type="number"
                  min="0"
                  value={form.doctorRatePerVisit}
                  onChange={(event) =>
                    update({ doctorRatePerVisit: Number(event.target.value) })
                  }
                  className={inputClass}
                />
              </Field>
            </div>
          </section>

          <section className="border-t border-slate-200 pt-5">
            <h3 className="mb-3 text-base font-bold text-slate-950">
              Status and discharge
            </h3>
            <Field label="Inpatient status" className="max-w-xs">
              <select
                value={form.status}
                onChange={(event) => update({ status: event.target.value })}
                className={inputClass}
              >
                <option value="Admitted">Admitted</option>
                <option value="Discharged">Discharged</option>
              </select>
            </Field>
            {form.status === "Discharged" && (
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field label="Discharge date">
                  <input
                    type="date"
                    value={form.dischargeDate}
                    onChange={(event) =>
                      update({ dischargeDate: event.target.value })
                    }
                    className={inputClass}
                  />
                </Field>
                <Field label="Discharge time">
                  <input
                    value={form.dischargeTime}
                    onChange={(event) =>
                      update({ dischargeTime: event.target.value })
                    }
                    className={inputClass}
                  />
                </Field>
                <Field label="Condition at discharge">
                  <select
                    value={form.conditionAtDischarge}
                    onChange={(event) =>
                      update({ conditionAtDischarge: event.target.value })
                    }
                    className={inputClass}
                  >
                    <option value="Cured / Stable">Cured / Stable</option>
                    <option value="Improved">Improved</option>
                    <option value="Transferred to Higher Centre">
                      Transferred to Higher Centre
                    </option>
                    <option value="LAMA (Left Against Medical Advice)">
                      LAMA
                    </option>
                  </select>
                </Field>
                <Field label="Follow-up date">
                  <input
                    type="date"
                    value={form.followupDate}
                    onChange={(event) =>
                      update({ followupDate: event.target.value })
                    }
                    className={inputClass}
                  />
                </Field>
                <Field label="Final diagnosis" className="sm:col-span-2">
                  <input
                    value={form.finalDiagnosis}
                    onChange={(event) =>
                      update({ finalDiagnosis: event.target.value })
                    }
                    className={inputClass}
                  />
                </Field>
                <Field label="Treatment given" className="sm:col-span-2">
                  <textarea
                    rows={2}
                    value={form.treatmentGiven}
                    onChange={(event) =>
                      update({ treatmentGiven: event.target.value })
                    }
                    className={`${inputClass} h-auto min-h-20 py-2`}
                  />
                </Field>
                <Field label="Discharge medicines" className="sm:col-span-2">
                  <textarea
                    rows={2}
                    value={form.dischargeMeds}
                    onChange={(event) =>
                      update({ dischargeMeds: event.target.value })
                    }
                    className={`${inputClass} h-auto min-h-20 py-2`}
                  />
                </Field>
                <Field label="Discharge advice" className="sm:col-span-2">
                  <textarea
                    rows={2}
                    value={form.doctorNotes}
                    onChange={(event) =>
                      update({ doctorNotes: event.target.value })
                    }
                    className={`${inputClass} h-auto min-h-20 py-2`}
                  />
                </Field>
              </div>
            )}
          </section>
        </div>

        <footer className="flex items-center justify-end gap-2 border-t border-slate-200 bg-white px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-lg border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onSave}
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-emerald-700 px-5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            <Save size={17} /> Save changes
          </button>
        </footer>
      </div>
    </div>
  );
}
