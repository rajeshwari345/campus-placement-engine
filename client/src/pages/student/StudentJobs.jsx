import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import EligibilityBadge from '../../components/common/EligibilityBadge';
import {
  Briefcase,
  Search,
  IndianRupee,
  MapPin,
  Calendar,
  ChevronRight,
  Sparkles,
  CheckCircle,
} from 'lucide-react';

const StudentJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [branchFilter, setBranchFilter] = useState('ALL');
  const [onlyEligible, setOnlyEligible] = useState(false);

  useEffect(() => {
    fetchJobs();
  }, [branchFilter]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await api.get('/jobs', {
        params: {
          branch: branchFilter !== 'ALL' ? branchFilter : undefined,
        },
      });
      if (res.data.success) {
        setJobs(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredJobs = jobs.filter((job) => {
    const term = searchTerm.toLowerCase();
    const titleMatch = job.jobTitle?.toLowerCase().includes(term);
    const compMatch = job.companyId?.companyName?.toLowerCase().includes(term);
    const locMatch = job.location?.toLowerCase().includes(term);
    const eligibleMatch = !onlyEligible || job.isEligible;
    return (titleMatch || compMatch || locMatch) && eligibleMatch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Placement Drives</h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time automatic eligibility evaluated for every drive based on your profile.
          </p>
        </div>

        {/* Toggle Only Eligible */}
        <label className="inline-flex items-center gap-2 cursor-pointer bg-white px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 shadow-sm">
          <input
            type="checkbox"
            checked={onlyEligible}
            onChange={(e) => setOnlyEligible(e.target.checked)}
            className="w-4 h-4 text-brand-600 rounded focus:ring-brand-500"
          />
          <span className="flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" /> Show Only Eligible Drives
          </span>
        </label>
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by company, job title, location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          {['ALL', 'CSE', 'ISE', 'ECE', 'ME', 'CIVIL'].map((b) => (
            <button
              key={b}
              onClick={() => setBranchFilter(b)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                branchFilter === b
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {b === 'ALL' ? 'All Branches' : b}
            </button>
          ))}
        </div>
      </div>

      {/* Drives Grid */}
      {loading ? (
        <LoadingSpinner message="Evaluating eligibility engine for drives..." />
      ) : filteredJobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No drives matching your search"
          description="Try disabling the eligible-only filter or adjusting your keywords."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredJobs.map((job) => (
            <div
              key={job._id}
              className={`bg-white rounded-2xl border p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between ${
                job.isEligible ? 'border-emerald-200/80' : 'border-slate-100'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200 overflow-hidden flex items-center justify-center p-1 flex-shrink-0">
                      {job.companyId?.logoUrl ? (
                        <img
                          src={job.companyId.logoUrl}
                          alt={job.companyId.companyName}
                          className="w-full h-full object-cover rounded-lg"
                        />
                      ) : (
                        <span className="font-bold text-slate-500 text-xs">
                          {job.companyId?.companyName?.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm line-clamp-1">{job.jobTitle}</h3>
                      <p className="text-xs text-slate-500 font-medium">{job.companyId?.companyName}</p>
                    </div>
                  </div>

                  <EligibilityBadge
                    size="sm"
                    eligible={job.isEligible}
                    reasons={job.eligibilityEvaluation?.reasons || []}
                  />
                </div>

                <p className="text-xs text-slate-600 line-clamp-2 mb-4 leading-relaxed">
                  {job.description}
                </p>

                <div className="space-y-2 py-3 border-y border-slate-100 text-xs text-slate-600 mb-4">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-slate-500">
                      <IndianRupee className="w-3.5 h-3.5 text-emerald-600" /> Package:
                    </span>
                    <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                      {job.package}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-slate-500">
                      <MapPin className="w-3.5 h-3.5 text-sky-600" /> Location:
                    </span>
                    <span className="font-medium text-slate-800 line-clamp-1">{job.location}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-slate-500">
                      <Calendar className="w-3.5 h-3.5 text-amber-600" /> Deadline:
                    </span>
                    <span className="font-medium text-slate-700">
                      {new Date(job.applicationDeadline).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {/* Branches */}
                <div className="flex flex-wrap gap-1 mb-4">
                  {job.eligibility?.branches?.map((b) => (
                    <span key={b} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-semibold">
                      {b}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                {job.hasApplied ? (
                  <div className="w-full py-2.5 px-4 bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>Application Submitted</span>
                  </div>
                ) : (
                  <Link
                    to={`/student/jobs/${job._id}`}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                      job.isEligible
                        ? 'bg-brand-600 hover:bg-brand-700 text-white shadow-md shadow-brand-500/20'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    <span>{job.isEligible ? 'View & Apply Now' : 'Check Eligibility Details'}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentJobs;
