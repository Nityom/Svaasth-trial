'use client';

import React, { useRef, useState } from 'react';
import { useMutation, useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { hospitalConfig } from '@/config/hospital';
import { getOrCreatePatient } from '@/services/patients';
import type { Patient } from '@/types/patient';
import PatientSearchInput from '@/components/PatientSearchInput';

export type RegistrationValues = { name: string; phone: string; age: string; sex: 'Male' | 'Female' | 'Other'; address: string; doctor: string };
export default function PatientRegistrationForm({ mode, patients, initialPatient, initialDoctor, onCancel, onWalkIn, onBooked }: {
  mode: 'walkin' | 'appointment'; patients: Patient[]; initialPatient?: Patient | null; initialDoctor?: string;
  onCancel: () => void; onWalkIn?: (values: RegistrationValues, patient: Patient | null) => Promise<void>; onBooked?: () => void;
}) {
  const firstDoctor = initialDoctor && initialDoctor !== 'All' ? initialDoctor : hospitalConfig.doctors[0].name;
  const defaultSex = (doctor: string) => hospitalConfig.doctors.find(d => d.name === doctor)?.id === 'dr-swati-gandhi' ? 'Female' : 'Male';
  const [values, setValues] = useState<RegistrationValues>({ name: initialPatient?.name || '', phone: initialPatient?.phone_number || '', age: initialPatient?.age != null ? String(initialPatient.age) : '', sex: (initialPatient?.sex as RegistrationValues['sex']) || defaultSex(firstDoctor), address: initialPatient?.address || '', doctor: firstDoctor });
  const [patient, setPatient] = useState<Patient | null>(initialPatient || null);
  const [manualGender, setManualGender] = useState(false);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [error, setError] = useState('');
  const createAppointment = useMutation(api.appointments.create);
  const bookedSlots = useQuery(api.appointments.getBookedSlots, mode === 'appointment' && date && values.doctor ? { date, doctor_name: values.doctor } : 'skip');
  const selectPatient = (p: Patient) => { setPatient(p); setValues(v => ({ ...v, name: p.name, phone: p.phone_number, age: String(p.age ?? ''), sex: p.sex as RegistrationValues['sex'], address: p.address || '' })); };
  const isSwati = hospitalConfig.doctors.find(d => d.name === values.doctor)?.id === 'dr-swati-gandhi';
  const input = 'mt-1.5 h-14 w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100 max-[1100px]:h-11 [@media(max-height:800px)]:h-10';
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); if (lock.current) return; setError('');
    if (!values.name.trim() || !/^\d{10}$/.test(values.phone) || values.age === '' || Number(values.age) < 0 || !values.doctor) { setError('Enter a name, 10-digit mobile number, valid age and doctor.'); return; }
    if (mode === 'appointment' && (!date || !time)) { setError('Choose an appointment date and time.'); return; }
    if (mode === 'appointment' && (!bookedSlots || bookedSlots.includes(time))) { setError(bookedSlots ? 'This time is already booked for the selected doctor.' : 'Checking availability. Please try again.'); return; }
    lock.current = true; setBusy(true);
    try {
      if (mode === 'walkin') await onWalkIn?.(values, patient);
      else {
        const matched = patient && patient.name.trim().toLowerCase() === values.name.trim().toLowerCase() && patient.phone_number === values.phone ? patient : null;
        const saved = matched || await getOrCreatePatient({ name: values.name.trim(), phone_number: values.phone, age: Number(values.age), sex: values.sex, address: values.address.trim() || undefined });
        await createAppointment({ name: saved.name, phone: saved.phone_number, age: String(saved.age), address: saved.address || undefined, doctor_name: values.doctor, date, time, notes: notes.trim() || undefined, status: 'CONFIRMED', is_offline: true });
        onBooked?.();
      }
    } catch (e: any) { setError(e?.message || 'Unable to save. Please try again.'); } finally { lock.current = false; setBusy(false); }
  };
  return <form onSubmit={submit} className="flex min-h-[650px] flex-col rounded-2xl border border-slate-200 bg-white p-8 shadow-sm max-[1100px]:min-h-0 max-[1100px]:p-6 [@media(max-height:800px)]:min-h-0 [@media(max-height:800px)]:p-4 max-[800px]:p-4">
    <div className="grid gap-7 max-[1100px]:gap-4 [@media(max-height:800px)]:gap-3">
      <div className="grid gap-5 sm:grid-cols-2"><label className="text-sm font-semibold text-slate-700">Full Name <span className="text-red-600">*</span><PatientSearchInput value={values.name} searchType="name" required patients={patients} onChange={name => { setValues(v => ({ ...v, name })); if (patient && name !== patient.name) setPatient(null); }} onSelectPatient={selectPatient} inputClassName={`${input} !pl-10 !pr-9`} /></label><label className="text-sm font-semibold text-slate-700">Mobile Number <span className="text-red-600">*</span><PatientSearchInput value={values.phone} searchType="phone" required patients={patients} onChange={phone => { setValues(v => ({ ...v, phone: phone.replace(/\D/g, '').slice(0, 10) })); if (patient && phone !== patient.phone_number) setPatient(null); }} onSelectPatient={selectPatient} inputClassName={`${input} !pl-10 !pr-9`} /></label></div>
      <div className="grid gap-5 sm:grid-cols-2"><label className="text-sm font-semibold text-slate-700">Age <span className="text-red-600">*</span><input className={input} type="number" min="0" max="150" required value={values.age} onChange={e => setValues({ ...values, age: e.target.value })}/></label><label className="text-sm font-semibold text-slate-700">Gender <span className="text-red-600">*</span><select className={input} value={values.sex} onChange={e => { setManualGender(true); setValues({ ...values, sex: e.target.value as RegistrationValues['sex'] }); }}><option>Male</option><option>Female</option><option>Other</option></select></label></div>
      <label className="text-sm font-semibold text-slate-700">Address / City<textarea className={`${input} h-[90px] resize-y py-3 max-[1100px]:h-16 [@media(max-height:800px)]:h-14`} value={values.address} onChange={e => setValues({ ...values, address: e.target.value })}/></label>
      <label className="text-sm font-semibold text-slate-700">Consulting Doctor <span className="text-red-600">*</span><select className={`${input} font-semibold ${isSwati ? "border-pink-300 bg-pink-50 text-pink-800" : "border-emerald-300 bg-emerald-50 text-emerald-800"}`} value={values.doctor} onChange={e => { const doctor = e.target.value; setValues(v => ({ ...v, doctor, sex: !patient && !manualGender && hospitalConfig.doctors.find(d => d.name === doctor)?.id === 'dr-swati-gandhi' ? 'Female' : v.sex })); }}>{hospitalConfig.doctors.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}</select></label>
      {mode === 'appointment' && <><div className="grid gap-5 sm:grid-cols-2"><label className="text-sm font-semibold text-slate-700">Appointment Date <span className="text-red-600">*</span><input className={input} type="date" required value={date} onChange={e => setDate(e.target.value)}/></label><label className="text-sm font-semibold text-slate-700">Appointment Time <span className="text-red-600">*</span><input className={input} type="time" required value={time} onChange={e => setTime(e.target.value)}/>{time && bookedSlots?.includes(time) && <span className="mt-1 block text-sm text-red-700">This time is already booked.</span>}</label></div><label className="text-sm font-semibold text-slate-700">Reason / Notes <span className="font-normal text-slate-500">(optional)</span><input className={input} value={notes} onChange={e => setNotes(e.target.value)}/></label></>}
    </div>
    {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
    <div className="mt-auto flex flex-wrap justify-end gap-3 pt-8 max-[1100px]:pt-4 [@media(max-height:800px)]:pt-4"><button type="button" onClick={onCancel} disabled={busy} className="h-12 rounded-xl border border-slate-300 px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button><button type="submit" disabled={busy} className={`h-12 rounded-xl px-6 text-sm font-semibold text-white disabled:opacity-50 ${isSwati ? "bg-pink-700 hover:bg-pink-800" : "bg-[#176e56] hover:bg-[#155944]"}`}>{busy ? 'Saving…' : mode === 'walkin' ? 'Generate Token & Add to Queue' : 'Confirm Appointment'}</button></div>
  </form>;
}
