export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const read = (file: string) => {
  try { return JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", file), "utf8")); }
  catch { return []; }
};

const SUBJECT_LABEL: Record<string, string> = {
  english: "Ingliz tili", russian: "Rus tili", arabic: "Arab tili",
  math: "Matematika", other: "Boshqa",
};
const ROLE_LABEL: Record<string, string> = {
  student: "O'quvchi", teacher: "O'qituvchi", parent: "Ota-ona",
  manager: "Menejer", admin: "Admin",
};
const TYPE_LABEL: Record<string, string> = {
  test: "Test", quiz: "Quiz", homework: "Uy vazifasi", exam: "Imtihon",
};

export async function GET() {
  const accounts   = read("accounts.json");
  const groups     = read("groups.json");
  const grades     = read("grades.json");
  const attendance = read("attendance.json");
  const homework   = read("homework.json");
  const leads      = read("leads.json");

  // ── Basic counts ──────────────────────────────────────────────────────────
  const students = accounts.filter((a: any) => a.role === "student");
  const teachers = accounts.filter((a: any) => a.role === "teacher");
  const parents  = accounts.filter((a: any) => a.role === "parent");

  const counts = {
    students: students.length,
    teachers: teachers.length,
    parents:  parents.length,
    groups:   groups.length,
    grades:   grades.length,
    homework: homework.length,
    uncalledAbsences: attendance.filter((r: any) => !r.called).length,
  };

  // ── Group stats ───────────────────────────────────────────────────────────
  const groupStats = groups.map((g: any) => {
    const teacher = accounts.find((a: any) => a.login === g.teacherLogin);
    return {
      id:           g.id,
      name:         g.name,
      subject:      g.subject,
      subjectLabel: SUBJECT_LABEL[g.subject] || g.subject,
      teacherName:  teacher?.name || g.teacherLogin,
      studentCount: (g.studentLogins || []).length,
      maxStudents:  g.maxStudents || 15,
      schedule:     g.schedule || "",
    };
  });

  // ── Grades by type ────────────────────────────────────────────────────────
  const gradesByType = ["test", "quiz", "homework", "exam"].map(type => {
    const list = grades.filter((g: any) => g.type === type);
    const avg  = list.length
      ? Math.round(list.reduce((s: number, g: any) => s + (g.score / g.maxScore) * 100, 0) / list.length)
      : 0;
    return { type, label: TYPE_LABEL[type], count: list.length, avgScore: avg };
  }).filter(t => t.count > 0);

  // ── Subject distribution ──────────────────────────────────────────────────
  const subjectMap: Record<string, { groups: number; students: number }> = {};
  groups.forEach((g: any) => {
    const s = g.subject || "other";
    if (!subjectMap[s]) subjectMap[s] = { groups: 0, students: 0 };
    subjectMap[s].groups++;
    subjectMap[s].students += (g.studentLogins || []).length;
  });
  const subjectStats = Object.entries(subjectMap).map(([subject, v]) => ({
    subject, label: SUBJECT_LABEL[subject] || subject, ...v,
  }));

  // ── Role distribution ─────────────────────────────────────────────────────
  const roleStats = ["student", "teacher", "parent", "manager", "admin"].map(role => ({
    role, label: ROLE_LABEL[role],
    count: accounts.filter((a: any) => a.role === role).length,
  })).filter(r => r.count > 0);

  // ── Attendance by date (last 7 days) ──────────────────────────────────────
  const dateMap: Record<string, { present: number; absent: number; late: number; excused: number }> = {};
  attendance.forEach((r: any) => {
    if (!dateMap[r.date]) dateMap[r.date] = { present: 0, absent: 0, late: 0, excused: 0 };
    const st = r.status as keyof typeof dateMap[string];
    if (st in dateMap[r.date]) dateMap[r.date][st]++;
  });
  const attendanceByDate = Object.entries(dateMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-7)
    .map(([date, v]) => ({ date: date.slice(5), ...v }));

  // ── Grades per student (top performers) ───────────────────────────────────
  const studentGradeMap: Record<string, number[]> = {};
  grades.forEach((g: any) => {
    if (!studentGradeMap[g.studentLogin]) studentGradeMap[g.studentLogin] = [];
    studentGradeMap[g.studentLogin].push(Math.round((g.score / g.maxScore) * 100));
  });
  const topStudents = Object.entries(studentGradeMap)
    .map(([login, pcts]) => {
      const acc = accounts.find((a: any) => a.login === login);
      const avg = Math.round(pcts.reduce((s, p) => s + p, 0) / pcts.length);
      return { login, name: acc?.name || login, avgPct: avg, gradeCount: pcts.length };
    })
    .sort((a, b) => b.avgPct - a.avgPct)
    .slice(0, 5);

  // ── Recent students ───────────────────────────────────────────────────────
  const recentStudents = students
    .sort((a: any, b: any) => b.createdAt?.localeCompare(a.createdAt || "") || 0)
    .slice(0, 6)
    .map((s: any) => {
      const parent = parents.find((p: any) => Number(p.studentId) === Number(s.studentId));
      const myGroups = groups.filter((g: any) => (g.studentLogins || []).includes(s.login));
      return {
        id: s.id, login: s.login, name: s.name,
        parentName: parent?.name || "—",
        parentPhone: parent?.phone || "",
        groupCount: myGroups.length,
        groupNames: myGroups.map((g: any) => g.name),
        createdAt: s.createdAt,
      };
    });

  // ── Grades by group (for bar chart) ──────────────────────────────────────
  const gradesByGroup = groups.map((g: any) => {
    const gGrades = grades.filter((gr: any) => gr.groupId === g.id);
    const avg = gGrades.length
      ? Math.round(gGrades.reduce((s: number, gr: any) => s + (gr.score / gr.maxScore) * 100, 0) / gGrades.length)
      : 0;
    return { name: g.name, subject: g.subject, gradeCount: gGrades.length, avgScore: avg };
  }).filter((g: any) => g.gradeCount > 0);

  // ── Leads funnel ─────────────────────────────────────────────────────────
  const LEAD_STAGES = ["new","contacted","trial_scheduled","trial_done","enrolled"];
  const leadsFunnel = LEAD_STAGES.map(status => ({
    status,
    count: leads.filter((l: any) => l.status === status).length,
  }));
  const enrolledCount = leads.filter((l: any) => l.status === "enrolled").length;
  const leadConversion = leads.length > 0
    ? Math.round((enrolledCount / leads.length) * 100) : 0;

  // ── Attendance rate (last 30 days) ────────────────────────────────────────
  const totalAttRecs = attendance.length;
  const presentRecs  = attendance.filter((r: any) => r.status === "present").length;
  const attendanceRate = totalAttRecs > 0
    ? Math.round((presentRecs / totalAttRecs) * 100) : 0;

  // ── Groups by creation month (student growth proxy) ───────────────────────
  const monthMap: Record<string, number> = {};
  students.forEach((s: any) => {
    if (!s.createdAt) return;
    const month = s.createdAt.slice(0, 7);
    monthMap[month] = (monthMap[month] || 0) + 1;
  });
  const studentGrowth = Object.entries(monthMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([month, count]) => ({ month: month.slice(5), count }));

  return NextResponse.json({
    counts, groupStats, gradesByType, subjectStats, roleStats,
    attendanceByDate, topStudents, recentStudents, gradesByGroup,
    leadsFunnel, leadConversion, attendanceRate, studentGrowth,
    leadsTotal: leads.length, leadsEnrolled: enrolledCount,
  });
}
