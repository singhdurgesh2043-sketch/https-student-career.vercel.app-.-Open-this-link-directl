import React from 'react';
import {
  Users,
  CalendarCheck,
  CreditCard,
  Clock,
  Receipt,
  FileSpreadsheet,
  AlertCircle,
  CheckCircle,
  MessageCircle,
  ArrowRight,
  ChevronRight,
  Download,
  GraduationCap,
  BarChart3,
  Building2,
  FileText,
  User,
} from 'lucide-react';
import { CentreProfile, Student, Batch, AttendanceRecord, FeePayment, ActiveScreen, Teacher } from '../types';
import { generateFeeReceiptPDF } from '../lib/pdfGenerator';
import { openWhatsAppChat } from '../lib/whatsapp';

interface DashboardScreenProps {
  centre: CentreProfile;
  students: Student[];
  batches: Batch[];
  attendance: AttendanceRecord[];
  payments: FeePayment[];
  teachers?: Teacher[];
  onNavigate: (screen: ActiveScreen) => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  centre,
  students,
  batches,
  attendance,
  payments,
  teachers = [],
  onNavigate,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const todayAttendance = attendance.filter((a) => a.date === todayStr);

  const presentCount = todayAttendance.filter((a) => a.status === 'present').length;
  const absentCount = todayAttendance.filter((a) => a.status === 'absent').length;
  const totalMarked = todayAttendance.length;
  const attendanceRate = totalMarked > 0 ? Math.round((presentCount / totalMarked) * 100) : 92;

  // Fee metrics
  const totalFeesExpected = students.reduce((acc, s) => acc + (s.monthly_fees - s.discount), 0);
  const totalCollected = payments.reduce((acc, p) => acc + p.amount, 0);
  const totalPending = students.reduce((acc, s) => acc + (s.pending_balance || 0), 0);
  const dueStudents = students.filter(
    (s) => (s.pending_balance && s.pending_balance > 0) || s.payment_status === 'overdue' || s.payment_status === 'pending'
  );
  const dueCount = dueStudents.length;

