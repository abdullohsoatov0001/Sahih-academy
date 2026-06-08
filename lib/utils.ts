import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Subject, LeadStatus, PaymentStatus, AttendanceStatus } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatMoney(amount: number): string {
  return new Intl.NumberFormat("uz-UZ").format(amount) + " so'm";
}

export function formatMoneyShort(amount: number): string {
  if (amount >= 1_000_000) return (amount / 1_000_000).toFixed(1) + " mln";
  if (amount >= 1_000) return (amount / 1_000).toFixed(0) + " ming";
  return String(amount);
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("ru-RU", {
    day: "2-digit", month: "2-digit", year: "numeric",
  });
}

export function formatDateShort(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("ru-RU", { day: "2-digit", month: "short" });
}

export function daysAgo(dateStr: string): number {
  return Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000);
}

export const subjectLabel: Record<Subject, string> = {
  english: "Ingliz tili",
  russian: "Rus tili",
  arabic: "Arab tili",
  mathematics: "Matematika",
};

export const subjectEmoji: Record<Subject, string> = {
  english: "🇬🇧",
  russian: "🇷🇺",
  arabic: "📖",
  mathematics: "📐",
};

export const subjectColor: Record<Subject, string> = {
  english: "bg-blue-100 text-blue-700",
  russian: "bg-red-100 text-red-700",
  arabic: "bg-green-100 text-green-700",
  mathematics: "bg-yellow-100 text-yellow-700",
};

export const leadStatusLabel: Record<LeadStatus, string> = {
  new: "Yangi",
  contacted: "Bog'lanildi",
  trial_scheduled: "Trial belgilandi",
  trial_done: "Trial o'tdi",
  enrolled: "O'quvchi bo'ldi",
  rejected: "Rad etildi",
};

export const leadStatusColor: Record<LeadStatus, string> = {
  new: "bg-blue-100 text-blue-700 border-blue-200",
  contacted: "bg-orange-100 text-orange-700 border-orange-200",
  trial_scheduled: "bg-purple-100 text-purple-700 border-purple-200",
  trial_done: "bg-teal-100 text-teal-700 border-teal-200",
  enrolled: "bg-green-100 text-green-700 border-green-200",
  rejected: "bg-red-100 text-red-700 border-red-200",
};

export const paymentStatusLabel: Record<PaymentStatus, string> = {
  paid: "To'langan", pending: "Kutilmoqda", overdue: "Muddati o'tgan",
};

export const paymentStatusColor: Record<PaymentStatus, string> = {
  paid: "bg-green-100 text-green-700",
  pending: "bg-yellow-100 text-yellow-700",
  overdue: "bg-red-100 text-red-700",
};

export const attendanceLabel: Record<AttendanceStatus, string> = {
  present: "Keldi", absent: "Kelmadi", late: "Kech keldi", excused: "Sababli",
};

export function getInitials(name: string): string {
  return name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
}

export function getAvatarColor(name: string): string {
  const colors = [
    "bg-blue-500","bg-indigo-500","bg-purple-500","bg-pink-500",
    "bg-teal-500","bg-green-500","bg-orange-500","bg-red-500",
  ];
  let hash = 0;
  for (const c of name) hash = c.charCodeAt(0) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
}
