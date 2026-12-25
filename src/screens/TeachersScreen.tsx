import React, { useState } from 'react';
import {
  Users,
  Search,
  Plus,
  Phone,
  MessageCircle,
  Mail,
  Edit2,
  Trash2,
  GraduationCap,
  Briefcase,
  X,
  Check,
  AlertCircle,
  CheckCircle2,
  BookOpen,
  DollarSign,
  Clock,
  ShieldCheck,
  Award,
} from 'lucide-react';
import { Teacher, Batch, CentreProfile } from '../types';
import { openWhatsAppChat } from '../lib/whatsapp';

interface TeachersScreenProps {
  teachers: Teacher[];
  batches: Batch[];
  centre: CentreProfile;
  userRole?: 'centre_owner' | 'teacher';
  onAddTeacher: (teacher: Teacher) => void;
  onUpdateTeacher: (teacher: Teacher) => void;
  onDeleteTeacher: (id: string) => void;
}

export const TeachersScreen: React.FC<TeachersScreenProps> = ({
  teachers,
  batches,
  centre,
  userRole = 'centre_owner',
  onAddTeacher,
  onUpdateTeacher,
  onDeleteTeacher,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [teacherToDelete, setTeacherToDelete] = useState<Teacher | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [designation, setDesignation] = useState('Senior Faculty');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [qualification, setQualification] = useState('');
  const [subjectsStr, setSubjectsStr] = useState('Mathematics');
  const [salaryMonthly, setSalaryMonthly] = useState<number>(35000);
  const [status, setStatus] = useState<'active' | 'inactive'>('active');
  const [formError, setFormError] = useState('');

  const showToast = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const openAddModal = () => {
    setEditingTeacher(null);
    setName('');
    setDesignation('Senior Faculty');
    setPhone('');
    setEmail('');
    setQualification('M.Sc. / B.Ed.');
    setSubjectsStr('Mathematics');
    setSalaryMonthly(35000);
    setStatus('active');
    setFormError('');
    setIsAddModalOpen(true);
  };

  const openEditModal = (t: Teacher) => {
    setEditingTeacher(t);
    setName(t.name);
    setDesignation(t.designation || 'Faculty');
    setPhone(t.phone);
    setEmail(t.email || '');
    setQualification(t.qualification || '');
    setSubjectsStr(t.subjects.join(', '));
    setSalaryMonthly(t.salary_monthly || 0);
    setStatus(t.status || 'active');
    setFormError('');
    setIsAddModalOpen(true);
  };

  const handleSaveTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!name.trim()) {
      setFormError('Please enter full teacher name');
      return;
    }
    if (!phone.trim() || phone.trim().length < 10) {
      setFormError('Please enter a valid 10-digit mobile number');
      return;
    }

    const subjects = subjectsStr.split(',').map((s) => s.trim()).filter(Boolean);

    if (editingTeacher) {
      const updated: Teacher = {
        ...editingTeacher,
        name: name.trim(),
        designation: designation.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        qualification: qualification.trim(),
        subjects,
        salary_monthly: Number(salaryMonthly),
        status,
      };
      onUpdateTeacher(updated);
      showToast('success', `Faculty "${updated.name}" updated successfully!`);
    } else {
      const newTeacher: Teacher = {
        id: 'tch-' + Math.random().toString(36).substring(2, 9),
        centre_id: centre.id,
        name: name.trim(),
        designation: designation.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        qualification: qualification.trim(),
        subjects,
        salary_monthly: Number(salaryMonthly),
        status,
        is_demo: false,
      };
      onAddTeacher(newTeacher);
      showToast('success', `Faculty member "${newTeacher.name}" enrolled!`);
    }
    setIsAddModalOpen(false);
  };

  const confirmDelete = () => {
    if (teacherToDelete) {
      onDeleteTeacher(teacherToDelete.id);
      showToast('success', `Teacher "${teacherToDelete.name}" removed from faculty records.`);
      setTeacherToDelete(null);
    }
  };

  const handleWhatsApp = (t: Teacher) => {
    openWhatsAppChat({
      parentPhone: t.phone,
      studentName: t.name,
      centreName: centre.name,
      type: 'custom',
      customText: `Dear ${t.name},\n\nOfficial notice from *${centre.name}*:\nPlease review today's lecture schedule and attendance records on your portal.\n\nWarm regards,\n*${centre.name}*`,
    });
  };

  // Filter list
  const filteredTeachers = teachers.filter((t) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      t.name.toLowerCase().includes(q) ||
      t.phone.includes(q) ||
      (t.qualification && t.qualification.toLowerCase().includes(q)) ||
      (t.designation && t.designation.toLowerCase().includes(q));

    const matchesSubject =
      selectedSubject === 'All' ||
      t.subjects.some((s) => s.toLowerCase().includes(selectedSubject.toLowerCase()));

    return matchesSearch && matchesSubject;
  });

  const allSubjects = ['All', 'Mathematics', 'Physics', 'Chemistry', 'Biology', 'English'];
  const activeCount = teachers.filter((t) => (t.status || 'active') === 'active').length;
  const totalPayroll = teachers.reduce((acc, t) => acc + (t.salary_monthly || 0), 0);

  return (
    <div className="space-y-4 pb-6 select-none">
      {/* Toast Notification */}
      {notification && (
        <div
          className={`p-3 rounded-2xl text-xs font-semibold flex items-center gap-2 shadow-md transition-all ${
            notification.type === 'success'
              ? 'bg-emerald-600 text-white'
              : 'bg-rose-600 text-white'
          }`}
        >
          {notification.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 rounded-3xl p-5 text-white shadow-xl border border-white/10">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
        <div className="relative flex items-center justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-wider uppercase text-indigo-300 bg-indigo-500/15 border border-indigo-400/20 px-2.5 py-0.5 rounded-full mb-1">
              <Briefcase className="w-3 h-3" />
              <span>Faculty & Staff Roster</span>
            </div>
            <h2 className="text-xl font-black tracking-tight text-white">Staff Management</h2>
            <p className="text-xs text-slate-300/80 mt-0.5">
              Teacher profiles, qualifications, subject allocation & payroll
            </p>
          </div>

          <button
            onClick={openAddModal}
            className="py-2.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-95 text-white font-bold text-xs rounded-2xl shadow-lg shadow-indigo-500/25 border border-white/20 flex items-center gap-1.5 transition shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Add Faculty</span>
          </button>
        </div>

        {/* Mini stats counters */}
        <div className="grid grid-cols-3 gap-2 mt-4 pt-3.5 border-t border-white/10 text-center">
          <div className="p-2 rounded-2xl bg-white/5 border border-white/5">
            <p className="text-[10px] font-semibold text-slate-400">Total Staff</p>
            <p className="text-lg font-black text-white tracking-tight">{teachers.length}</p>
          </div>
          <div className="p-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
            <p className="text-[10px] font-semibold text-emerald-300">Active Teachers</p>
            <p className="text-lg font-black text-emerald-400 tracking-tight">{activeCount}</p>
          </div>
          <div className="p-2 rounded-2xl bg-blue-500/10 border border-blue-500/20">
            <p className="text-[10px] font-semibold text-blue-300">Monthly Payroll</p>
            <p className="text-lg font-black text-blue-300 tracking-tight font-mono">
              {userRole === 'teacher' ? 'Admin Only' : `₹${(totalPayroll / 1000).toFixed(0)}k`}
            </p>
          </div>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by teacher name, subject, qualification..."
          className="w-full pl-10 pr-9 py-2.5 bg-white border border-slate-200/80 rounded-2xl text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 shadow-2xs transition"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Subject Filter Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
        {allSubjects.map((subj) => (
          <button
            key={subj}
            onClick={() => setSelectedSubject(subj)}
            className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              selectedSubject === subj
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/30'
                : 'bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-50'
            }`}
          >
            {subj}
          </button>
        ))}
      </div>

      {/* Staff Roster Cards */}
      <div className="space-y-3">
        {filteredTeachers.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 text-center border border-slate-200/80 shadow-xs space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <Users className="w-7 h-7" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">No faculty members found</h3>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              Click "Add Faculty" above to onboard teachers and assign academic subjects.
            </p>
            <button
              onClick={openAddModal}
              className="mt-2 py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5 shadow-sm shadow-blue-500/20 active:scale-95 transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Onboard Faculty
            </button>
          </div>
        ) : (
          filteredTeachers.map((t) => {
            const assignedBatches = batches.filter((b) => b.teacher_id === t.id);
            const isActive = (t.status || 'active') === 'active';

            return (
              <div
                key={t.id}
                className="group bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs hover:border-indigo-400/60 hover:shadow-md transition-all duration-200 space-y-3"
              >
                {/* Header row */}
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-700 via-blue-600 to-indigo-500 text-white flex items-center justify-center font-black text-base shadow-sm ring-2 ring-white shrink-0">
                      {t.name.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-black text-slate-900 group-hover:text-blue-600 transition leading-tight">
                          {t.name}
                        </h3>
                        <span className="text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/60 px-2 py-0.5 rounded-full whitespace-nowrap">
                          {t.designation || 'Faculty'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 font-medium mt-0.5 flex items-center gap-1">
                        <GraduationCap className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate max-w-[210px]">{t.qualification || 'Higher Education Faculty'}</span>
                      </p>
                    </div>
                  </div>

                  {/* Active Status Badge */}
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shrink-0 border ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isActive ? 'bg-emerald-500' : 'bg-slate-400'
                      }`}
                    />
                    {isActive ? 'Active' : 'On Leave'}
                  </span>
                </div>

                {/* Subjects & Batches */}
                <div className="space-y-1.5 bg-slate-50/80 p-2.5 rounded-xl border border-slate-200/60 text-xs">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500 font-semibold">Subjects:</span>
                    <span className="font-bold text-slate-900">{t.subjects.join(', ')}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500 font-semibold">Allocated Batches:</span>
                    <span className="font-bold text-blue-700">
                      {assignedBatches.length > 0
                        ? `${assignedBatches.length} Classes (${assignedBatches.map((b) => b.name).join(', ')})`
                        : 'No active batches'}
                    </span>
                  </div>
                </div>

                {/* Footer / Actions */}
                <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                      Compensation
                    </span>
                    <span className="font-extrabold text-slate-900 font-mono text-xs">
                      {userRole === 'teacher' ? 'Protected' : `₹${(t.salary_monthly || 0).toLocaleString('en-IN')}/mo`}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleWhatsApp(t)}
                      title="Send WhatsApp Message"
                      className="p-2 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white active:scale-90 transition-all cursor-pointer"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                    </button>

                    <a
                      href={`tel:${t.phone}`}
                      title="Call Faculty"
                      className="p-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 active:scale-90 transition-all cursor-pointer"
                    >
                      <Phone className="w-3.5 h-3.5" />
                    </a>

                    {userRole === 'centre_owner' && (
                      <>
                        <button
                          onClick={() => openEditModal(t)}
                          title="Edit Profile"
                          className="p-2 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white active:scale-90 transition-all cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => setTeacherToDelete(t)}
                          title="Delete Record"
                          className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white active:scale-90 transition-all cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add / Edit Faculty Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full max-h-[92vh] overflow-y-auto p-5 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-black text-slate-900 tracking-tight">
                  {editingTeacher ? 'Update Faculty Details' : 'Onboard Faculty Member'}
                </h3>
                <p className="text-[11px] text-slate-500 font-medium">
                  {editingTeacher ? 'Edit academic qualifications and remuneration' : 'Register new teacher into the institutional roster'}
                </p>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-200 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSaveTeacher} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Faculty Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Dr. Sunita Verma"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 text-xs font-medium text-slate-900 shadow-2xs"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Designation
                  </label>
                  <input
                    type="text"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    placeholder="e.g. Senior Faculty - Physics"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 text-xs font-medium text-slate-900 shadow-2xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Mobile Number <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 text-xs font-mono font-medium text-slate-900 shadow-2xs"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="faculty@apex.edu"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 text-xs font-medium text-slate-900 shadow-2xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Academic Qualifications & Certifications
                </label>
                <input
                  type="text"
                  value={qualification}
                  onChange={(e) => setQualification(e.target.value)}
                  placeholder="e.g. Ph.D. Physics, B.Ed. (10+ Yrs Exp)"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 text-xs font-medium text-slate-900 shadow-2xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Assigned Subjects (Comma-separated)
                </label>
                <input
                  type="text"
                  value={subjectsStr}
                  onChange={(e) => setSubjectsStr(e.target.value)}
                  placeholder="Physics, Applied Mathematics"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 text-xs font-medium text-slate-900 shadow-2xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Monthly Salary (₹)
                  </label>
                  <input
                    type="number"
                    value={salaryMonthly}
                    onChange={(e) => setSalaryMonthly(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-black text-sm text-slate-900 focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 shadow-2xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as 'active' | 'inactive')}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl font-medium text-slate-900 shadow-2xs focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  >
                    <option value="active">Active Faculty</option>
                    <option value="inactive">On Leave / Inactive</option>
                  </select>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-[0.98] text-white font-bold rounded-2xl shadow-lg shadow-blue-500/25 text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>{editingTeacher ? 'Save Changes' : 'Confirm Faculty Registration'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {teacherToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 shadow-2xl border border-slate-100 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto shadow-xs">
              <Trash2 className="w-6 h-6" />
            </div>

            <h3 className="text-base font-black text-slate-900 tracking-tight">Delete Faculty Record?</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to remove <strong>{teacherToDelete.name}</strong> from the faculty list?
            </p>

            <div className="flex gap-2 pt-2 text-xs font-bold">
              <button
                type="button"
                onClick={() => setTeacherToDelete(null)}
                className="flex-1 py-2.5 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-xl transition active:scale-95 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-md shadow-rose-600/25 transition active:scale-95 cursor-pointer"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
