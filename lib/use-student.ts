"use client";

import { useState, useEffect } from "react";
import { STUDENTS, COURSES } from "@/lib/mock-data";
import type { Student } from "@/types";

const FALLBACK = (name: string, studentId: number): Student => ({
  id: studentId,
  fullName: name,
  phone: "—",
  parentName: "—",
  parentPhone: "—",
  dateOfBirth: "—",
  address: "—",
  status: "active",
  courses: [],
  createdAt: new Date().toISOString().split("T")[0],
});

export function useCurrentStudent() {
  const [student, setStudent] = useState<Student | null>(null);

  useEffect(() => {
    fetch("/api/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((user) => {
        if (!user || !user.studentId) return;
        const found = STUDENTS.find((s) => s.id === user.studentId);
        const displayName = user.studentName || user.name;
        setStudent(found ?? FALLBACK(displayName, user.studentId));
      })
      .catch(() => {});
  }, []);

  return student;
}

export function useCurrentStudentCourses(student: Student | null) {
  if (!student) return [];
  return COURSES.filter((c) => student.courses.includes(c.id));
}
