export type ProcedureCategory =
  | 'Registration'
  | 'Consultation'
  | 'Investigation'
  | 'Procedure'
  | 'Bed'
  | 'Nursing'
  | 'OT'
  | 'Surgeon'
  | 'Other'
  | 'Medicine';

export interface OpdProcedureSeed {
  name: string;
  category: ProcedureCategory;
  price: number;
}

const CORE_OPD_PROCEDURES: OpdProcedureSeed[] = [
  { name: 'Consultation Fee (Dr. Rajesh Gandhi)', category: 'Consultation', price: 400 },
  { name: 'Follow-up Consultation (Dr. Rajesh Gandhi)', category: 'Consultation', price: 200 },
  { name: 'Consultation Fee (Dr. Swati Gandhi)', category: 'Consultation', price: 200 },
  { name: 'Follow-up Consultation (Dr. Swati Gandhi)', category: 'Consultation', price: 100 },
  { name: 'Registration Fee', category: 'Registration', price: 100 },
  { name: 'Blood Test (CBC / Routine)', category: 'Investigation', price: 300 },
  { name: 'X-Ray / Digital Radiography', category: 'Investigation', price: 300 },
  { name: 'Minor OT Charges', category: 'OT', price: 0 },
  { name: 'Procedure Charges', category: 'Procedure', price: 0 },
  { name: 'Dressing / Minor Wound Care', category: 'Procedure', price: 500 },
  { name: 'Injection / Nursing Charge', category: 'Procedure', price: 150 },
  { name: 'Physiotherapy Session', category: 'Procedure', price: 500 },
  { name: 'POP Slab / Cast Application', category: 'Procedure', price: 1200 },
  { name: 'Joint Aspiration / Injection', category: 'Procedure', price: 800 },
  { name: 'USG / Ultrasound Scan', category: 'Procedure', price: 700 },
  { name: 'Suturing / Minor Procedure', category: 'Procedure', price: 600 },
  { name: 'Stitch Removal & Dressing', category: 'Procedure', price: 250 },
  { name: 'ECG / Cardiac Trace', category: 'Investigation', price: 250 },
  { name: 'Nebulization Session', category: 'Procedure', price: 150 },
];

// Amounts are intentionally unset. Staff can enter a charge when adding a service,
// and the entered name/amount pair is then remembered by the existing catalog flow.
const UNPRICED_SERVICE_GROUPS: { category: ProcedureCategory; names: string[] }[] = [
  { category: 'OT', names: [
    'OT Assistant – 1', 'OT Assistant – 2', 'OT Charges', 'OT Charges – 1', 'OT Charges – 2',
    'OT Charges Including Medicine / Implant', 'OT Preparation Charges', 'OT Preparation Including Medicine',
    'Minor OT – Aspiration / Plaster Application',
  ] },
  { category: 'Surgeon', names: [
    'Surgeon 1 (Dr. Borale)', 'Assistant Surgeon 1', 'Surgeon Charges (Dr. Bhalerao)',
    'Surgeon Charges (Dr. Rajesh Gandhi)', 'Operation Charges (Dr. Rajesh Gandhi)',
    'Surgeon Charges (Dr. Prsheel Gupta)', 'Assistant Charges', 'Surgeon Charges – 2',
    'Surgeon Charges (Dr. K. R. Patond)', 'Surgeon Charges', 'Doctor Charges (Dr. Rajesh Gandhi)',
  ] },
  { category: 'Procedure', names: [
    'Plaster', 'TL', 'Delivery Charges', 'Labour Room Charges', 'Labour Assistant 1',
    'Labour Assistant 2', 'Shoulder Immobilizer', 'Emergency Charges', 'Infrared Light',
    'Phototherapy', 'Traction Belt', 'Nebulizer', 'Foot & Bar',
    'Catheter, Suturing, Blood Transfusion & Plaster', 'Anaesthesia', 'Suturing',
    'NST', 'Rib Belt', 'Traction', 'Pouch Arm Sling', 'Infrared (ANFRARED)', 'NST – Other',
    'Antibiotic [VAN+G/M] Bead [Manual] – Other',
  ] },
  { category: 'Medicine', names: ['Delivery Medicine Charges', 'Medicine (From Gandhi / Mahesh Medical)'] },
  { category: 'Investigation', names: ['Histopathology'] },
  { category: 'Consultation', names: ['Consultation', 'Emergency Consultation – R'] },
  { category: 'Bed', names: ['General Ward Charges', 'Private Room Charges – Non AC'] },
  { category: 'Other', names: [
    'Implant Charges', 'Implant – Metro Surgicals', 'Implant (Fine Surgical) – Invoice No. 85',
    'Hospital Consumable and Implant Charges', 'Other',
  ] },
];

export const DEFAULT_OPD_PROCEDURES: OpdProcedureSeed[] = [
  ...CORE_OPD_PROCEDURES,
  ...UNPRICED_SERVICE_GROUPS.flatMap(({ category, names }) => names.map((name) => ({ name, category, price: 0 }))),
];

/** Non-consultation charges seeded into clinical procedure auto-suggest (consultation has its own toggle). */
export const DEFAULT_CLINICAL_PROCEDURES: { id: number; name: string; price: number }[] =
  DEFAULT_OPD_PROCEDURES
    .filter((p) => p.category !== 'Consultation' || p.price === 0)
    .map((p, index) => ({
      id: index + 1,
      name: p.name,
      price: p.price,
    }));
