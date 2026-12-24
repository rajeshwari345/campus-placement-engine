import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import {
  FileCheck2,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Award,
  Calendar,
  Clock,
  CalendarClock,
  X,
  ExternalLink,
} from 'lucide-react';
import toast from 'react-hot-toast';

const AdminApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Schedule Interview Modal State
  const [selectedAppForInterview, setSelectedAppForInterview] = useState(null);
  const [interviewForm, setInterviewForm] = useState({
    roundName: 'Technical Interview',
    roundNumber: 1,
    date: '',
    remarks: '',
  });
  const [scheduling, setScheduling] = useState(false);

  useEffect(() => {
    fetchApplications();
  }, [statusFilter]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const res = await api.get('/applications', {
        params: {
          status: statusFilter !== 'ALL' ? statusFilter : undefined,
          search: search || undefined,
        },
      });
      if (res.data.success) {
        setApplications(res.data.data);
      }
    } catch (err) {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (appId, newStatus) => {
    try {
      const res = await api.put(`/applications/${appId}`, {
        status: newStatus,
        remarks: `Application status updated to ${newStatus} by recruitment officer.`,
      });
      if (res.data.success) {
        toast.success(`Application updated to ${newStatus}`);
        fetchApplications();
      }
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const handleOpenScheduleModal = (app) => {
    setSelectedAppForInterview(app);
    setInterviewForm({
      roundName: 'Technical Interview',
      roundNumber: 1,
      date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
      remarks: '',
    });
  };

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    try {
      setScheduling(true);
      const res = await api.post('/interviews', {
        applicationId: selectedAppForInterview._id,
        roundName: interviewForm.roundName,
        roundNumber: Number(interviewForm.roundNumber),
        date: interviewForm.date,
        remarks: interviewForm.remarks,
      });

      if (res.data.success) {
        toast.success('Interview round scheduled and student notified!');
        setSelectedAppForInterview(null);
        fetchApplications();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error scheduling interview');
    } finally {
      setScheduling(false);
    }
  };

  const filteredApps = applications.filter((app) => {
    const term = search.toLowerCase();
    const studentName = app.studentId?.name?.toLowerCase() || '';
    const studentRoll = app.studentId?.studentId?.toLowerCase() || '';
    const compName = app.companyId?.companyName?.toLowerCase() || '';
    const jobTitle = app.jobId?.jobTitle?.toLowerCase() || '';
    return studentName.includes(term) || studentRoll.includes(term) || compName.includes(term) || jobTitle.includes(term);
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Applications Pipeline</h1>
        <p className="text-xs text-slate-500 mt-1">
          Review candidate submissions, advance candidates to interview rounds, and finalize offers.
        </p>
      </div>

      {/* Controls */}
      <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search candidate, company or role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          {['ALL', 'Applied', 'Shortlisted', 'Selected', 'Rejected'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                statusFilter === st
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <LoadingSpinner message="Loading candidate applications..." />
      ) : filteredApps.length === 0 ? (
        <EmptyState icon={FileCheck2} title="No applications match criteria" />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Candidate</th>
                  <th className="py-3.5 px-4">Drive & Company</th>
                  <th className="py-3.5 px-4">CGPA / Branch</th>
                  <th className="py-3.5 px-4">Stage / Round</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Pipeline Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredApps.map((app) => (
                  <tr key={app._id} className="hover:bg-slate-50/60 transition">
                    <td className="py-3.5 px-4">
                      <div>
                        <p className="font-bold text-slate-900">{app.studentId?.name}</p>
                        <p className="text-[11px] text-slate-400 font-mono">
                          {app.studentId?.studentId} • {app.studentId?.email}
                        </p>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div>
                        <p className="font-bold text-slate-800">{app.jobId?.jobTitle}</p>
                        <p className="text-[11px] text-slate-500 font-medium">
                          {app.companyId?.companyName} • {app.jobId?.package}
                        </p>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-extrabold text-brand-700 block">
                        {app.studentId?.cgpa?.toFixed(2)} CGPA
                      </span>
                      <span className="text-[10px] text-slate-500 font-semibold">
                        {app.studentId?.branch}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">
                        {app.currentRound}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          app.status === 'Selected'
                            ? 'bg-purple-100 text-purple-700'
                            : app.status === 'Shortlisted'
                            ? 'bg-emerald-100 text-emerald-700'
                            : app.status === 'Rejected'
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-indigo-100 text-indigo-700'
                        }`}
                      >
                        {app.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenScheduleModal(app)}
                          className="px-2.5 py-1 bg-brand-50 hover:bg-brand-100 text-brand-700 rounded-lg font-bold text-[11px] flex items-center gap-1 transition"
                          title="Schedule Interview Round"
                        >
                          <CalendarClock className="w-3.5 h-3.5" /> Round
                        </button>

                        {app.status !== 'Shortlisted' && app.status !== 'Selected' && (
                          <button
                            onClick={() => handleStatusUpdate(app._id, 'Shortlisted')}
                            className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg font-bold text-[11px]"
                            title="Shortlist"
                          >
                            Shortlist
                          </button>
                        )}

                        {app.status !== 'Selected' && (
                          <button
                            onClick={() => handleStatusUpdate(app._id, 'Selected')}
                            className="px-2 py-1 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg font-bold text-[11px]"
                            title="Mark as Selected Offer"
                          >
                            Select
                          </button>
                        )}

                        {app.status !== 'Rejected' && (
                          <button
                            onClick={() => handleStatusUpdate(app._id, 'Rejected')}
                            className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg font-bold text-[11px]"
                            title="Reject"
                          >
                            Reject
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Schedule Interview Modal */}
      {selectedAppForInterview && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <CalendarClock className="w-5 h-5 text-brand-600" />
                <h3 className="font-extrabold text-slate-900 text-base">Schedule Interview Round</h3>
              </div>
              <button
                onClick={() => setSelectedAppForInterview(null)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-100">
              Candidate: <strong className="text-slate-900">{selectedAppForInterview.studentId?.name}</strong> •{' '}
              {selectedAppForInterview.companyId?.companyName} ({selectedAppForInterview.jobId?.jobTitle})
            </div>

            <form onSubmit={handleScheduleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Round Name</label>
                <select
                  value={interviewForm.roundName}
                  onChange={(e) => setInterviewForm({ ...interviewForm, roundName: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option value="Aptitude & Online Assessment">Round 1: Aptitude & Assessment</option>
                  <option value="Technical Interview">Round 2: Technical Interview</option>
                  <option value="Executive HR Interview">Round 3: HR Interview</option>
                  <option value="Final Panel Discussion">Round 4: Final Selection Panel</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Round Number</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    required
                    value={interviewForm.roundNumber}
                    onChange={(e) => setInterviewForm({ ...interviewForm, roundNumber: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase mb-1">Schedule Date & Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={interviewForm.date}
                    onChange={(e) => setInterviewForm({ ...interviewForm, date: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Panel Remarks / Instructions</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Panel 2: Cloud Computing, DSA, DBMS interview on Google Meet."
                  value={interviewForm.remarks}
                  onChange={(e) => setInterviewForm({ ...interviewForm, remarks: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedAppForInterview(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={scheduling}
                  className="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold shadow-sm"
                >
                  {scheduling ? 'Scheduling...' : 'Confirm Schedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminApplications;
