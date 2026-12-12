"use client";

import React, { useState } from "react";
import { Settings, X, Plus, Trash2 } from "lucide-react";
import { WardBedConfigItem, IPDAdmission } from "./types";

interface IpdBedConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  wardBedConfig: WardBedConfigItem[];
  occupiedBeds: Map<string, IPDAdmission>;
  newBedForm: { ward: string; bedNumber: string };
  setNewBedForm: React.Dispatch<
    React.SetStateAction<{ ward: string; bedNumber: string }>
  >;
  onUpdateWardRate: (ward: string, rate: number) => void;
  onAddBed: (e: React.FormEvent) => void;
  onAddWard: (name: string, dailyRate: number) => boolean;
  onDeleteBed: (ward: string, bedNumber: string) => void;
  onDeleteWard: (ward: string) => void;
  onResetBedConfig: () => void;
}

export default function IpdBedConfigModal({
  isOpen,
  onClose,
  wardBedConfig,
  occupiedBeds,
  newBedForm,
  setNewBedForm,
  onUpdateWardRate,
  onAddBed,
  onAddWard,
  onDeleteBed,
  onDeleteWard,
  onResetBedConfig,
}: IpdBedConfigModalProps) {
  const [wardName, setWardName] = useState("");
  const [wardRate, setWardRate] = useState("0");
  const [addingBedToWard, setAddingBedToWard] = useState<string | null>(null);
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-5">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="bed-config-title"
        className="bg-white rounded-2xl max-w-3xl w-full max-h-[94vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden"
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-white">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
              <Settings className="w-5 h-5" />
            </span>
            <div>
              <h2
                id="bed-config-title"
                className="text-xl font-bold text-slate-950"
              >
                Manage wards and beds
              </h2>
              <p className="text-sm text-slate-500">
                Add wards and beds, set daily rates, or remove vacant spaces.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close ward and bed management"
            className="p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-200 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-6 text-sm">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (onAddWard(wardName, Number(wardRate))) setWardName("");
            }}
            className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4"
          >
            <h3 className="mb-3 font-bold text-slate-900">Add a ward</h3>
            <div className="flex flex-wrap items-end gap-3">
              <label className="min-w-48 flex-1 text-sm font-medium text-slate-700">
                Ward name
                <input
                  required
                  value={wardName}
                  onChange={(event) => setWardName(event.target.value)}
                  placeholder="e.g. Private Room"
                  className="mt-1 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 outline-none focus:border-emerald-700"
                />
              </label>
              <label className="w-36 text-sm font-medium text-slate-700">
                Daily rate (₹)
                <input
                  type="number"
                  min="0"
                  required
                  value={wardRate}
                  onChange={(event) => setWardRate(event.target.value)}
                  className="mt-1 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 outline-none focus:border-emerald-700"
                />
              </label>
              <button
                type="submit"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-emerald-700 px-4 font-semibold text-white hover:bg-emerald-800"
              >
                <Plus size={16} /> Add ward
              </button>
            </div>
          </form>

          <div>
            <h3 className="mb-3 font-bold text-slate-900">Current wards</h3>
            <div className="grid grid-cols-1 gap-3">
              {wardBedConfig.map((w) => (
                <div
                  key={w.ward}
                  className="rounded-xl border border-slate-200 bg-white p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="block font-bold text-slate-950">
                        {w.ward}
                      </span>
                      <span className="text-xs text-slate-500">
                        {w.beds.length} beds
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setAddingBedToWard(w.ward);
                          setNewBedForm({ ward: w.ward, bedNumber: "" });
                        }}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                      >
                        <Plus size={15} /> Add bed
                      </button>
                      <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
                        Rate ₹/day
                        <input
                          type="number"
                          min="0"
                          key={`${w.ward}-${w.dailyRate}`}
                          defaultValue={w.dailyRate}
                          onBlur={(event) => {
                            const value = Number(event.target.value);
                            if (value >= 0 && value !== w.dailyRate)
                              onUpdateWardRate(w.ward, value);
                          }}
                          className="h-9 w-24 rounded-lg border border-slate-300 bg-white px-2 text-right text-sm font-semibold"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => onDeleteWard(w.ward)}
                        disabled={
                          wardBedConfig.length <= 1 ||
                          w.beds.some((bed) => occupiedBeds.has(bed))
                        }
                        aria-label={`Delete ${w.ward}`}
                        title={
                          wardBedConfig.length <= 1
                            ? "Keep at least one ward"
                            : w.beds.some((bed) => occupiedBeds.has(bed))
                              ? "Cannot delete an occupied ward"
                              : "Delete ward"
                        }
                        className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {w.beds.length === 0 && (
                      <span className="text-xs text-slate-500">
                        No beds yet.
                      </span>
                    )}
                    {w.beds.map((bed) => {
                      const occupied = occupiedBeds.get(bed);
                      return (
                        <span
                          key={bed}
                          className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${occupied ? "border-amber-200 bg-amber-50 text-amber-900" : "border-slate-200 bg-slate-50 text-slate-700"}`}
                        >
                          {bed}
                          {occupied ? ` · ${occupied.name}` : ""}
                          {!occupied && (
                            <button
                              type="button"
                              onClick={() => onDeleteBed(w.ward, bed)}
                              aria-label={`Delete ${bed}`}
                              className="text-slate-400 hover:text-rose-700"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </span>
                      );
                    })}
                  </div>
                  {addingBedToWard === w.ward && (
                    <form
                      onSubmit={onAddBed}
                      className="mt-3 flex flex-wrap items-end gap-2 rounded-lg border border-emerald-200 bg-emerald-50/60 p-3"
                    >
                      <label className="min-w-44 flex-1 text-xs font-medium text-slate-700">
                        New bed number
                        <input
                          autoFocus
                          type="text"
                          required
                          placeholder={`e.g. Bed ${w.ward.match(/\d+/)?.[0] || "1"}-C`}
                          value={newBedForm.bedNumber}
                          onChange={(event) =>
                            setNewBedForm({
                              ward: w.ward,
                              bedNumber: event.target.value,
                            })
                          }
                          className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-emerald-700"
                        />
                      </label>
                      <button
                        type="submit"
                        className="h-10 rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-800"
                      >
                        Add bed
                      </button>
                      <button
                        type="button"
                        onClick={() => setAddingBedToWard(null)}
                        className="h-10 rounded-lg px-3 text-sm font-medium text-slate-600 hover:bg-white"
                      >
                        Done
                      </button>
                    </form>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <button
            type="button"
            onClick={onResetBedConfig}
            className="px-3 py-2 text-sm text-slate-600 hover:text-slate-900 font-semibold cursor-pointer"
          >
            Reset to Hospital Defaults
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 px-5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-sm font-semibold cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
