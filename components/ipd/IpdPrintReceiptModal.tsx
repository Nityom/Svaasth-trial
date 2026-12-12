"use client";

import { Pencil, Plus, Printer, ReceiptText, X } from "lucide-react";
import { IPDAdmission, numberToWordsINR } from "./types";

interface IpdPrintReceiptModalProps {
  data: { patient: IPDAdmission; advance: any };
  setData: (data: { patient: IPDAdmission; advance: any } | null) => void;
  receiptPageSize: "A6" | "A4";
  setReceiptPageSize: (size: "A6" | "A4") => void;
  hospitalConfig: any;
  onClose: () => void;
  onOpenEditReceipt: (patient: IPDAdmission, advance: any) => void;
  onOpenRecordPayment: (patient: IPDAdmission) => void;
}

const receiptCss = `
  * { box-sizing: border-box; }
  .ipd-receipt-paper { width: 100%; background: #fff; color: #182230; border: 1px solid #cbd5e1; border-radius: 12px; padding: 23px 25px 19px; font: 12px/1.35 Arial, sans-serif; }
  .ipd-receipt-brand { display: flex; align-items: center; gap: 10px; padding-bottom: 12px; border-bottom: 2px solid #176b55; }
  .ipd-receipt-logo { width: 38px; height: 38px; object-fit: contain; }
  .ipd-receipt-hospital { font-size: 16px; line-height: 1.15; font-weight: 800; text-transform: uppercase; letter-spacing: -.02em; }
  .ipd-receipt-address { margin-top: 3px; color: #5b6b7a; font-size: 10px; }
  .ipd-receipt-title { display: flex; justify-content: space-between; align-items: end; gap: 8px; margin: 14px 0 12px; }
  .ipd-receipt-title h2 { margin: 0; color: #176b55; font-size: 15px; text-transform: uppercase; letter-spacing: .07em; }
  .ipd-receipt-date { color: #475569; font-size: 11px; white-space: nowrap; }
  .ipd-receipt-meta { display: flex; gap: 10px; justify-content: space-between; padding: 9px 11px; border-radius: 7px; background: #f1f5f4; }
  .ipd-receipt-label { display: block; margin-bottom: 2px; color: #64748b; font-size: 10px; }
  .ipd-receipt-meta strong, .ipd-receipt-grid strong { overflow-wrap: anywhere; }
  .ipd-receipt-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 13px; padding: 14px 0; }
  .ipd-receipt-grid .wide { grid-column: 1 / -1; }
  .ipd-receipt-amount { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 13px 14px; border: 1px solid #b6d6ca; border-radius: 8px; background: #eff8f3; }
  .ipd-receipt-amount strong { color: #145c48; font-size: 22px; white-space: nowrap; }
  .ipd-receipt-words { margin-top: 11px; padding-bottom: 11px; border-bottom: 1px solid #cbd5e1; font-size: 11px; }
  .ipd-receipt-bottom { display: flex; justify-content: space-between; align-items: end; gap: 15px; min-height: 62px; padding-top: 12px; }
  .ipd-receipt-sign { min-width: 110px; text-align: center; font-size: 10px; }
  .ipd-receipt-sign img { display: block; width: auto; height: 32px; max-width: 105px; margin: 0 auto 3px; object-fit: contain; }
  .ipd-receipt-sign span { display: block; border-top: 1px solid #334155; padding-top: 3px; }
  @media print { @page { margin: 0; } html, body { margin: 0; background: white; } .ipd-receipt-paper { border: 0; border-radius: 0; box-shadow: none; } }
`;

