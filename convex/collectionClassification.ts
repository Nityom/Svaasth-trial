export type CollectionCategory = "Consultation" | "Minor OT" | "Other";

export function billLines(items: unknown): { service: string; category: CollectionCategory; weight: number }[] {
  if (typeof items === "string") {
    try { items = JSON.parse(items); } catch { return []; }
  }
  if (!Array.isArray(items)) return [];
  return items.filter((item) => item && typeof item === "object").map((item) => {
    const service = String(item.description ?? item.name ?? "Service").trim() || "Service";
    const itemType = String(item.item_type ?? "").toLowerCase();
    const category: CollectionCategory = itemType === "consultation" || /\bconsult(?:ation|ing)?\b/i.test(service)
      ? "Consultation" : /^(medicine|medication|drug|pharmacy)$/i.test(itemType) ? "Other" : "Minor OT";
    const explicit = item.total === "" || item.total == null ? NaN : Number(item.total);
    const unit = Number(item.unit_price ?? item.unitPrice ?? item.price ?? item.rate);
    const quantity = Number(item.quantity) || 1;
    const discount = Number(item.discount) || 0;
    const weight = Number.isFinite(explicit) ? explicit : Number.isFinite(unit) ? Math.max(0, unit * quantity - discount) : 0;
    return { service, category, weight: Math.max(0, weight) };
  });
}

export function splitReceipt(amount: number, lines: ReturnType<typeof billLines>) {
  if (!lines.length) return [{ service: "Unspecified service", category: "Other" as const, amount }];
  const totalCents = Math.round(amount * 100);
  const weightTotal = lines.reduce((sum, line) => sum + line.weight, 0);
  let allocated = 0;
  return lines.map((line, index) => {
    const cents = index === lines.length - 1 ? totalCents - allocated :
      Math.min(totalCents - allocated, Math.round(totalCents * (weightTotal > 0 ? line.weight / weightTotal : 1 / lines.length)));
    allocated += cents;
    return { service: line.service, category: line.category, amount: cents / 100 };
  }).filter((line) => line.amount > 0);
}
