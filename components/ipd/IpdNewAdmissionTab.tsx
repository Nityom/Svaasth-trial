"use client";

import React from "react";
import {
  Users,
  CheckCircle2,
  Phone,
  Stethoscope,
  Bed,
  RefreshCw,
} from "lucide-react";
import {
  IPDAdmission,
  WardBedConfigItem,
  DOCTORS,
  DEPARTMENTS,
  getNextIpdNumber,
} from "./types";
import { Patient } from "@/types/patient";

interface IpdNewAdmissionTabProps {
  newAdmissionForm: {
    uhid: string;
    ipdNumber: string;
    name: string;
    age: string;
    sex: "Male" | "Female" | "Other";
    phone: string;
    address: string;
    email: string;
    whatsapp_number: string;
    medicalHistory: string;
    allergies: string;
    provisionalDiagnosis: string;
    reasonForAdmission: string;
    admissionDate: string;
    admissionTime: string;
    department: string;
    consultantDoctor: string;
    referredBy: string;
    paymentCategory:
      | "Cash"
      | "TPA / Insurance"
      | "Ayushman Bharat / MJPJAY"
      | "Corporate";
    ward: string;
    isCustomWard: boolean;
    customWardName: string;
    bedNumber: string;
    isCustomBed: boolean;
    customBedNumber: string;
    dailyRate: number;
    nursingRate: number;
    doctorVisitFee: number;
    initialAdvance: number;
    advancePaymentMode: "Cash" | "UPI" | "Card" | "Bank Transfer";
  };
  setNewAdmissionForm: React.Dispatch<React.SetStateAction<any>>;
  admissions: IPDAdmission[];
  wardBedConfig: WardBedConfigItem[];
  occupiedBeds: Map<string, IPDAdmission>;
  opdPatients: any[];
  selectedOpdDate: string;
  setSelectedOpdDate: (date: string) => void;
  importedFromOpd: any;
  setImportedFromOpd: (pt: any) => void;
  existingPatientFound: Patient | null;
  setExistingPatientFound: (pt: Patient | null) => void;
  handlePhoneLookup: (phone: string) => Promise<void>;
  handleSelectOpdPatient: (pt: any) => void;
  handleCreateAdmission: (e: React.FormEvent) => void;
  onOpenOpdPicker: () => void;
  submittingAdmission: boolean;
  onCancel: () => void;
  onOpenBedConfig: () => void;
}

