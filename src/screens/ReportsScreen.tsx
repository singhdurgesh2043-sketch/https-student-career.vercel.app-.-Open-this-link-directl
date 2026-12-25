import React, { useState } from 'react';
import {
  FileText,
  Download,
  MessageCircle,
  Plus,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  TrendingUp,
  X,
  Building2,
  ShieldCheck,
  Check,
} from 'lucide-react';
import { Student, ProgressReport, CentreProfile, SubjectMarks, Teacher, Batch, AttendanceRecord, FeePayment } from '../types';
import { generateProgressReportPDF, generateDistrictInspectionPDF } from '../lib/pdfGenerator';
import { openWhatsAppChat } from '../lib/whatsapp';

interface ReportsScreenProps {
  students: Student[];
  reports: ProgressReport[];
  centre: CentreProfile;
  teachers?: Teacher[];
  batches?: Batch[];
  attendance?: AttendanceRecord[];
  payments?: FeePayment[];
  onAddReport: (report: ProgressReport) => void;
}

export const ReportsScreen: React.FC<ReportsScreenProps> = ({
  students,
  reports,
  centre,
  teachers = [],
  batches = [],
  attendance = [],
  payments = [],
  onAddReport,
}) => {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || '');
  const [reportTitle, setReportTitle] = useState('Weekly Academic Progress Report');
  const [attendancePct, setAttendancePct] = useState(95);
  const [homeworkStatus, setHomeworkStatus] = useState<'Consistent' | 'Occasional' | 'Needs Improvement'>('Consistent');
  const [testPerformance, setTestPerformance] = useState<'Excellent' | 'Good' | 'Average' | 'Needs Improvement'>('Excellent');
  const [teacherComments, setTeacherComments] = useState('Regular in class and solves tricky problems confidently.');
  const [improvementAreas, setImprovementAreas] = useState('Speed in long-answer calculations.');
  const [nextWeekGoals, setNextWeekGoals] = useState('Complete chapter mock tests.');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Subject marks
  const [marksList, setMarksList] = useState<SubjectMarks[]>([
    { subject: 'Mathematics', marks: 45, maxMarks: 50 },
    { subject: 'Science', marks: 42, maxMarks: 50 },
    { subject: 'English', marks: 40, maxMarks: 50 },
  ]);

  const handleUpdateMarks = (index: number, marks: number) => {
    const copy = [...marksList];
    copy[index].marks = marks;
    setMarksList(copy);
  };

  const handleCreateReport = (e: React.FormEvent) => {
    e.preventDefault();
    const student = students.find((s) => s.id === selectedStudentId);
    if (!student) return;

    const newReport: ProgressReport = {
      id: 'rep-' + Math.random().toString(36).substring(2, 9),
      centre_id: centre.id,
      student_id: student.id,
      student_name: student.name,
      report_title: reportTitle,
      report_date: new Date().toISOString().split('T')[0],
      attendance_percentage: Number(attendancePct),
      subject_marks: marksList,
      homework_status: homeworkStatus,
      test_performance: testPerformance,
      teacher_comments: teacherComments,
      improvement_areas: improvementAreas,
      next_week_goals: nextWeekGoals,
    };

    onAddReport(newReport);
    setIsCreateOpen(false);

    // Auto-generate PDF
    generateProgressReportPDF(newReport, student, centre);
  };

  const handleDownloadPDF = (rep: ProgressReport) => {
    const student = students.find((s) => s.id === rep.student_id) || {
      id: rep.student_id,
      centre_id: centre.id,
      admission_no: 'N/A',
      name: rep.student_name,
      father_name: 'Parent',
      parent_contact: '9876543210',
      parent_whatsapp: '9876543210',
      admission_date: '2026-01-01',
      class: 'Class 10',
      subjects: ['All'],
      monthly_fees: 2500,
      discount: 0,
      payment_due_date: 5,
      payment_status: 'paid',
      is_active: true,
    };
    generateProgressReportPDF(rep, student, centre);
  };

  const handleWhatsAppShare = (rep: ProgressReport) => {
    const student = students.find((s) => s.id === rep.student_id);
    openWhatsAppChat({
      parentPhone: student?.parent_whatsapp || '9876543210',
      studentName: rep.student_name,
      centreName: centre.name,
      type: 'progress_report',
      details: {
        attendance: `${rep.attendance_percentage}%`,
        performance: rep.test_performance,
        comments: rep.teacher_comments,
      },
    });
  };

  const handleDownloadDistrictDossier = () => {
    generateDistrictInspectionPDF(centre, students, teachers, batches, attendance, payments);
    setToastMsg('District Inspection Dossier PDF generated successfully!');
    setTimeout(() => setToastMsg(null), 3500);
  };

  return (
    <div className="space-y-4 pb-6 select-none">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-wider uppercase text-blue-600 bg-blue-50 border border-blue-200/60 px-2.5 py-0.5 rounded-full mb-1">
            <Award className="w-3 h-3" />
            <span>Academic Evaluations & Dossiers</span>
          </div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">
            Institutional Reports
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            District inspection dossier, student progress report cards, and parent audit summaries
          </p>
        </div>

        <button
          onClick={() => setIsCreateOpen(true)}
          className="py-2.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-95 text-white font-bold text-xs rounded-2xl shadow-lg shadow-blue-500/25 border border-white/20 flex items-center gap-1.5 transition shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>New Report</span>
        </button>
      </div>

      {toastMsg && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center gap-2 animate-fade-in shadow-xs">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* District Level Institutional Inspection Dossier Card */}
      <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 rounded-3xl p-5 text-white shadow-xl shadow-blue-950/20 border border-white/10 relative overflow-hidden space-y-3.5">
        <div className="flex items-start justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 bg-amber-500/20 text-amber-300 border border-amber-400/30 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>District Level Official Review</span>
            </div>
            <h3 className="text-base font-black text-white tracking-tight">
              Institutional Inspection Dossier & Audit
            </h3>
            <p className="text-xs text-slate-300 mt-1 max-w-sm leading-relaxed">
              Certified PDF summary compiling Faculty Roster, APAAR compliance, Class-wise demographics, and Attendance Register records for DEO / BEO district reviews.
            </p>
          </div>
          <div className="w-11 h-11 bg-white/10 rounded-2xl flex items-center justify-center border border-white/20 shrink-0">
            <Building2 className="w-5 h-5 text-amber-300" />
          </div>
        </div>

        <div className="pt-2 border-t border-white/10 flex items-center justify-between">
          <div className="text-[11px] text-slate-300">
            <span>Session: <strong className="text-white font-mono">2026-27</strong></span> • <span>Reg: <strong className="text-blue-300 font-mono">SC-2026</strong></span>
          </div>

          <button
            onClick={handleDownloadDistrictDossier}
            className="py-2.5 px-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 active:scale-95 text-slate-950 font-black text-xs rounded-2xl shadow-lg shadow-amber-600/30 flex items-center gap-2 transition cursor-pointer"
          >
            <Download className="w-4 h-4 stroke-[2.5]" />
            <span>Generate District Dossier PDF</span>
          </button>
        </div>
      </div>

      {/* Reports List */}
      <div className="space-y-3.5">
        {reports.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 text-center border border-slate-200/80 shadow-xs space-y-2">
            <FileText className="w-10 h-10 text-slate-300 mx-auto mb-1" />
            <p className="text-xs font-bold text-slate-800">No progress reports created yet</p>
            <p className="text-[11px] text-slate-500 max-w-xs mx-auto">Click "New Report" above to generate a professional PDF evaluation card for parents.</p>
          </div>
        ) : (
          reports.map((rep) => (
            <div
              key={rep.id}
              className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs hover:border-slate-300 transition-all space-y-3.5"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200/60 px-2.5 py-0.5 rounded-full uppercase tracking-wider font-mono">
                    {rep.report_date}
                  </span>
                  <h3 className="text-base font-black text-slate-900 mt-1.5 leading-tight">
                    {rep.student_name}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">{rep.report_title}</p>
                </div>

                <div className="text-right">
                  <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                    rep.test_performance === 'Excellent'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : rep.test_performance === 'Good'
                      ? 'bg-blue-50 text-blue-700 border-blue-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      rep.test_performance === 'Excellent' ? 'bg-emerald-500' : 'bg-blue-500'
                    }`} />
                    {rep.test_performance}
                  </span>
                </div>
              </div>

              {/* Performance Strip */}
              <div className="grid grid-cols-3 gap-2 bg-slate-50/80 p-3 rounded-2xl border border-slate-200/60 text-center">
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Attendance</p>
                  <p className="text-sm font-black text-slate-900 mt-0.5">{rep.attendance_percentage}%</p>
                </div>
                <div className="border-x border-slate-200/80">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Homework</p>
                  <p className="text-sm font-black text-slate-900 mt-0.5 truncate">{rep.homework_status}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Status</p>
                  <p className="text-sm font-black text-blue-700 mt-0.5">Verified</p>
                </div>
              </div>

              {/* Marks Mini Table */}
              <div className="space-y-1.5 text-xs">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Subject Marks:
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {rep.subject_marks.map((sm) => (
                    <div key={sm.subject} className="bg-slate-50/80 border border-slate-200/60 p-2.5 rounded-xl text-center">
                      <p className="text-[10px] text-slate-500 font-medium truncate">{sm.subject}</p>
                      <p className="font-black text-slate-900 mt-0.5 font-mono text-xs">
                        {sm.marks}/{sm.maxMarks}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Teacher comment */}
              <div className="text-xs bg-blue-50/60 p-3 rounded-2xl border border-blue-200/60 space-y-0.5">
                <p className="font-bold text-blue-950 text-[11px]">Faculty Feedback:</p>
                <p className="text-slate-600 text-[11px] leading-relaxed font-medium">"{rep.teacher_comments}"</p>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-1 border-t border-slate-100">
                <button
                  onClick={() => handleDownloadPDF(rep)}
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition shadow-sm shadow-blue-500/20"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </button>

                <button
                  onClick={() => handleWhatsAppShare(rep)}
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition shadow-sm shadow-emerald-600/20"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp Report</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create Report Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full max-h-[88vh] overflow-y-auto p-5 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-black text-slate-900 tracking-tight">Generate Progress Report</h3>
                <p className="text-[11px] text-slate-500 font-medium">Create printable PDF card and instant WhatsApp summary</p>
              </div>
              <button
                onClick={() => setIsCreateOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-200 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateReport} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Select Student</label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50/80 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 shadow-2xs"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.class})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Attendance %</label>
                  <input
                    type="number"
                    value={attendancePct}
                    onChange={(e) => setAttendancePct(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 shadow-2xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Homework Status</label>
                  <select
                    value={homeworkStatus}
                    onChange={(e) =>
                      setHomeworkStatus(e.target.value as 'Consistent' | 'Occasional' | 'Needs Improvement')
                    }
                    className="w-full px-3 py-2 bg-slate-50/80 border border-slate-200 rounded-xl text-slate-900 font-semibold focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 shadow-2xs"
                  >
                    <option value="Consistent">Consistent</option>
                    <option value="Occasional">Occasional</option>
                    <option value="Needs Improvement">Needs Improvement</option>
                  </select>
                </div>
              </div>

              {/* Subject Marks Inputs */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  Subject Marks (Out of 50)
                </label>
                <div className="space-y-2">
                  {marksList.map((sm, idx) => (
                    <div key={sm.subject} className="flex items-center justify-between gap-2 bg-slate-50/80 p-2 rounded-xl border border-slate-200/60">
                      <span className="font-semibold text-slate-800 w-28 text-xs">{sm.subject}:</span>
                      <input
                        type="number"
                        min="0"
                        max="50"
                        value={sm.marks}
                        onChange={(e) => handleUpdateMarks(idx, Number(e.target.value))}
                        className="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg font-bold text-slate-900 text-right focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Teacher Comments</label>
                <textarea
                  rows={2}
                  value={teacherComments}
                  onChange={(e) => setTeacherComments(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 font-medium focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 shadow-2xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Next Week Goals</label>
                <input
                  type="text"
                  value={nextWeekGoals}
                  onChange={(e) => setNextWeekGoals(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 font-medium focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 shadow-2xs"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-[0.98] text-white font-bold rounded-2xl shadow-lg shadow-blue-500/25 text-xs flex items-center justify-center gap-1.5 transition"
                >
                  <Download className="w-4 h-4 stroke-[2.5]" />
                  <span>Generate & Save PDF Report</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
