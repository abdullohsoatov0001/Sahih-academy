import type {
  Student, Teacher, Course, Lead, Payment,
  AttendanceRecord, Grade, Homework, AnalyticsOverview,
} from "@/types";

export const TEACHERS: Teacher[] = [
  { id: 1, name: "Murod Aliyev", subjects: ["english"], phone: "+998901234568", email: "murod@sahih.uz", bio: "IELTS 8.0, Cambridge sertifikati. 8 yillik tajriba.", experience: 8, rating: 4.9, studentsCount: 45 },
  { id: 2, name: "Dilnoza Karimova", subjects: ["russian"], phone: "+998901234569", email: "dilnoza@sahih.uz", bio: "MDU filologiya fakultetini tamomlagan. 6 yillik tajriba.", experience: 6, rating: 4.8, studentsCount: 32 },
  { id: 3, name: "Jasur Toshmatov", subjects: ["arabic"], phone: "+998901234570", email: "jasur@sahih.uz", bio: "Al-Azhar universiteti bitiruvchisi. Tajvid mutaxassisi.", experience: 10, rating: 4.9, studentsCount: 58 },
  { id: 4, name: "Nodira Yusupova", subjects: ["mathematics"], phone: "+998901234571", email: "nodira@sahih.uz", bio: "ToshDTU matematik, DTM tayyorgarlik bo'yicha ekspert.", experience: 7, rating: 4.7, studentsCount: 38 },
];

export const COURSES: Course[] = [
  { id: 1, name: "English Beginner A1", subject: "english", description: "Boshlang'ich daraja. Alifbo, grammatika asoslari.", teacherId: 1, teacherName: "Murod Aliyev", schedule: "Du, Chor, Juma | 09:00–10:30", level: "beginner", durationMonths: 3, priceMonthly: 450000, maxStudents: 15, enrolledCount: 12, isActive: true },
  { id: 2, name: "English Intermediate B1", subject: "english", description: "O'rta daraja. Grammar, speaking, writing.", teacherId: 1, teacherName: "Murod Aliyev", schedule: "Se, Pa, Shan | 11:00–12:30", level: "intermediate", durationMonths: 4, priceMonthly: 550000, maxStudents: 12, enrolledCount: 10, isActive: true },
  { id: 3, name: "Russian Language A1", subject: "russian", description: "Kirill alifbosi va asosiy so'zlar.", teacherId: 2, teacherName: "Dilnoza Karimova", schedule: "Du, Chor | 14:00–15:30", level: "beginner", durationMonths: 3, priceMonthly: 400000, maxStudents: 15, enrolledCount: 9, isActive: true },
  { id: 4, name: "Arabic Quran Reading", subject: "arabic", description: "Qur'on o'qish va tajvid qoidalari.", teacherId: 3, teacherName: "Jasur Toshmatov", schedule: "Du–Juma | 08:00–09:00", level: "beginner", durationMonths: 6, priceMonthly: 350000, maxStudents: 20, enrolledCount: 18, isActive: true },
  { id: 5, name: "Arabic Conversation", subject: "arabic", description: "Modern arab tili, suhbat.",  teacherId: 3, teacherName: "Jasur Toshmatov", schedule: "Se, Pa | 16:00–17:30", level: "intermediate", durationMonths: 4, priceMonthly: 480000, maxStudents: 10, enrolledCount: 8, isActive: true },
  { id: 6, name: "Mathematics 5–7 sinf", subject: "mathematics", description: "Algebra va geometriya asoslari.", teacherId: 4, teacherName: "Nodira Yusupova", schedule: "Du, Chor, Juma | 15:00–16:30", level: "beginner", durationMonths: 3, priceMonthly: 380000, maxStudents: 15, enrolledCount: 13, isActive: true },
  { id: 7, name: "Mathematics DTM", subject: "mathematics", description: "DTM va olimpiada tayyorgarlik.", teacherId: 4, teacherName: "Nodira Yusupova", schedule: "Se, Pa, Shan | 14:00–15:30", level: "advanced", durationMonths: 6, priceMonthly: 500000, maxStudents: 12, enrolledCount: 11, isActive: true },
];

