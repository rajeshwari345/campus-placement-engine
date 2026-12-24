import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import {
  Briefcase,
  Plus,
  Search,
  Calendar,
  IndianRupee,
  MapPin,
  Trash2,
  Users,
  CheckCircle2,
  X,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';

const AdminJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');

  // "View Eligible Students" Modal state
  const [eligibleModalData, setEligibleModalData] = useState(null);
  const [loadingEligible, setLoadingEligible] = useState(false);

  useEffect(() => {
    fetchJobs();
  }, [statusFilter]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await api.get('/jobs', {
        params: {
          status: statusFilter !== 'ALL' ? statusFilter : undefined,
        },
      });
      if (res.data.success) {
        setJobs(res.data.data);
      }
    } catch (err) {
      toast.error('Failed to load placement drives');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteJob = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete drive "${title}"?`)) return;
    try {
      await api.delete(`/jobs/${id}`);
      toast.success('Drive deleted successfully');
      fetchJobs();
    } catch (err) {
      toast.error('Error deleting drive');
    }
  };

  // Inspect all eligible students for a drive via automatic filtering engine
  const handleViewEligibleStudents = async (job) => {
    try {
      setLoadingEligible(true);
      const res = await api.get(`/jobs/${job._id}/eligible-students`);
      if (res.data.success) {
        setEligibleModalData(res.data.data);
      }
    } catch (err) {
      toast.error('Failed to evaluate eligible students');
    } finally {
      setLoadingEligible(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Placement Drives</h1>
          <p className="text-xs text-slate-500 mt-1">
            Configure recruitment drives, define eligibility parameters, and audit qualified candidate pools.
          </p>
        </div>

        <Link
          to="/admin/jobs/create"
          className="px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-xs shadow-md shadow-brand-500/20 transition flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Create Placement Drive
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        {['ALL', 'Open', 'Closed', 'Draft'].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
              statusFilter === st
                ? 'bg-brand-600 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {st === 'ALL' ? 'All Drives' : st}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <LoadingSpinner message="Querying placement drives..." />
      ) : jobs.length === 0 ? (
        <EmptyState icon={Briefcase} title="No placement drives found" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {jobs.map((job) => (
            <div
              key={job._id}
              className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-brand-700 bg-brand-50 px-2 py-0.5 rounded">
                      {job.companyId?.companyName || 'Enterprise'}
                    </span>
                    <h3 className="font-bold text-slate-900 text-base mt-1 line-clamp-1">
                      {job.jobTitle}
                    </h3>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      job.status === 'Open'
                        ? 'bg-emerald-100 text-emerald-700'
                        : job.status === 'Closed'
                        ? 'bg-slate-100 text-slate-600'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {job.status}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-slate-600 py-3 border-y border-slate-100 mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">CTC Package:</span>
                    <span className="font-extrabold text-emerald-700">{job.package}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Min CGPA:</span>
                    <span className="font-bold text-slate-900">{job.eligibility?.minCGPA} CGPA</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Backlogs Allowed:</span>
                    <span className="font-bold text-slate-900">{job.eligibility?.maxBacklogs}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Eligible Branches:</span>
                    <span className="font-semibold text-slate-700">
                      {job.eligibility?.branches?.join(', ')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Deadline:</span>
                    <span className="font-medium text-slate-700">
                      {new Date(job.applicationDeadline).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  onClick={() => handleViewEligibleStudents(job)}
                  disabled={loadingEligible}
                  className="w-full py-2.5 px-4 bg-emerald-50 hover:bg-emerald-100 disabled:opacity-60 text-emerald-800 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>{loadingEligible ? 'Evaluating Engine...' : 'View Eligible Students (Engine)'}</span>
                </button>

                <div className="flex items-center justify-end gap-2">
                  <button
                    onClick={() => handleDeleteJob(job._id, job.jobTitle)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"
                    title="Delete Drive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Eligible Students Modal */}
      {eligibleModalData && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto space-y-6">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full flex items-center gap-1 w-fit">
                  <Sparkles className="w-3.5 h-3.5" /> Automatic Eligibility Engine Output
                </span>
                <h3 className="text-xl font-extrabold text-slate-900 mt-2">
                  {eligibleModalData.job?.jobTitle} • {eligibleModalData.job?.companyId?.companyName}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Criteria: Min CGPA {eligibleModalData.job?.eligibility?.minCGPA}, Min 10th{' '}
                  {eligibleModalData.job?.eligibility?.minTenth}%, Max Backlogs{' '}
                  {eligibleModalData.job?.eligibility?.maxBacklogs}, Branches:{' '}
                  {eligibleModalData.job?.eligibility?.branches?.join(', ')}
                </p>
              </div>

              <button
                onClick={() => setEligibleModalData(null)}
                className="p-1 rounded-xl hover:bg-slate-100 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs text-emerald-900 font-bold flex items-center justify-between">
              <span>Total Qualified Candidates in Database:</span>
              <span className="text-sm font-extrabold bg-white px-3 py-1 rounded-xl text-emerald-700 shadow-xs">
                {eligibleModalData.totalEligible} Students Eligible
              </span>
            </div>

            {eligibleModalData.eligibleStudents?.length === 0 ? (
              <p className="text-center py-8 text-xs text-slate-400">
                No students currently fulfill all criteria for this drive.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
                {eligibleModalData.eligibleStudents.map(({ student }) => (
                  <div key={student._id} className="py-3 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-slate-900">{student.name}</p>
                      <p className="text-slate-400 text-[11px] font-mono">
                        {student.studentId} • {student.email}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 text-right">
                      <div>
                        <span className="font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-700">
                          {student.branch}
                        </span>
                      </div>
                      <div>
                        <span className="font-extrabold text-brand-700">{student.cgpa} CGPA</span>
                        <span className="block text-[10px] text-slate-400">
                          {student.tenthPercentage}% / {student.twelfthPercentage}%
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                        ✓ MATCHED
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setEligibleModalData(null)}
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

export default AdminJobs;
