import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import {
  FileCheck2,
  Building2,
  Calendar,
  ChevronRight,
  Clock,
  CheckCircle2,
  XCircle,
  Award,
} from 'lucide-react';

const StudentApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const res = await api.get('/applications/student/me');
      if (res.data.success) {
        setApplications(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Selected':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-700">
            <Award className="w-3.5 h-3.5" /> Selected / Offer
          </span>
        );
      case 'Shortlisted':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="w-3.5 h-3.5" /> Shortlisted
          </span>
        );
      case 'Rejected':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-700">
            <XCircle className="w-3.5 h-3.5" /> Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-700">
            <Clock className="w-3.5 h-3.5" /> Applied
          </span>
        );
    }
  };

  if (loading) {
    return <LoadingSpinner message="Fetching your submitted applications..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">My Applications</h1>
        <p className="text-xs text-slate-500 mt-1">
          Monitor your recruitment journey, screening progress, and round updates in real time.
        </p>
      </div>

      {applications.length === 0 ? (
        <EmptyState
          icon={FileCheck2}
          title="No applications yet"
          description="Browse open placement drives and apply to positions matching your criteria."
          actionLabel="Explore Placement Drives"
          onAction={() => (window.location.href = '/student/jobs')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {applications.map((app) => (
            <div
              key={app._id}
              className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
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
                      <h3 className="font-bold text-slate-900 text-base">{app.jobId?.jobTitle}</h3>
                      <p className="text-xs text-slate-500 font-medium">{app.companyId?.companyName}</p>
                    </div>
                  </div>

                  <div>{getStatusBadge(app.status)}</div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs space-y-2 mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Current Stage:</span>
                    <span className="font-bold text-slate-900">{app.currentRound}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Compensation:</span>
                    <span className="font-bold text-emerald-700">{app.jobId?.package || 'N/A'}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Applied On:</span>
                    <span className="font-medium text-slate-700">
                      {new Date(app.appliedAt).toLocaleDateString()}
                    </span>
                  </div>

                  {app.remarks && (
                    <div className="pt-2 border-t border-slate-200 text-slate-600 italic">
                      "{app.remarks}"
                    </div>
                  )}
                </div>

                {/* Interview rounds preview count */}
                {app.interviews && app.interviews.length > 0 && (
                  <div className="mb-4 text-xs font-semibold text-brand-700 bg-brand-50/70 p-2.5 rounded-xl border border-brand-100 flex items-center justify-between">
                    <span>{app.interviews.length} Interview Round(s) Recorded</span>
                    <Link to="/student/interviews" className="hover:underline">View Timeline →</Link>
                  </div>
                )}
              </div>

              <Link
                to={`/student/applications/${app._id}`}
                className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5"
              >
                <span>View Complete Dossier & Timeline</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentApplications;