export const STUDENTS: Student[] = [
  { id: 1,  fullName: "Abdulloh Rahimov",    phone: "+998901111001", parentName: "Behruz Rahimov",    parentPhone: "+998901111010", dateOfBirth: "2010-03-15", address: "Yunusobod",       status: "active", courses: [1, 6], createdAt: "2024-09-02" },
  { id: 2,  fullName: "Zulfiya Hasanova",     phone: "+998901111002", parentName: "Kamola Hasanova",   parentPhone: "+998901111011", dateOfBirth: "2011-07-22", address: "Chilonzor",       status: "active", courses: [1, 4], createdAt: "2024-09-03" },
  { id: 3,  fullName: "Sherzod Mirzayev",     phone: "+998901111003", parentName: "Otabek Mirzayev",   parentPhone: "+998901111012", dateOfBirth: "2009-11-05", address: "Mirzo Ulug'bek",  status: "active", courses: [2, 7], createdAt: "2024-09-05" },
  { id: 4,  fullName: "Malika Qodirov",       phone: "+998901111004", parentName: "Sarvar Qodirov",    parentPhone: "+998901111013", dateOfBirth: "2012-01-30", address: "Shayxontohur",    status: "active", courses: [4, 6], createdAt: "2024-09-06" },
  { id: 5,  fullName: "Islom Ergashev",       phone: "+998901111005", parentName: "Dilshod Ergashev",  parentPhone: "+998901111014", dateOfBirth: "2010-08-18", address: "Bektemir",        status: "active", courses: [1, 4], createdAt: "2024-09-10" },
  { id: 6,  fullName: "Nargiza Sultanova",    phone: "+998901111006", parentName: "Farida Sultanova",  parentPhone: "+998901111015", dateOfBirth: "2011-04-10", address: "Yashnobod",       status: "active", courses: [3, 4], createdAt: "2024-09-12" },
  { id: 7,  fullName: "Bobur Nazarov",        phone: "+998901111007", parentName: "Hamid Nazarov",     parentPhone: "+998901111016", dateOfBirth: "2009-06-25", address: "Olmazor",         status: "active", courses: [2, 7], createdAt: "2024-09-15" },
  { id: 8,  fullName: "Feruza Yaxshiliqova",  phone: "+998901111008", parentName: "Mansur Yaxshiliqov",parentPhone: "+998901111017", dateOfBirth: "2012-09-12", address: "Uchtepa",         status: "active", courses: [4, 6], createdAt: "2024-09-18" },
  { id: 9,  fullName: "Jamshid Holiqov",      phone: "+998901111009", parentName: "Baxtiyor Holiqov",  parentPhone: "+998901111018", dateOfBirth: "2010-12-03", address: "Sergeli",         status: "active", courses: [1, 3], createdAt: "2024-09-20" },
  { id: 10, fullName: "Umida Tursunova",      phone: "+998901111010", parentName: "Gulnora Tursunova", parentPhone: "+998901111019", dateOfBirth: "2011-02-28", address: "Yunusobod",       status: "active", courses: [4, 5], createdAt: "2024-10-01" },
  { id: 11, fullName: "Sanjar Xolmatov",      phone: "+998901111011", parentName: "Rustam Xolmatov",   parentPhone: "+998901111020", dateOfBirth: "2009-05-14", address: "Mirzo Ulug'bek",  status: "active", courses: [2, 6], createdAt: "2024-10-03" },
  { id: 12, fullName: "Dildora Askarova",     phone: "+998901111012", parentName: "Ziyod Askarov",     parentPhone: "+998901111021", dateOfBirth: "2012-10-07", address: "Chilonzor",       status: "inactive", courses: [4], createdAt: "2024-10-05" },
  { id: 13, fullName: "Temur Razzaqov",       phone: "+998901111013", parentName: "Alisher Razzaqov",  parentPhone: "+998901111022", dateOfBirth: "2010-07-19", address: "Shayxontohur",    status: "active", courses: [7, 3], createdAt: "2024-10-08" },
  { id: 14, fullName: "Mohira Usmonova",      phone: "+998901111014", parentName: "Xasan Usmonov",     parentPhone: "+998901111023", dateOfBirth: "2011-11-23", address: "Olmazor",         status: "active", courses: [4, 6], createdAt: "2024-11-01" },
  { id: 15, fullName: "Akbar Xasanov",        phone: "+998901111015", parentName: "Lochinbek Xasanov", parentPhone: "+998901111024", dateOfBirth: "2009-03-08", address: "Yashnobod",       status: "active", courses: [1, 5], createdAt: "2024-11-05" },
];

