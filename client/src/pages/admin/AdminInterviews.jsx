import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import {
  CalendarClock,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  Trash2,
  Edit2,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';

const AdminInterviews = () => {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Edit / Status update modal
  const [editingRound, setEditingRound] = useState(null);
  const [editStatus, setEditStatus] = useState('Passed');
  const [editRemarks, setEditRemarks] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchInterviews();
  }, [statusFilter]);

  const fetchInterviews = async () => {
    try {
      setLoading(true);
      const res = await api.get('/interviews', {
        params: {
          status: statusFilter !== 'ALL' ? statusFilter : undefined,
        },
      });
      if (res.data.success) {
        setInterviews(res.data.data);
      }
    } catch (err) {
      toast.error('Failed to load interview rounds');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenEdit = (round) => {
    setEditingRound(round);
    setEditStatus(round.status);
    setEditRemarks(round.remarks || '');
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    try {
      setUpdating(true);
      const res = await api.put(`/interviews/${editingRound._id}`, {
        status: editStatus,
        remarks: editRemarks,
      });

      if (res.data.success) {
        toast.success(`Interview marked as ${editStatus}`);
        setEditingRound(null);
        fetchInterviews();
      }
    } catch (err) {
      toast.error('Failed to update interview round');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this interview round entry?')) return;
    try {
      await api.delete(`/interviews/${id}`);
      toast.success('Interview round deleted');
      fetchInterviews();
    } catch (err) {
      toast.error('Error deleting interview');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Interviews & Evaluation Rounds
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Monitor scheduled panels, update evaluation outcomes, and provide candidate feedback.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        {['ALL', 'Pending', 'Passed', 'Failed'].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
              statusFilter === st
                ? 'bg-brand-600 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {st === 'ALL' ? 'All Rounds' : st}
          </button>
        ))}
      </div>

      {/* Table */}
      {loading ? (
        <LoadingSpinner message="Loading interview evaluation records..." />
      ) : interviews.length === 0 ? (
        <EmptyState icon={CalendarClock} title="No interview rounds found" />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Candidate</th>
                  <th className="py-3.5 px-4">Company & Drive</th>
                  <th className="py-3.5 px-4">Round</th>
                  <th className="py-3.5 px-4">Scheduled Date</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Feedback Remarks</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {interviews.map((i) => {
                  const student = i.applicationId?.studentId;
                  const company = i.applicationId?.companyId;
                  const job = i.applicationId?.jobId;

                  return (
                    <tr key={i._id} className="hover:bg-slate-50/60 transition">
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-slate-900">{student?.name || 'Candidate'}</p>
                        <p className="text-[11px] text-slate-400 font-mono">
                          {student?.studentId} • {student?.branch}
                        </p>
                      </td>

                      <td className="py-3.5 px-4">
                        <p className="font-bold text-slate-800">{company?.companyName}</p>
                        <p className="text-[11px] text-slate-500">{job?.jobTitle}</p>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">
                          R{i.roundNumber}: {i.roundName}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-slate-600">
                        {new Date(i.date).toLocaleString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            i.status === 'Passed'
                              ? 'bg-emerald-100 text-emerald-800'
                              : i.status === 'Failed'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {i.status}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-slate-500 italic max-w-xs truncate">
                        {i.remarks || 'None recorded'}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(i)}
                            className="px-2.5 py-1 bg-brand-50 hover:bg-brand-100 text-brand-700 font-bold rounded-lg text-[11px]"
                            title="Update Outcome"
                          >
                            Update
                          </button>
                          <button
                            onClick={() => handleDelete(i._id)}
                            className="p-1 rounded-lg text-slate-400 hover:text-rose-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Update Outcome Modal */}
      {editingRound && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-slate-900 text-base">
                Update Interview Round Result
              </h3>
              <button onClick={() => setEditingRound(null)} className="p-1 rounded-lg text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl">
              <strong>{editingRound.roundName}</strong> (Round {editingRound.roundNumber})
            </div>

            <form onSubmit={handleUpdateSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Status Verdict</label>
                <div className="grid grid-cols-3 gap-2">
                  {['Passed', 'Pending', 'Failed'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setEditStatus(st)}
                      className={`py-2 px-3 rounded-xl font-bold transition ${
                        editStatus === st
                          ? st === 'Passed'
                            ? 'bg-emerald-600 text-white'
                            : st === 'Failed'
                            ? 'bg-rose-600 text-white'
                            : 'bg-amber-500 text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  Evaluator Remarks / Technical Feedback
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. Cleared technical interview with 8.5/10. Recommended for HR panel."
                  value={editRemarks}
                  onChange={(e) => setEditRemarks(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingRound(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold shadow-sm"
                >
                  {updating ? 'Saving...' : 'Save Result'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminInterviews;
