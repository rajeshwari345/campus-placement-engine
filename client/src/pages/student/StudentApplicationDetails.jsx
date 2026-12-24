import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  Building2,
  Calendar,
  ChevronLeft,
  Clock,
  CheckCircle2,
  XCircle,
  Award,
  CalendarClock,
} from 'lucide-react';

const StudentApplicationDetails = () => {
  const { id } = useParams();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApplicationDetails();
  }, [id]);

  const fetchApplicationDetails = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/applications/${id}`);
      if (res.data.success) {
        setApplication(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading application dossier..." />;
  }

  if (!application) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500">Application not found.</p>
        <Link to="/student/applications" className="text-brand-600 font-bold mt-2 inline-block">
          Return to applications
        </Link>
      </div>
    );
  }

  const { jobId, companyId, status, currentRound, remarks, appliedAt, interviews = [] } = application;

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      <div>
        <Link
          to="/student/applications"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition"
        >
          <ChevronLeft className="w-4 h-4" /> Back to My Applications
        </Link>
      </div>

      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-200 overflow-hidden flex items-center justify-center p-1.5 flex-shrink-0">
            {companyId?.logoUrl ? (
              <img
                src={companyId.logoUrl}
                alt={companyId.companyName}
                className="w-full h-full object-cover rounded-xl"
              />
            ) : (
              <Building2 className="w-8 h-8 text-slate-400" />
            )}
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">{jobId?.jobTitle}</h1>
            <p className="text-sm text-slate-500">{companyId?.companyName} • {jobId?.location}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wide ${
              status === 'Selected'
                ? 'bg-purple-100 text-purple-700'
                : status === 'Shortlisted'
                ? 'bg-emerald-100 text-emerald-700'
                : status === 'Rejected'
                ? 'bg-rose-100 text-rose-700'
                : 'bg-indigo-100 text-indigo-700'
            }`}
          >
            Status: {status}
          </span>
        </div>
      </div>

      {/* Progress & Remarks */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-slate-900">Application Overview</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
          <div>
            <span className="text-slate-400 block mb-1">Applied Date</span>
            <span className="font-bold text-slate-800">{new Date(appliedAt).toLocaleString()}</span>
          </div>
          <div>
            <span className="text-slate-400 block mb-1">Current Active Stage</span>
            <span className="font-bold text-brand-700">{currentRound}</span>
          </div>
          <div>
            <span className="text-slate-400 block mb-1">Offered Package</span>
            <span className="font-bold text-emerald-700">{jobId?.package || 'N/A'}</span>
          </div>
        </div>

        {remarks && (
          <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100 text-xs text-indigo-900">
            <strong>Recruiter Remarks:</strong> {remarks}
          </div>
        )}
      </div>

      {/* Interview Rounds Timeline */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm">
        <div className="flex items-center gap-2 mb-6">
          <CalendarClock className="w-5 h-5 text-brand-600" />
          <h3 className="text-base font-bold text-slate-900">Interview Evaluation Rounds</h3>
        </div>

        {interviews.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center">
            No interview rounds scheduled yet. Your application is in initial screening.
          </p>
        ) : (
          <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
            {interviews.map((round) => (
              <div key={round._id} className="relative flex items-start gap-4">
                <div
                  className={`absolute -left-6 top-1 w-5 h-5 rounded-full border-2 bg-white flex items-center justify-center ${
                    round.status === 'Passed'
                      ? 'border-emerald-500 text-emerald-500'
                      : round.status === 'Failed'
                      ? 'border-rose-500 text-rose-500'
                      : 'border-amber-500 text-amber-500'
                  }`}
                >
                  <div
                    className={`w-2 h-2 rounded-full ${
                      round.status === 'Passed'
                        ? 'bg-emerald-500'
                        : round.status === 'Failed'
                        ? 'bg-rose-500'
                        : 'bg-amber-500 animate-ping'
                    }`}
                  />
                </div>

                <div className="flex-1 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-sm text-slate-900">
                      Round {round.roundNumber}: {round.roundName}
                    </h4>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        round.status === 'Passed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : round.status === 'Failed'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {round.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 mt-1">
                    Scheduled Date: {new Date(round.date).toLocaleString()}
                  </p>

                  {round.remarks && (
                    <p className="text-xs text-slate-600 mt-2 italic bg-white p-2 rounded-lg border border-slate-100">
                      Feedback: {round.remarks}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentApplicationDetails;
