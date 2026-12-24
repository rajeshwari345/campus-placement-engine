import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  Building2,
  MapPin,
  IndianRupee,
  Calendar,
  CheckCircle2,
  XCircle,
  AlertCircle,
  FileCheck2,
  ChevronLeft,
  ArrowRight,
  ShieldCheck,
  Briefcase,
  ExternalLink,
} from 'lucide-react';
import toast from 'react-hot-toast';

const StudentJobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    fetchJobDetails();
  }, [id]);

  const fetchJobDetails = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/jobs/${id}`);
      if (res.data.success) {
        setJob(res.data.data);
      }
    } catch (err) {
      toast.error('Failed to load drive details');
      navigate('/student/jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    try {
      setApplying(true);
      const res = await api.post('/applications', { jobId: job._id });
      if (res.data.success) {
        toast.success('Application submitted successfully!');
        setJob((prev) => ({
          ...prev,
          hasApplied: true,
          application: res.data.data,
        }));
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Application failed';
      toast.error(msg);
      if (err.response?.data?.reasons) {
        console.error('Ineligibility reasons:', err.response.data.reasons);
      }
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Checking eligibility requirements..." />;
  }

  if (!job) return null;

  const evaluation = job.studentEvaluation || { eligible: false, reasons: [], criteria: {} };
  const { criteria, eligible, reasons } = evaluation;
  const isDeadlinePassed = new Date() > new Date(job.applicationDeadline);

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      {/* Back button */}
      <div>
        <Link
          to="/student/jobs"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition"
        >
          <ChevronLeft className="w-4 h-4" /> Back to Placement Drives
        </Link>
      </div>

      {/* Hero Header Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-200 overflow-hidden flex items-center justify-center p-1.5 flex-shrink-0">
            {job.companyId?.logoUrl ? (
              <img
                src={job.companyId.logoUrl}
                alt={job.companyId.companyName}
                className="w-full h-full object-cover rounded-xl"
              />
            ) : (
              <Building2 className="w-8 h-8 text-slate-400" />
            )}
          </div>
          <div>
            <span className="text-[11px] font-bold text-brand-700 bg-brand-50 px-2.5 py-0.5 rounded-full uppercase">
              {job.companyId?.industry || 'Enterprise'}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              {job.jobTitle}
            </h1>
            <p className="text-sm text-slate-500 font-medium">
              {job.companyId?.companyName}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:items-end gap-1">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">
            Compensation (CTC)
          </span>
          <span className="text-2xl font-extrabold text-emerald-600 bg-emerald-50 px-3.5 py-1 rounded-xl">
            {job.package}
          </span>
        </div>
      </div>

      {/* CORE HIGHLIGHT: The Automatic Eligibility Verdict Banner */}
      <div
        className={`rounded-3xl p-6 border shadow-sm ${
          job.hasApplied
            ? 'bg-indigo-50/70 border-indigo-200 text-indigo-950'
            : isDeadlinePassed
            ? 'bg-slate-100 border-slate-300 text-slate-800'
            : eligible
            ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
            : 'bg-rose-50/70 border-rose-200 text-rose-950'
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-3.5">
            {job.hasApplied ? (
              <FileCheck2 className="w-8 h-8 text-indigo-600 flex-shrink-0 mt-0.5" />
            ) : isDeadlinePassed ? (
              <Calendar className="w-8 h-8 text-slate-500 flex-shrink-0 mt-0.5" />
            ) : eligible ? (
              <CheckCircle2 className="w-8 h-8 text-emerald-600 flex-shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-8 h-8 text-rose-600 flex-shrink-0 mt-0.5" />
            )}

            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider">
                  Automatic Eligibility Engine Verdict
                </span>
                <span className="text-[10px] bg-white/80 font-mono px-2 py-0.5 rounded font-bold shadow-xs">
                  {eligible ? 'ELIGIBLE' : 'NOT ELIGIBLE'}
                </span>
              </div>

              <h3 className="text-xl font-extrabold mt-1">
                {job.hasApplied
                  ? 'Application Already Submitted'
                  : isDeadlinePassed
                  ? 'Application Deadline Expired'
                  : eligible
                  ? 'Congratulations! You are ELIGIBLE for this drive'
                  : 'You do not meet the eligibility requirements'}
              </h3>

              <p className="text-xs mt-1 max-w-xl">
                {job.hasApplied
                  ? `Your application is currently at the "${job.application?.currentRound || 'Screening'}" stage.`
                  : isDeadlinePassed
                  ? 'The company has concluded candidate submissions for this session.'
                  : eligible
                  ? 'All your academic parameters satisfy the hiring criteria specified by the enterprise.'
                  : 'The eligibility algorithm rejected this application based on your student academic dossier.'}
              </p>

              {/* Reasons list for Ineligible candidate */}
              {!eligible && reasons && reasons.length > 0 && (
                <div className="mt-3 p-3 bg-white/80 rounded-xl border border-rose-200 text-xs text-rose-800 space-y-1">
                  <p className="font-bold flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> Criteria Not Met:
                  </p>
                  <ul className="list-disc list-inside space-y-0.5">
                    {reasons.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Action Button */}
          <div className="flex-shrink-0">
            {job.hasApplied ? (
              <Link
                to={`/student/applications/${job.application?._id}`}
                className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs shadow-md transition flex items-center gap-2"
              >
                <span>Track Application Progress</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : isDeadlinePassed ? (
              <button
                disabled
                className="px-6 py-3.5 bg-slate-300 text-slate-600 font-bold rounded-xl text-xs cursor-not-allowed"
              >
                Deadline Expired
              </button>
            ) : eligible ? (
              <button
                onClick={handleApply}
                disabled={applying}
                className="px-8 py-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-bold rounded-xl text-sm shadow-lg shadow-emerald-500/25 transition flex items-center gap-2"
              >
                <span>{applying ? 'Submitting...' : 'Apply Now'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                disabled
                className="px-6 py-3.5 bg-rose-200 text-rose-800 font-bold rounded-xl text-xs cursor-not-allowed opacity-80"
              >
                Not Eligible to Apply
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Grid: Criteria Evaluation Breakdown vs Job Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (2 Cols): Comprehensive Eligibility Evaluation Matrix */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Detailed Eligibility Evaluation Matrix
                  </h3>
                  <p className="text-xs text-slate-500">
                    Individual parameter assessment calculated by cloud algorithm
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {/* Branch */}
              <div
                className={`p-4 rounded-2xl border flex items-center justify-between ${
                  criteria?.branch?.passed ? 'bg-emerald-50/40 border-emerald-200' : 'bg-rose-50/40 border-rose-200'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900">Academic Branch</span>
                    {criteria?.branch?.passed ? (
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                        MATCHED
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-md">
                        FAILED
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Allowed: <strong>{criteria?.branch?.required?.join(', ') || 'Any'}</strong> • Your branch:{' '}
                    <strong>{criteria?.branch?.actual || 'N/A'}</strong>
                  </p>
                </div>
                {criteria?.branch?.passed ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600" />
                )}
              </div>

              {/* CGPA */}
              <div
                className={`p-4 rounded-2xl border flex items-center justify-between ${
                  criteria?.cgpa?.passed ? 'bg-emerald-50/40 border-emerald-200' : 'bg-rose-50/40 border-rose-200'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900">Cumulative CGPA</span>
                    {criteria?.cgpa?.passed ? (
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                        PASSED
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-md">
                        FAILED
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Minimum Required: <strong>{criteria?.cgpa?.required?.toFixed(2)}</strong> • Your CGPA:{' '}
                    <strong>{criteria?.cgpa?.actual?.toFixed(2)}</strong>
                  </p>
                </div>
                {criteria?.cgpa?.passed ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600" />
                )}
              </div>

              {/* 10th Percentage */}
              <div
                className={`p-4 rounded-2xl border flex items-center justify-between ${
                  criteria?.tenth?.passed ? 'bg-emerald-50/40 border-emerald-200' : 'bg-rose-50/40 border-rose-200'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900">10th Standard Percentage</span>
                    {criteria?.tenth?.passed ? (
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                        PASSED
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-md">
                        FAILED
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Cut-off: <strong>{criteria?.tenth?.required}%</strong> • Your score:{' '}
                    <strong>{criteria?.tenth?.actual}%</strong>
                  </p>
                </div>
                {criteria?.tenth?.passed ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600" />
                )}
              </div>

              {/* 12th / Diploma */}
              <div
                className={`p-4 rounded-2xl border flex items-center justify-between ${
                  criteria?.twelfth?.passed ? 'bg-emerald-50/40 border-emerald-200' : 'bg-rose-50/40 border-rose-200'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900">12th / Diploma Percentage</span>
                    {criteria?.twelfth?.passed ? (
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                        PASSED
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-md">
                        FAILED
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Cut-off: <strong>{criteria?.twelfth?.required}%</strong> • Your score:{' '}
                    <strong>{criteria?.twelfth?.actual}%</strong>
                  </p>
                </div>
                {criteria?.twelfth?.passed ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600" />
                )}
              </div>

              {/* Backlogs */}
              <div
                className={`p-4 rounded-2xl border flex items-center justify-between ${
                  criteria?.backlogs?.passed ? 'bg-emerald-50/40 border-emerald-200' : 'bg-rose-50/40 border-rose-200'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900">Active Backlogs</span>
                    {criteria?.backlogs?.passed ? (
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                        PASSED
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-md">
                        FAILED
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Max Allowed: <strong>{criteria?.backlogs?.maxAllowed}</strong> • You currently have:{' '}
                    <strong>{criteria?.backlogs?.actual}</strong>
                  </p>
                </div>
                {criteria?.backlogs?.passed ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600" />
                )}
              </div>
            </div>
          </div>

          {/* Job Description Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Job Description & Responsibilities</h3>
            <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {job.description}
            </p>
          </div>
        </div>

        {/* Right Column: Company & Drive Details */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
            <h3 className="font-bold text-slate-900 text-base mb-4">Drive Overview</h3>
            <div className="space-y-3 text-xs text-slate-600">
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-sky-600" /> Location
                </span>
                <span className="font-bold text-slate-800">{job.location}</span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <IndianRupee className="w-3.5 h-3.5 text-emerald-600" /> Package
                </span>
                <span className="font-bold text-emerald-700">{job.package}</span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-amber-600" /> Deadline
                </span>
                <span className="font-bold text-slate-800">
                  {new Date(job.applicationDeadline).toLocaleDateString()}
                </span>
              </div>

              <div className="flex items-center justify-between py-2">
                <span className="text-slate-500">Status</span>
                <span className="font-bold text-slate-800 uppercase">{job.status}</span>
              </div>
            </div>
          </div>

          {/* About Company */}
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
            <h3 className="font-bold text-slate-900 text-base mb-3">About the Company</h3>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              {job.companyId?.description || 'Leading enterprise partner.'}
            </p>

            {job.companyId?.website && (
              <a
                href={job.companyId.website}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-brand-600 hover:underline flex items-center gap-1"
              >
                <span>Visit Company Website</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentJobDetails;
