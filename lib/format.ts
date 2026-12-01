export function formatPrice(cents: number) {
  if (cents === 0) return "Free";
  return new Intl.NumberFormat("en-GB", { style: "currency", currency: "PLN", maximumFractionDigits: cents % 100 ? 2 : 0 }).format(cents / 100);
}
export function formatDate(date: Date | string) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Warsaw" }).format(new Date(date));
}
export function formatDateLong(date: Date | string) {
  return new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Warsaw" }).format(new Date(date));
}
export function formatTime(date: Date | string) {
  return new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Europe/Warsaw" }).format(new Date(date));
}
export function formatMonth(date: Date | string) {
  return new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "Europe/Warsaw" }).format(new Date(date)).toUpperCase();
}
export function formatDay(date: Date | string) {
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", timeZone: "Europe/Warsaw" }).format(new Date(date));
}
export function slugify(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
}
