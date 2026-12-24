import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import {
  CalendarClock,
  Building2,
  CheckCircle2,
  Clock,
  XCircle,
  Calendar,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

const StudentInterviews = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInterviewData();
  }, []);

  const fetchInterviewData = async () => {
    try {
      setLoading(true);
      const res = await api.get('/applications/student/me');
      if (res.data.success) {
        // Filter applications that have reached at least Shortlisted or have interviews
        const appsWithRounds = res.data.data.filter(
          (app) => app.interviews && app.interviews.length > 0
        );
        setApplications(appsWithRounds);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading interview schedules and timelines..." />;
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Interview Pipeline</h1>
        <p className="text-xs text-slate-500 mt-1">
          Visual round-by-round assessment tracking across your active recruitment processes.
        </p>
      </div>

      {applications.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="No interview rounds scheduled yet"
          description="Once your application is shortlisted for an online assessment or technical panel, the timeline will render here."
        />
      ) : (
        <div className="space-y-8">
          {applications.map((app) => (
            <div
              key={app._id}
              className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm space-y-6"
            >
              {/* Drive and Company Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-200 overflow-hidden flex items-center justify-center p-1">
                    {app.companyId?.logoUrl ? (
                      <img
                        src={app.companyId.logoUrl}
                        alt={app.companyId.companyName}
                        className="w-full h-full object-cover rounded-xl"
                      />
                    ) : (
                      <Building2 className="w-6 h-6 text-slate-400" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-lg">{app.jobId?.jobTitle}</h3>
                    <p className="text-xs text-slate-500 font-medium">
                      {app.companyId?.companyName} • {app.jobId?.package}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-semibold">Active Status:</span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      app.status === 'Selected'
                        ? 'bg-purple-100 text-purple-700'
                        : app.status === 'Shortlisted'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-indigo-100 text-indigo-700'
                    }`}
                  >
                    {app.status}
                  </span>
                </div>
              </div>

              {/* Interactive Visual Timeline */}
              <div className="relative">
                {/* Horizontal Progress Flow for Desktop */}
                <div className="hidden md:flex items-center justify-between relative mb-6">
                  <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-1 bg-slate-100 -z-0" />

                  {/* Stage 1: Application Submitted */}
                  <div className="relative z-10 flex flex-col items-center">
                    <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-md">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-bold text-slate-800 mt-2">Submitted</span>
                  </div>

                  {/* Dynamic Interview Stages */}
                  {app.interviews.map((round, idx) => {
                    const isPassed = round.status === 'Passed';
                    const isPending = round.status === 'Pending';
                    const isFailed = round.status === 'Failed';

                    return (
                      <div key={round._id} className="relative z-10 flex flex-col items-center">
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center shadow-md transition ${
                            isPassed
                              ? 'bg-emerald-600 text-white'
                              : isPending
                              ? 'bg-amber-500 text-white ring-4 ring-amber-100'
                              : 'bg-rose-500 text-white'
                          }`}
                        >
                          {isPassed ? (
                            <CheckCircle2 className="w-5 h-5" />
                          ) : isPending ? (
                            <Clock className="w-5 h-5 animate-spin" />
                          ) : (
                            <XCircle className="w-5 h-5" />
                          )}
                        </div>
                        <span className="text-[11px] font-bold text-slate-800 mt-2 text-center max-w-[120px] truncate">
                          {round.roundName}
                        </span>
                        <span className="text-[10px] text-slate-400 capitalize">{round.status}</span>
                      </div>
                    );
                  })}

                  {/* Final Selection Node */}
                  <div className="relative z-10 flex flex-col items-center">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center shadow-md ${
                        app.status === 'Selected'
                          ? 'bg-purple-600 text-white ring-4 ring-purple-100'
                          : 'bg-slate-200 text-slate-400'
                      }`}
                    >
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-bold text-slate-800 mt-2">Offer</span>
                  </div>
                </div>

                {/* Detailed Cards for each round */}
                <div className="space-y-3">
                  {app.interviews.map((round) => (
                    <div
                      key={round._id}
                      className={`p-4 rounded-2xl border transition ${
                        round.status === 'Passed'
                          ? 'bg-emerald-50/30 border-emerald-200'
                          : round.status === 'Pending'
                          ? 'bg-amber-50/40 border-amber-200'
                          : 'bg-rose-50/30 border-rose-200'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-extrabold text-slate-900">
                            Round {round.roundNumber}: {round.roundName}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              round.status === 'Passed'
                                ? 'bg-emerald-100 text-emerald-800'
                                : round.status === 'Pending'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {round.status === 'Passed'
                              ? '✓ Passed'
                              : round.status === 'Pending'
                              ? '⏳ Pending Interview'
                              : '✕ Did Not Clear'}
                          </span>
                        </div>

                        <span className="text-xs text-slate-500 flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(round.date).toLocaleString()}
                        </span>
                      </div>

                      {round.remarks && (
                        <p className="text-xs text-slate-600 mt-2 italic bg-white p-2.5 rounded-xl border border-slate-100">
                          <strong>Panel Remarks:</strong> {round.remarks}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentInterviews;