  // Past 7 Days Attendance Trend calculation for District Analytics (100% Real Application Data)
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().split('T')[0];
    const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' });
    const dayRecords = attendance.filter((a) => a.date === dateStr);
    const dayPresent = dayRecords.filter((a) => a.status === 'present' || a.status === 'late').length;
    const hasRecords = dayRecords.length > 0;
    const rate = hasRecords ? Math.round((dayPresent / dayRecords.length) * 100) : 0;
    return { dateStr, dayLabel, rate, count: dayRecords.length, hasRecords };
  });

  const markedDays = last7Days.filter((d) => d.hasRecords);
  const avgAttendanceRate = markedDays.length > 0
    ? Math.round(markedDays.reduce((acc, d) => acc + d.rate, 0) / markedDays.length)
    : (totalMarked > 0 ? attendanceRate : 0);

  // Class-wise student distribution
  const classCounts: Record<string, number> = {};
  students.forEach((s) => {
    const cls = s.class || 'Other';
    classCounts[cls] = (classCounts[cls] || 0) + 1;
  });
  const classBreakdown = Object.entries(classCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  const handleDownloadReceipt = (payment: FeePayment) => {
    const student = students.find((s) => s.id === payment.student_id) || {
      id: payment.student_id,
      centre_id: centre.id,
      admission_no: 'N/A',
      name: payment.student_name,
      father_name: 'Parent',
      parent_contact: '9876543210',
      parent_whatsapp: '9876543210',
      admission_date: todayStr,
      class: 'Class 10',
      subjects: ['All'],
      monthly_fees: payment.amount,
      discount: 0,
      payment_due_date: 5,
      payment_status: 'paid',
      is_active: true,
    };
    generateFeeReceiptPDF(payment, student, centre);
  };

  const handleWhatsAppAlert = (student: Student) => {
    openWhatsAppChat({
      parentPhone: student.parent_whatsapp,
      studentName: student.name,
      centreName: centre.name,
      type: 'fee_reminder',
      details: {
        amount: student.pending_balance || student.monthly_fees,
        dueDate: `${student.payment_due_date}th of this month`,
        month: 'Current Cycle',
      },
    });
  };

  const formatDisplayTitle = (name?: string): string => {
    if (!name) return 'Student Career Academy';
    const trimmed = name.trim();
    if (trimmed.length > 4 && trimmed === trimmed.toUpperCase()) {
      return trimmed
        .toLowerCase()
        .replace(/\b\w/g, (ch) => ch.toUpperCase());
    }
    return trimmed;
  };

  const formatPaymentMethod = (method: string): string => {
    const m = method.trim().toLowerCase();
    if (m === 'upi') return 'UPI';
    return m.replace(/_/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase());
  };

  // Shared UI tokens (<= 5 distinct button styles, <= 8 text colours)
  const statBtnCls =
    'px-2 py-2 rounded-lg hover:bg-white/10 active:scale-95 transition text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70';
  const tileBtnCls =
    'flex flex-col items-center justify-center min-h-[84px] p-3 bg-slate-50/70 rounded-2xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/40 active:scale-95 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600';
  const linkBtnCls =
    'min-h-[36px] px-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600';
  const iconBtnCls =
    'w-9 h-9 rounded-xl bg-white border border-slate-200 hover:border-blue-400 text-slate-600 hover:text-blue-700 inline-flex items-center justify-center shrink-0 transition cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600';

  const modules: { id: ActiveScreen; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
    { id: 'fees', label: 'Collect Fees', icon: Receipt },
    { id: 'students', label: 'Students', icon: Users },
    { id: 'teachers', label: 'Faculty & Staff', icon: GraduationCap },
    { id: 'timetable', label: 'Timetable', icon: Clock },
    { id: 'reports', label: 'Reports & PDF', icon: FileSpreadsheet },
  ];

  return (
    <div className="space-y-4 pb-6">
      {/* Centre Welcome Banner */}
      <div className="bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 rounded-3xl p-5 text-white shadow-lg border border-white/10 relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex items-start justify-between gap-3 relative z-10">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 px-3 py-1 rounded-full mb-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" aria-hidden="true" />
              <span className="text-xs font-semibold text-blue-100">
                Session 2026–27 • District Portal
              </span>
            </div>
            <h2 className="text-xl font-bold tracking-tight text-white">
              {formatDisplayTitle(centre.name)}
            </h2>
            <p className="text-xs text-blue-100 mt-1 max-w-xs font-medium leading-relaxed">
              {centre.tagline || 'Leading Educational & Coaching Institute'}
            </p>
          </div>
          {/* Purely decorative institution mark (not an interactive arrow) */}
          <div
            aria-hidden="true"
            className="w-11 h-11 bg-white/10 rounded-2xl flex items-center justify-center border border-white/20 shrink-0"
          >
            <Building2 className="w-5 h-5 text-blue-100" />
          </div>
        </div>

        {/* Quick Highlights Bar — equal columns with perfectly centered vertical dividers */}
        <div className="grid grid-cols-4 gap-0 divide-x divide-white/15 mt-5 pt-4 border-t border-white/15 relative z-10">
          <button
            type="button"
            onClick={() => onNavigate('students')}
            className={statBtnCls}
          >
            <p className="text-xs text-blue-100 font-medium">Students</p>
            <p className="text-sm font-bold text-white mt-0.5 tabular-nums">{students.length}</p>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('teachers')}
            className={statBtnCls}
          >
            <p className="text-xs text-blue-100 font-medium">Faculty</p>
            <p className="text-sm font-bold text-white mt-0.5 tabular-nums">{teachers.length}</p>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('timetable')}
            className={statBtnCls}
          >
            <p className="text-xs text-blue-100 font-medium">Batches</p>
            <p className="text-sm font-bold text-white mt-0.5 tabular-nums">{batches.length}</p>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('fees')}
            className={statBtnCls}
          >
            <p className="text-xs text-blue-100 font-medium">Due A/C</p>
            <p className="text-sm font-bold text-white mt-0.5 tabular-nums">{dueCount}</p>
          </button>
        </div>
      </div>

      {/* Primary KPI Metrics — semantic buttons with matching sub-stat icon chips */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onNavigate('attendance')}
          className="text-left bg-white p-4 rounded-3xl border border-slate-200 shadow-xs hover:border-blue-300 active:scale-[0.98] transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-100 shrink-0">
                <CalendarCheck className="w-4 h-4" aria-hidden="true" />
              </div>
              <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                Today
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-600">Attendance Rate</p>
            <p className="text-2xl font-extrabold text-slate-900 tracking-tight tabular-nums mt-0.5">
              {attendanceRate}%
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 mt-2.5 text-xs">
            <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-md tabular-nums">
              <CheckCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {presentCount} Present
            </span>
            <span className="inline-flex items-center gap-1 text-rose-700 font-semibold bg-rose-50 px-2 py-0.5 rounded-md tabular-nums">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {absentCount} Absent
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('fees')}
          className="text-left bg-white p-4 rounded-3xl border border-slate-200 shadow-xs hover:border-blue-300 active:scale-[0.98] transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center border border-blue-100 shrink-0">
                <CreditCard className="w-4 h-4" aria-hidden="true" />
              </div>
              <span className="text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full">
                Collected
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-600">Fee Realized</p>
            <p className="text-2xl font-extrabold text-slate-900 tracking-tight tabular-nums mt-0.5">
              ₹{totalCollected.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="mt-2.5">
            <span className="inline-flex items-center gap-1 text-xs text-amber-800 font-semibold bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200 tabular-nums max-w-full">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">Due: ₹{totalPending.toLocaleString('en-IN')}</span>
            </span>
          </div>
        </button>
      </div>

      {/* Operational Modules (single unified Quick Actions grid — aligned card heading) */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs">
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center border border-blue-100 shrink-0">
              <BarChart3 className="w-4 h-4" aria-hidden="true" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">
              Quick Actions
            </h3>
          </div>
          <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0">
            6 Modules
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {modules.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              className={tileBtnCls}
            >
              <div className="w-9 h-9 rounded-xl bg-white text-blue-700 flex items-center justify-center mb-1.5 border border-slate-200">
                <Icon className="w-4 h-4" aria-hidden="true" />
              </div>
              <span className="text-xs font-semibold text-slate-900 text-center leading-tight">
                {label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* District Analytics & Attendance Trend Chart */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center border border-blue-100 shrink-0">
              <BarChart3 className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">Attendance Trend</h3>
              <p className="text-xs text-slate-600 font-medium">Last 7 days presence rate</p>
            </div>
          </div>
          <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full tabular-nums whitespace-nowrap shrink-0">
            {markedDays.length > 0 ? `Avg: ${avgAttendanceRate}%` : totalMarked > 0 ? `Today: ${attendanceRate}%` : 'No Records'}
          </span>
        </div>

        {/* 7-Day Visual Spark Chart */}
        <div className="flex items-end justify-between gap-1.5 h-28 pt-3 pb-1 border-b border-slate-100">
          {last7Days.map((item, idx) => (
            <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
              <span className="text-xs font-semibold text-slate-600 tabular-nums">
                {item.hasRecords ? `${item.rate}%` : '—'}
              </span>
              <div className="w-full bg-slate-100 rounded-t-lg overflow-hidden flex flex-col justify-end h-14 relative">
                <div
                  style={{ height: item.hasRecords ? `${Math.max(item.rate, 8)}%` : '4px' }}
                  className={`w-full rounded-t-lg transition-all duration-500 ${
                    !item.hasRecords
                      ? 'bg-slate-300'
                      : item.rate >= 90
                      ? 'bg-emerald-600'
                      : item.rate >= 75
                      ? 'bg-blue-600'
                      : 'bg-rose-600'
                  }`}
                />
              </div>
              <span className="text-xs font-semibold text-slate-600">{item.dayLabel}</span>
            </div>
          ))}
        </div>

        {/* Class Distribution Breakdown */}
        <div className="mt-4 pt-3 border-t border-slate-100">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-bold text-slate-900">Class-Wise Distribution</span>
            <span className="text-xs text-slate-600 font-medium">Top Cohorts</span>
          </div>
          <div className="space-y-2">
            {classBreakdown.map(([cls, cnt]) => {
              const pct = students.length > 0 ? Math.round((cnt / students.length) * 100) : 0;
              return (
                <div key={cls}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-slate-900">{cls}</span>
                    <span className="text-slate-600 font-medium tabular-nums">{cnt} students ({pct}%)</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${pct}%` }}
                      className="h-full bg-blue-700 rounded-full transition-all duration-500"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Institutional District Inspection Banner */}
      <div className="bg-slate-900 rounded-3xl p-4 sm:p-5 text-white shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border border-slate-800">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-blue-100 text-xs font-semibold mb-1">
            <Building2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>District Inspection Protocol</span>
          </div>
          <h3 className="text-sm font-bold text-white tracking-tight">Institutional Dossier &amp; Verification</h3>
          <p className="text-xs text-blue-100 font-medium mt-0.5 max-w-sm leading-relaxed">
            Generate certified reports for APAAR compliance, faculty roster, and attendance registers.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('reports')}
          className="min-h-[40px] px-4 bg-white text-blue-700 hover:bg-blue-50 active:scale-95 font-semibold text-xs rounded-xl shadow-sm transition inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Open Dossier</span>
          <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </button>
      </div>

      {/* Today's Batch Schedule — heading left edge aligned identically to Quick Actions */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs">
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center border border-blue-100 shrink-0">
              <Clock className="w-4 h-4" aria-hidden="true" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">Today&apos;s Batches</h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('timetable')}
            className={linkBtnCls}
          >
            <span>View All</span>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-2.5">
          {batches.map((batch) => (
            <div
              key={batch.id}
              className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between gap-3"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-slate-900">{batch.name}</span>
                  <span className="text-xs font-semibold bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md border border-blue-200 whitespace-nowrap shrink-0">
                    {batch.class}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1 font-medium inline-flex items-center gap-1 flex-wrap">
                  <User className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{batch.teacher_name} • {batch.room_number || 'Room 101'}</span>
                </p>
              </div>
              <div className="shrink-0">
                <span className="text-xs font-bold text-slate-900 bg-white px-2.5 py-1.5 rounded-xl border border-slate-200 tabular-nums whitespace-nowrap">
                  {batch.start_time}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Pending Fees Alert Section — tight spacing, visible 'View dues' & 'WhatsApp' actions */}
      {dueCount > 0 && (
        <div className="bg-rose-50 border border-rose-200 rounded-3xl p-4 shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 text-rose-700 font-bold text-sm min-w-0">
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">Pending Fee Follow-ups ({dueCount})</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('fees')}
              className="min-h-[36px] px-3 rounded-xl bg-white border border-rose-200 hover:bg-rose-100 text-rose-700 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
            >
              <span>View dues</span>
              <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-2">
            {dueStudents
              .slice(0, 3)
              .map((s) => (
                <div
                  key={s.id}
                  className="bg-white p-3 rounded-2xl border border-rose-200 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-900 truncate">{s.name}</p>
                    <p className="text-xs text-slate-600 mt-0.5 tabular-nums">
                      Balance: <span className="font-bold text-rose-700">₹{(s.pending_balance || 0).toLocaleString('en-IN')}</span> • Due on {s.payment_due_date}th
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleWhatsAppAlert(s)}
                    aria-label={`Send WhatsApp fee reminder to ${s.name}'s parent`}
                    className="min-h-[38px] px-3 bg-emerald-700 hover:bg-emerald-800 active:scale-95 text-white rounded-xl inline-flex items-center gap-1.5 text-xs font-semibold shadow-sm shrink-0 whitespace-nowrap transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-1"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>WhatsApp</span>
                  </button>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Recent Fee Payments & Receipts */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-xs">
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-100 shrink-0">
              <Receipt className="w-4 h-4" aria-hidden="true" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">Recent Receipts</h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('fees')}
            className={linkBtnCls}
          >
            <span>All Receipts</span>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-2.5">
          {payments.slice(0, 3).map((payment) => (
            <div
              key={payment.id}
              className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between gap-3"
            >
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-slate-900 truncate">{payment.student_name}</p>
                <p className="text-xs text-slate-600 mt-0.5 font-medium tabular-nums truncate">
                  {payment.receipt_no} • {formatPaymentMethod(payment.payment_method)} • {payment.payment_date}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs font-bold text-emerald-700 tabular-nums whitespace-nowrap">
                  +₹{payment.amount.toLocaleString('en-IN')}
                </span>
                <button
                  type="button"
                  onClick={() => handleDownloadReceipt(payment)}
                  aria-label={`Download PDF receipt ${payment.receipt_no} for ${payment.student_name}`}
                  title="Download PDF Receipt"
                  className={iconBtnCls}
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