export const LEADS: Lead[] = [
  { id: 1,  fullName: "Sarvar Eshmatov",     phone: "+998901112001", courseInterest: "english",     trialRequested: true,  status: "new",             notes: "",                   createdAt: "2024-11-28", updatedAt: "2024-11-28" },
  { id: 2,  fullName: "Gulbahor Nazarova",   phone: "+998901112002", courseInterest: "arabic",      trialRequested: false, status: "new",             notes: "",                   createdAt: "2024-11-27", updatedAt: "2024-11-27" },
  { id: 3,  fullName: "Firdavs Sultonov",    phone: "+998901112003", courseInterest: "mathematics", trialRequested: true,  status: "contacted",       notes: "Qo'ng'iroq qilindi", createdAt: "2024-11-25", updatedAt: "2024-11-26" },
  { id: 4,  fullName: "Barno Yusupova",      phone: "+998901112004", courseInterest: "russian",     trialRequested: false, status: "contacted",       notes: "WhatsApp orqali",    createdAt: "2024-11-24", updatedAt: "2024-11-25" },
  { id: 5,  fullName: "Ulugbek Kalandarov",  phone: "+998901112005", courseInterest: "english",     trialRequested: true,  status: "trial_scheduled", notes: "02.12 soat 10:00",   createdAt: "2024-11-22", updatedAt: "2024-11-28" },
  { id: 6,  fullName: "Dilrabo Xoliqova",    phone: "+998901112006", courseInterest: "arabic",      trialRequested: true,  status: "trial_scheduled", notes: "03.12 soat 08:00",   createdAt: "2024-11-21", updatedAt: "2024-11-27" },
  { id: 7,  fullName: "Shamsiddin Tursunov", phone: "+998901112007", courseInterest: "mathematics", trialRequested: true,  status: "trial_done",      notes: "Juda yaxshi taassurot", createdAt: "2024-11-18", updatedAt: "2024-11-25" },
  { id: 8,  fullName: "Maftuna Jurayeva",    phone: "+998901112008", courseInterest: "english",     trialRequested: true,  status: "trial_done",      notes: "Qayta qo'ng'iroq kerak", createdAt: "2024-11-17", updatedAt: "2024-11-22" },
  { id: 9,  fullName: "Jasurbek Qoraboyev",  phone: "+998901112009", courseInterest: "arabic",      trialRequested: true,  status: "enrolled",        notes: "Yanvar guruhiga yozildi", createdAt: "2024-11-10", updatedAt: "2024-11-20" },
  { id: 10, fullName: "Ziyoda Ergasheva",    phone: "+998901112010", courseInterest: "russian",     trialRequested: false, status: "enrolled",        notes: "To'lov amalga oshirildi", createdAt: "2024-11-08", updatedAt: "2024-11-18" },
  { id: 11, fullName: "Otabek Mirzaev",      phone: "+998901112011", courseInterest: "mathematics", trialRequested: true,  status: "rejected",        notes: "Narx mos kelmadi",   createdAt: "2024-11-05", updatedAt: "2024-11-12" },
  { id: 12, fullName: "Shahnoza Rahimova",   phone: "+998901112012", courseInterest: "english",     trialRequested: false, status: "new",             notes: "",                   createdAt: "2024-11-29", updatedAt: "2024-11-29" },
];

