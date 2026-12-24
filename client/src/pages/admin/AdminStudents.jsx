import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import {
  Users,
  Search,
  Filter,
  Eye,
  Trash2,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  X,
  GraduationCap,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';

const AdminStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  // Filters
  const [search, setSearch] = useState('');
  const [branch, setBranch] = useState('ALL');
  const [placementStatus, setPlacementStatus] = useState('ALL');
  const [minCGPA, setMinCGPA] = useState('');

  // Profile View Modal
  const [selectedStudent, setSelectedStudent] = useState(null);

  useEffect(() => {
    fetchStudents(1);
  }, [branch, placementStatus, minCGPA]);

  const fetchStudents = async (page = 1) => {
    try {
      setLoading(true);
      const res = await api.get('/students', {
        params: {
          page,
          limit: 10,
          search: search || undefined,
          branch: branch !== 'ALL' ? branch : undefined,
          placementStatus: placementStatus !== 'ALL' ? placementStatus : undefined,
          minCGPA: minCGPA || undefined,
        },
      });

      if (res.data.success) {
        setStudents(res.data.data);
        setPagination(res.data.pagination);
      }
    } catch (err) {
      toast.error('Failed to load students.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchStudents(1);
  };

  const handleDeleteStudent = async (id, name) => {
    if (!window.confirm(`Are you sure you want to remove student "${name}"? This deletes their account and applications.`)) {
      return;
    }
    try {
      const res = await api.delete(`/students/${id}`);
      if (res.data.success) {
        toast.success('Student removed successfully.');
        fetchStudents(pagination.page);
        if (selectedStudent?._id === id) setSelectedStudent(null);
      }
    } catch (err) {
      toast.error('Error deleting student record.');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Student Directory</h1>
        <p className="text-xs text-slate-500 mt-1">
          Manage enrolled students, inspect academic eligibility metrics, and monitor placement statuses.
        </p>
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex flex-col lg:flex-row gap-4 items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, roll ID or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </form>

        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          {/* Branch filter */}
          <select
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700"
          >
            <option value="ALL">All Branches</option>
            <option value="CSE">CSE</option>
            <option value="ISE">ISE</option>
            <option value="ECE">ECE</option>
            <option value="ME">ME</option>
            <option value="CIVIL">CIVIL</option>
          </select>

          {/* Status filter */}
          <select
            value={placementStatus}
            onChange={(e) => setPlacementStatus(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700"
          >
            <option value="ALL">All Statuses</option>
            <option value="Not Placed">Not Placed</option>
            <option value="Placed">Placed</option>
            <option value="Not Eligible">Not Eligible</option>
          </select>

          {/* Min CGPA filter */}
          <input
            type="number"
            step="0.1"
            placeholder="Min CGPA"
            value={minCGPA}
            onChange={(e) => setMinCGPA(e.target.value)}
            className="w-24 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700"
          />

          <button
            type="button"
            onClick={() => {
              setSearch('');
              setBranch('ALL');
              setPlacementStatus('ALL');
              setMinCGPA('');
              setTimeout(() => fetchStudents(1), 0);
            }}
            className="px-3 py-2 text-xs font-bold text-slate-500 hover:text-slate-800"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Students Table */}
      {loading ? (
        <LoadingSpinner message="Querying students collection..." />
      ) : students.length === 0 ? (
        <EmptyState icon={Users} title="No students found" description="Try clearing your filters." />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Student</th>
                  <th className="py-3.5 px-4">Roll ID</th>
                  <th className="py-3.5 px-4">Branch</th>
                  <th className="py-3.5 px-4">CGPA</th>
                  <th className="py-3.5 px-4">10th / 12th</th>
                  <th className="py-3.5 px-4">Backlogs</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((s) => (
                  <tr key={s._id} className="hover:bg-slate-50/60 transition">
                    <td className="py-3.5 px-4 font-semibold text-slate-900">
                      <div>
                        <p className="font-bold text-slate-900">{s.name}</p>
                        <p className="text-[11px] text-slate-400 font-normal">{s.email}</p>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-700">{s.studentId}</td>
                    <td className="py-3.5 px-4">
                      <span className="font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                        {s.branch}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-extrabold text-brand-700">
                      {s.cgpa?.toFixed(2) || '0.00'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {s.tenthPercentage}% / {s.twelfthPercentage || s.diplomaPercentage}%
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`font-bold px-2 py-0.5 rounded text-[10px] ${
                          s.backlogs > 0 ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {s.backlogs}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          s.placementStatus === 'Placed'
                            ? 'bg-purple-100 text-purple-700'
                            : s.placementStatus === 'Not Eligible'
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {s.placementStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedStudent(s)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50"
                          title="View Profile Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteStudent(s._id, s.name)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                          title="Delete Student"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>
              Showing {students.length} of {pagination.total} students
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={pagination.page <= 1}
                onClick={() => fetchStudents(pagination.page - 1)}
                className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-bold text-slate-800">
                Page {pagination.page} of {pagination.pages || 1}
              </span>
              <button
                disabled={pagination.page >= pagination.pages}
                onClick={() => fetchStudents(pagination.page + 1)}
                className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full Student Profile Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto space-y-6">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold text-brand-600 uppercase bg-brand-50 px-2.5 py-0.5 rounded">
                  Student Dossier
                </span>
                <h3 className="text-xl font-extrabold text-slate-900 mt-1">
                  {selectedStudent.name}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedStudent.studentId} • {selectedStudent.email} • {selectedStudent.phone || 'No phone'}
                </p>
              </div>
              <button
                onClick={() => setSelectedStudent(null)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Academic Matrix */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
              <div>
                <span className="text-slate-400 block">Branch</span>
                <span className="font-bold text-slate-900">{selectedStudent.branch}</span>
              </div>
              <div>
                <span className="text-slate-400 block">CGPA</span>
                <span className="font-extrabold text-brand-700">{selectedStudent.cgpa}</span>
              </div>
              <div>
                <span className="text-slate-400 block">10th / 12th %</span>
                <span className="font-bold text-slate-900">
                  {selectedStudent.tenthPercentage}% / {selectedStudent.twelfthPercentage}%
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Backlogs</span>
                <span className="font-bold text-rose-600">{selectedStudent.backlogs}</span>
              </div>
            </div>

            {/* Skills */}
            <div>
              <h4 className="text-xs font-bold text-slate-700 uppercase mb-2">Technical Skills</h4>
              <div className="flex flex-wrap gap-1.5">
                {(selectedStudent.skills || []).map((sk) => (
                  <span key={sk} className="text-xs bg-slate-100 text-slate-800 px-2.5 py-1 rounded-lg font-medium">
                    {sk}
                  </span>
                ))}
              </div>
            </div>

            {/* Resume Link */}
            <div>
              <h4 className="text-xs font-bold text-slate-700 uppercase mb-2">Resume Document</h4>
              {selectedStudent.resumeUrl ? (
                <a
                  href={selectedStudent.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-brand-50 text-brand-700 hover:bg-brand-100 rounded-xl text-xs font-bold transition"
                >
                  <ExternalLink className="w-4 h-4" /> View PDF Resume (Supabase Signed URL)
                </a>
              ) : (
                <p className="text-xs text-slate-400 italic">No resume uploaded by candidate yet.</p>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedStudent(null)}
                className="px-5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminStudents;