export function IpdPrintReceiptModal({ data, setData, receiptPageSize, setReceiptPageSize, hospitalConfig, onClose, onOpenEditReceipt, onOpenRecordPayment }: IpdPrintReceiptModalProps) {
  const pt = data.patient;
  const adv = data.advance;
  const advances = pt.advances || [];
  const amount = Number(adv.amount || 0);
  const date = String(adv.date || "");
  const displayDate = /^\d{4}-\d{2}-\d{2}$/.test(date) ? date.split("-").reverse().join("-") : date || "—";
  const docSig = /swati|shillpa|shilpa|gyn/i.test(pt.consultantDoctor || "") ? "/sign1.png" : "/sign.png";
  const printReceipt = () => {
    const receipt = document.getElementById("inpatient-small-receipt");
    if (!receipt) return;
    const printWindow = window.open("", "_blank", "width=800,height=720");
    if (!printWindow) return;
    const size = receiptPageSize === "A6" ? "105mm 148mm" : "A4 portrait";
    const width = receiptPageSize === "A6" ? "105mm" : "170mm";
    const padding = receiptPageSize === "A6" ? "5mm" : "12mm";
    printWindow.document.write(`<!doctype html><html><head><meta charset="utf-8"><base href="${window.location.origin}/"><title>Receipt ${String(adv.receiptNumber || pt.ipdNumber).replace(/[<>&"']/g, "")}</title><style>${receiptCss}@page { size: ${size}; margin: 0; } .ipd-receipt-paper { width: ${width}; padding: ${padding}; print-color-adjust: exact; -webkit-print-color-adjust: exact; } ${receiptPageSize === "A6" ? ".ipd-receipt-paper { font-size: 10px; } .ipd-receipt-brand { padding-bottom: 7px; } .ipd-receipt-title { margin: 9px 0; } .ipd-receipt-grid { gap: 6px 10px; padding: 9px 0; } .ipd-receipt-amount { padding: 8px 10px; } .ipd-receipt-bottom { min-height: 48px; padding-top: 7px; }" : ""}</style></head><body>${receipt.outerHTML}<script>window.addEventListener('load',()=>setTimeout(()=>window.print(),250));<\/script></body></html>`);
    printWindow.document.close();
  };
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-6" role="presentation">
    <style dangerouslySetInnerHTML={{ __html: receiptCss }} />
    <div role="dialog" aria-modal="true" aria-labelledby="ipd-receipt-heading" className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
      <header className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><ReceiptText size={21} /></div><div><h2 id="ipd-receipt-heading" className="text-lg font-bold text-slate-950">Print payment receipt</h2><p className="text-xs text-slate-500">{pt.name} · IPD {pt.ipdNumber}</p></div></div>
        <button type="button" onClick={onClose} aria-label="Close print receipt" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={20} /></button>
      </header>
      <div className="grid min-h-0 overflow-y-auto bg-slate-50 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="border-b border-slate-200 bg-white p-5 lg:border-b-0 lg:border-r">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Receipts ({advances.length})</p>
          <div className="max-h-44 space-y-1.5 overflow-y-auto lg:max-h-64">{advances.map((item: any, idx: number) => <button key={item.id || idx} type="button" onClick={() => setData({ patient: pt, advance: item })} className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-sm ${item === adv || (item.id && adv.id === item.id) ? "border-emerald-600 bg-emerald-50 font-semibold text-emerald-900" : "border-slate-200 text-slate-700 hover:bg-slate-50"}`}><span>Receipt {idx + 1}</span><span>₹{Number(item.amount || 0).toLocaleString("en-IN")}</span></button>)}</div>
          <div className="mt-5 border-t border-slate-200 pt-4"><p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Paper size</p><div className="grid grid-cols-2 gap-2">{(["A6", "A4"] as const).map(size => <button key={size} type="button" onClick={() => setReceiptPageSize(size)} aria-pressed={receiptPageSize === size} className={`rounded-lg border px-3 py-2 text-sm font-semibold ${receiptPageSize === size ? "border-emerald-700 bg-emerald-50 text-emerald-800" : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}>{size}</button>)}</div><p className="mt-2 text-xs text-slate-500">{receiptPageSize === "A6" ? "Small receipt sheet" : "Full A4 sheet"}</p></div>
          <div className="mt-5 space-y-2 border-t border-slate-200 pt-4"><button type="button" onClick={() => onOpenEditReceipt(pt, adv)} className="flex w-full items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"><Pencil size={15} /> Edit receipt</button><button type="button" onClick={() => onOpenRecordPayment(pt)} className="flex w-full items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"><Plus size={15} /> Add payment</button></div>
        </aside>
        <div className="min-w-0 p-4 sm:p-6"><div className="mx-auto max-w-lg"><p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Receipt preview</p><div id="inpatient-small-receipt" className="ipd-receipt-paper shadow-sm"><div className="ipd-receipt-brand"><img className="ipd-receipt-logo" src={hospitalConfig.branding.logoUrl} alt="" /><div><div className="ipd-receipt-hospital">{hospitalConfig.legalName || hospitalConfig.name}</div><div className="ipd-receipt-address">{hospitalConfig.address.fullFormatted} · {hospitalConfig.contacts.mobile}</div></div></div><div className="ipd-receipt-title"><h2>Payment receipt</h2><div className="ipd-receipt-date">{displayDate}</div></div><div className="ipd-receipt-meta"><div><span className="ipd-receipt-label">Receipt number</span><strong>{adv.receiptNumber || `GNH-REC-${pt.ipdNumber}`}</strong></div><div style={{ textAlign: "right" }}><span className="ipd-receipt-label">Payment mode</span><strong>{adv.mode || "Cash"}</strong></div></div><div className="ipd-receipt-grid"><div><span className="ipd-receipt-label">Patient</span><strong>{pt.name}</strong></div><div><span className="ipd-receipt-label">UHID / IPD</span><strong>{pt.uhid || "—"} / {pt.ipdNumber}</strong></div><div><span className="ipd-receipt-label">Ward and bed</span><strong>{pt.ward || "—"} · {pt.bedNumber || "—"}</strong></div><div><span className="ipd-receipt-label">Consultant</span><strong>{pt.consultantDoctor || "—"}</strong></div><div className="wide"><span className="ipd-receipt-label">Received for</span><strong>{adv.notes?.trim() || "Inpatient stay payment"}</strong></div></div><div className="ipd-receipt-amount"><span>Amount received</span><strong>₹{amount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></div><div className="ipd-receipt-words"><span className="ipd-receipt-label">Amount in words</span><strong>{numberToWordsINR(amount)}</strong></div><div className="ipd-receipt-bottom"><div><span className="ipd-receipt-label">Received by</span><strong>{adv.receivedBy || "Billing Desk"}</strong></div><div className="ipd-receipt-sign"><img src={docSig} alt="" /><span>Authorized signatory</span></div></div></div></div></div>
      </div>
      <footer className="flex items-center justify-between gap-2 border-t border-slate-200 bg-white px-5 py-4 sm:px-6"><button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Close</button><button type="button" onClick={printReceipt} className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800"><Printer size={17} /> Print {receiptPageSize} receipt</button></footer>
    </div>
  </div>;
}
