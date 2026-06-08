export type Role = "admin" | "manager" | "teacher" | "parent" | "student";

export type Subject = "english" | "russian" | "arabic" | "mathematics";

export type LeadStatus =
  | "new"
  | "contacted"
  | "trial_scheduled"
  | "trial_done"
  | "enrolled"
  | "rejected";

export type StudentStatus = "active" | "inactive" | "graduated" | "suspended";

export type PaymentStatus = "paid" | "pending" | "overdue";

export type AttendanceStatus = "present" | "absent" | "late" | "excused";

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  avatar?: string;
  createdAt: string;
}

export interface Course {
  id: number;
  name: string;
  subject: Subject;
  description: string;
  teacherId: number;
  teacherName: string;
  schedule: string;
  level: "beginner" | "intermediate" | "advanced";
  durationMonths: number;
  priceMonthly: number;
  maxStudents: number;
  enrolledCount: number;
  isActive: boolean;
}

export interface Student {
  id: number;
  fullName: string;
  phone: string;
  email?: string;
  parentName: string;
  parentPhone: string;
  dateOfBirth?: string;
  address?: string;
  status: StudentStatus;
  courses: number[];
  telegramId?: string;
  createdAt: string;
}

export interface Teacher {
  id: number;
  name: string;
  subjects: Subject[];
  phone: string;
  email: string;
  bio: string;
  experience: number;
  photo?: string;
  rating: number;
  studentsCount: number;
}

export interface Lead {
  id: number;
  fullName: string;
  phone: string;
  email?: string;
  courseInterest: Subject;
  message?: string;
  trialRequested: boolean;
  status: LeadStatus;
  assignedTo?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: number;
  studentId: number;
  studentName: string;
  courseId: number;
  courseName: string;
  amount: number;
  month: string;
  status: PaymentStatus;
  paidAt?: string;
  createdAt: string;
}

export interface AttendanceRecord {
  id: number;
  studentId: number;
  studentName: string;
  courseId: number;
  date: string;
  status: AttendanceStatus;
  notes?: string;
}

export interface Grade {
  id: number;
  studentId: number;
  courseId: number;
  type: "test" | "exam" | "homework" | "quiz";
  score: number;
  maxScore: number;
  date: string;
  comment?: string;
}

export interface Homework {
  id: number;
  courseId: number;
  title: string;
  description: string;
  dueDate: string;
  createdAt: string;
  submissionsCount: number;
}

export interface AnalyticsOverview {
  totalStudents: number;
  newThisMonth: number;
  revenueThisMonth: number;
  revenueLastMonth: number;
  attendanceRate: number;
  newLeads: number;
  leadConversion: number;
  pendingPayments: number;
}