export default function IpdNewAdmissionTab({
  newAdmissionForm,
  setNewAdmissionForm,
  admissions,
  wardBedConfig,
  occupiedBeds,
  importedFromOpd,
  setImportedFromOpd,
  existingPatientFound,
  setExistingPatientFound,
  handlePhoneLookup,
  handleCreateAdmission,
  onOpenOpdPicker,
  submittingAdmission,
  onCancel,
  onOpenBedConfig,
}: IpdNewAdmissionTabProps) {
  return (
    <form onSubmit={handleCreateAdmission} className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-2xl font-bold text-slate-950">New admission</h2>
            <p className="mt-1 text-sm text-slate-500">
              Find the patient, choose a consultant and assign an available bed.
            </p>
          </div>
          <span className="text-sm font-semibold px-3 py-2 bg-emerald-50 text-emerald-800 rounded-lg border border-emerald-200">
            Next IPD no. {getNextIpdNumber(admissions)}
          </span>
        </div>

        {/* OPD Patient Import Banner & Selector */}
        {importedFromOpd ? (
          <div className="bg-emerald-50 border border-emerald-200 p-3.5 rounded-xl flex items-center justify-between text-xs text-emerald-900 shadow-2xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <div>
                <span className="font-bold text-sm block">
                  Selected from OPD: {importedFromOpd.name}
                </span>
                <span className="text-[11px] text-emerald-700">
                  Token #{importedFromOpd.token} • Date: {importedFromOpd.date}{" "}
                  • Demographics & vitals imported automatically.
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setImportedFromOpd(null)}
              className="px-2.5 py-1 text-xs font-semibold text-emerald-800 hover:text-emerald-950 underline cursor-pointer"
            >
              Clear OPD Selection
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onOpenOpdPicker}
            className="flex w-full items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-4 text-left hover:bg-emerald-100"
          >
            <span className="flex items-center gap-3">
              <span className="rounded-lg bg-white p-2 text-emerald-700">
                <Users className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-sm font-semibold text-slate-900">
                  Choose from OPD patients
                </span>
                <span className="block text-xs text-slate-600">
                  Search by visit date, name, phone or UHID
                </span>
              </span>
            </span>
            <span className="text-sm font-semibold text-emerald-800">
              Browse patients →
            </span>
          </button>
        )}

        {/* Existing patient banner */}
        {existingPatientFound && (
          <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl flex items-center justify-between text-xs text-emerald-900">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>
                Existing patient found:{" "}
                <strong>{existingPatientFound.name}</strong> (UHID:{" "}
                <strong>{newAdmissionForm.uhid}</strong>). Demographic details
                pre-filled.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setExistingPatientFound(null)}
              className="text-emerald-700 underline font-semibold cursor-pointer"
            >
              Clear
            </button>
          </div>
        )}

        {/* SECTION 1: Patient Demographics */}
        <div>
          <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-1.5">
            <Users className="w-4 h-4 text-emerald-600" />
            1. Patient details
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Mobile Number <span className="text-red-500">*</span>
                </label>
                <span
                  className={`text-[10px] font-mono font-medium ${
                    newAdmissionForm.phone.replace(/\D/g, "").length === 10
                      ? "text-emerald-600"
                      : newAdmissionForm.phone.replace(/\D/g, "").length > 0
                        ? "text-amber-600"
                        : "text-slate-400"
                  }`}
                >
                  {newAdmissionForm.phone.replace(/\D/g, "").length}/10 digits
                </span>
              </div>
              <div className="relative">
                <Phone className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  pattern="[0-9]{10}"
                  required
                  value={newAdmissionForm.phone}
                  onChange={(e) => {
                    const cleaned = e.target.value
                      .replace(/\D/g, "")
                      .slice(0, 10);
                    setNewAdmissionForm({
                      ...newAdmissionForm,
                      phone: cleaned,
                    });
                    handlePhoneLookup(cleaned);
                  }}
                  placeholder="10-digit mobile number"
                  className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
              {newAdmissionForm.phone.replace(/\D/g, "").length > 0 &&
                newAdmissionForm.phone.replace(/\D/g, "").length < 10 && (
                  <span className="text-[10px] text-amber-600 font-medium mt-0.5 block">
                    10 digits compulsory (
                    {10 - newAdmissionForm.phone.replace(/\D/g, "").length} more
                    needed)
                  </span>
                )}
              {newAdmissionForm.phone.replace(/\D/g, "").length === 10 && (
                <span className="text-[10px] text-emerald-600 font-medium mt-0.5 block">
                  ✓ Valid 10-digit mobile number
                </span>
              )}
              {newAdmissionForm.phone.replace(/\D/g, "").length === 0 && (
                <span className="text-[10px] text-slate-400 mt-0.5 block">
                  10 digits compulsory to register & lookup UHID
                </span>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                UHID / Reference No.
              </label>
              <input
                type="text"
                value={newAdmissionForm.uhid}
                onChange={(e) =>
                  setNewAdmissionForm({
                    ...newAdmissionForm,
                    uhid: e.target.value,
                  })
                }
                placeholder="GNH0001 (Auto-generated)"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono font-bold text-slate-800 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                IPD Number{" "}
                <span className="text-xs font-normal text-slate-500">
                  (optional override)
                </span>
              </label>
              <input
                type="text"
                value={newAdmissionForm.ipdNumber}
                onChange={(e) =>
                  setNewAdmissionForm({
                    ...newAdmissionForm,
                    ipdNumber: e.target.value,
                  })
                }
                placeholder={getNextIpdNumber(admissions)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono font-bold text-slate-800 focus:outline-none"
              />
            </div>

            <div className="md:col-span-1">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Patient Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={newAdmissionForm.name}
                onChange={(e) =>
                  setNewAdmissionForm({
                    ...newAdmissionForm,
                    name: e.target.value,
                  })
                }
                placeholder="Enter patient full name"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Age
                </label>
                <input
                  type="number"
                  min="0"
                  max="125"
                  value={newAdmissionForm.age}
                  onChange={(e) =>
                    setNewAdmissionForm({
                      ...newAdmissionForm,
                      age: e.target.value,
                    })
                  }
                  placeholder="Age"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Gender
                </label>
                <select
                  value={newAdmissionForm.sex}
                  onChange={(e) =>
                    setNewAdmissionForm({
                      ...newAdmissionForm,
                      sex: e.target.value as any,
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email ID{" "}
                <span className="text-[10px] text-slate-400 font-normal">
                  (Optional)
                </span>
              </label>
              <input
                type="email"
                value={newAdmissionForm.email}
                onChange={(e) =>
                  setNewAdmissionForm({
                    ...newAdmissionForm,
                    email: e.target.value,
                  })
                }
                placeholder="e.g. patient@gmail.com"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Residential Address{" "}
                <span className="text-[10px] text-slate-400 font-normal">
                  (Optional)
                </span>
              </label>
              <input
                type="text"
                value={newAdmissionForm.address}
                onChange={(e) =>
                  setNewAdmissionForm({
                    ...newAdmissionForm,
                    address: e.target.value,
                  })
                }
                placeholder="e.g. Shivaji Nagar, Wardha"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* SECTION 2: Clinical Details on Admission */}
        <div className="pt-2 border-t border-slate-100">
          <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-1.5">
            <Stethoscope className="w-4 h-4 text-emerald-600" />
            2. Clinical Diagnosis
          </h3>

          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Provisional Diagnosis <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={newAdmissionForm.provisionalDiagnosis}
                onChange={(e) =>
                  setNewAdmissionForm({
                    ...newAdmissionForm,
                    provisionalDiagnosis: e.target.value,
                  })
                }
                placeholder="e.g. Acute Appendicitis / Fracture Neck Femur / Normal Labour / Observation"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* SECTION 3: Ward & Bed Allocation */}
        <div className="pt-2 border-t border-slate-100">
          <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-1.5">
            <Bed className="w-4 h-4 text-emerald-600" />
            3. Doctor and bed
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Consultant Doctor
              </label>
              <select
                value={newAdmissionForm.consultantDoctor}
                onChange={(e) => {
                  const docObj = DOCTORS.find((d) => d.name === e.target.value);
                  setNewAdmissionForm({
                    ...newAdmissionForm,
                    consultantDoctor: e.target.value,
                    department:
                      docObj?.specialty || newAdmissionForm.department,
                  });
                }}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white font-medium focus:outline-none"
              >
                {DOCTORS.map((d) => (
                  <option key={d.name} value={d.name}>
                    {d.name} ({d.specialty})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Department
              </label>
              <select
                value={newAdmissionForm.department}
                onChange={(e) =>
                  setNewAdmissionForm({
                    ...newAdmissionForm,
                    department: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none"
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">
                  Ward Category
                </label>
                <button
                  type="button"
                  onClick={onOpenBedConfig}
                  className="text-xs text-emerald-700 hover:text-emerald-900 font-semibold cursor-pointer"
                >
                  Manage wards
                </button>
              </div>
              <select
                value={newAdmissionForm.ward}
                onChange={(e) => {
                  const ward = wardBedConfig.find(
                    (item) => item.ward === e.target.value,
                  );
                  setNewAdmissionForm({
                    ...newAdmissionForm,
                    ward: e.target.value,
                    bedNumber:
                      ward?.beds.find((bed) => !occupiedBeds.has(bed)) || "",
                    dailyRate: ward?.dailyRate || 0,
                    isCustomWard: false,
                    isCustomBed: false,
                  });
                }}
                className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium focus:border-emerald-700 focus:outline-none"
              >
                <option value="" disabled>
                  Select a ward
                </option>
                {wardBedConfig.map((ward) => (
                  <option key={ward.ward} value={ward.ward}>
                    {ward.ward} · ₹{ward.dailyRate}/day
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">
                  Select Bed Number <span className="text-red-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={onOpenBedConfig}
                  className="text-xs text-emerald-700 hover:text-emerald-900 font-semibold cursor-pointer"
                >
                  Manage beds
                </button>
              </div>
              <select
                required
                value={newAdmissionForm.bedNumber}
                onChange={(e) =>
                  setNewAdmissionForm({
                    ...newAdmissionForm,
                    bedNumber: e.target.value,
                    isCustomBed: false,
                  })
                }
                className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium focus:border-emerald-700 focus:outline-none"
              >
                <option value="" disabled>
                  Select an available bed
                </option>
                {wardBedConfig
                  .find((ward) => ward.ward === newAdmissionForm.ward)
                  ?.beds.map((bed) => (
                    <option
                      key={bed}
                      value={bed}
                      disabled={occupiedBeds.has(bed)}
                    >
                      {bed}
                      {occupiedBeds.has(bed) ? " · Occupied" : " · Available"}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Admission Date
              </label>
              <input
                type="date"
                value={newAdmissionForm.admissionDate}
                onChange={(e) =>
                  setNewAdmissionForm({
                    ...newAdmissionForm,
                    admissionDate: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Admission Time
              </label>
              <input
                type="text"
                value={newAdmissionForm.admissionTime}
                onChange={(e) =>
                  setNewAdmissionForm({
                    ...newAdmissionForm,
                    admissionTime: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Submit Action */}
        <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-11 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-lg text-sm font-semibold transition cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={submittingAdmission}
            className="min-h-11 px-5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-sm font-semibold shadow-xs transition disabled:opacity-50 flex items-center gap-2 cursor-pointer"
          >
            {submittingAdmission ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Admitting...
              </>
            ) : (
              <>
                <Bed className="w-4 h-4" />
                Admit patient
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