export const PAYMENTS: Payment[] = [
  ...STUDENTS.flatMap((s) =>
    ["2024-09", "2024-10", "2024-11"].flatMap((month, mi) =>
      s.courses.map((cid, ci) => {
        const course = COURSES.find((c) => c.id === cid)!;
        const isPaid = Math.random() > 0.1 || month !== "2024-11";
        return {
          id: s.id * 100 + cid * 10 + mi,
          studentId: s.id,
          studentName: s.fullName,
          courseId: cid,
          courseName: course.name,
          amount: course.priceMonthly,
          month,
          status: (isPaid ? "paid" : mi === 2 ? "pending" : "paid") as Payment["status"],
          paidAt: isPaid ? `${month}-${String(Math.floor(Math.random() * 10) + 1).padStart(2, "0")}` : undefined,
          createdAt: `${month}-01`,
        };
      })
    )
  ),
];

export const GRADES: Grade[] = [
  { id: 1, studentId: 1, courseId: 1, type: "test",  score: 87, maxScore: 100, date: "2024-11-15", comment: "Yaxshi natija" },
  { id: 2, studentId: 1, courseId: 1, type: "quiz",  score: 45, maxScore: 50,  date: "2024-11-22" },
  { id: 3, studentId: 2, courseId: 1, type: "test",  score: 92, maxScore: 100, date: "2024-11-15" },
  { id: 4, studentId: 3, courseId: 2, type: "exam",  score: 78, maxScore: 100, date: "2024-11-20", comment: "Yaxshilanish kerak" },
  { id: 5, studentId: 5, courseId: 1, type: "test",  score: 95, maxScore: 100, date: "2024-11-15" },
  { id: 6, studentId: 7, courseId: 2, type: "quiz",  score: 38, maxScore: 50,  date: "2024-11-22" },
];

export const HOMEWORK: Homework[] = [
  { id: 1, courseId: 1, title: "Unit 5 — Reading comprehension", description: "Textbook p.45-47 o'qing va savollarga javob bering.", dueDate: "2024-12-05", createdAt: "2024-12-02", submissionsCount: 7 },
  { id: 2, courseId: 2, title: "Present Perfect darsi", description: "20 ta jumla tuzing Present Perfect shaklida.", dueDate: "2024-12-04", createdAt: "2024-12-01", submissionsCount: 5 },
  { id: 3, courseId: 4, title: "Tajvid harflari", description: "Makhraj harflarini yodlang.", dueDate: "2024-12-03", createdAt: "2024-11-30", submissionsCount: 12 },
  { id: 4, courseId: 7, title: "Algebra — tenlamalar sistemasi", description: "Darslik 156-162 masalalarini yeching.", dueDate: "2024-12-06", createdAt: "2024-12-02", submissionsCount: 8 },
];

export const ANALYTICS: AnalyticsOverview = {
  totalStudents: 15,
  newThisMonth: 3,
  revenueThisMonth: PAYMENTS
    .filter((p) => p.month === "2024-11" && p.status === "paid")
    .reduce((s, p) => s + p.amount, 0),
  revenueLastMonth: PAYMENTS
    .filter((p) => p.month === "2024-10" && p.status === "paid")
    .reduce((s, p) => s + p.amount, 0),
  attendanceRate: 84,
  newLeads: LEADS.filter((l) => l.status === "new").length,
  leadConversion: Math.round(
    (LEADS.filter((l) => l.status === "enrolled").length / LEADS.length) * 100
  ),
  pendingPayments: PAYMENTS.filter((p) => p.status === "pending").length,
};

export const STUDENT_GROWTH = [
  { month: "Iyul",   count: 6 },
  { month: "Avg",    count: 9 },
  { month: "Sen",    count: 12 },
  { month: "Okt",   count: 13 },
  { month: "Noy",   count: 15 },
  { month: "Dek",   count: 18 },
];

export const REVENUE_CHART = [
  { month: "Iyul",  total: 4200000 },
  { month: "Avg",   total: 5800000 },
  { month: "Sen",   total: 8400000 },
  { month: "Okt",  total: 9200000 },
  { month: "Noy",  total: ANALYTICS.revenueLastMonth },
  { month: "Dek",  total: ANALYTICS.revenueThisMonth },
];
