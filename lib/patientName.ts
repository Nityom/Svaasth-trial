export function capitalizePatientName(name: string): string {
  return name.trim().replace(/\s+/g, ' ').toLocaleLowerCase('en-IN').replace(/(^|[\s'-])\p{L}/gu, (part) => part.toLocaleUpperCase('en-IN'));
}
