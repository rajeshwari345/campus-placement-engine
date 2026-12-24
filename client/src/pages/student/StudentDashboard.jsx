import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import StatsCard from '../../components/common/StatsCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EligibilityBadge from '../../components/common/EligibilityBadge';
import {
  Sparkles,
  Building2,
  FileCheck2,
  Award,
  Calendar,
  ChevronRight,
  Briefcase,
  AlertCircle,
  TrendingUp,
} from 'lucide-react';

const StudentDashboard = () => {
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    profileCompletion: 0,
    eligibleCount: 0,
    applicationsCount: 0,
    shortlistedCount: 0,
    selectedCount: 0,
  });
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [myApplications, setMyApplications] = useState([]);
  const [recentJobs, setRecentJobs] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const [jobsRes, appsRes, recRes, profRes] = await Promise.all([
        api.get('/jobs'),
        api.get('/applications/student/me'),
        api.get('/jobs/recommended/me'),
        api.get('/students/profile/me'),
      ]);

      const jobs = jobsRes.data.data || [];
      const apps = appsRes.data.data || [];
      const recommended = recRes.data.data || [];
      const currentProfile = profRes.data.data || {};

      const eligibleJobs = jobs.filter((j) => j.isEligible);
      const shortlisted = apps.filter((a) => a.status === 'Shortlisted');
      const selected = apps.filter((a) => a.status === 'Selected');

      setStats({
        profileCompletion: currentProfile.profileCompletion || 0,
        eligibleCount: eligibleJobs.length,
        applicationsCount: apps.length,
        shortlistedCount: shortlisted.length,
        selectedCount: selected.length,
      });

      setRecommendedJobs(recommended.slice(0, 3));
      setMyApplications(apps.slice(0, 4));
      setRecentJobs(jobs.slice(0, 4));
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading your recruitment dashboard..." />;
  }

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-brand-900 via-brand-800 to-indigo-900 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-lg">
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-semibold text-brand-200 mb-3 border border-white/10">
            <Sparkles className="w-3.5 h-3.5" /> Campus Recruitment Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.name}!
          </h1>
          <p className="mt-2 text-sm text-brand-100/90 leading-relaxed">
            {profile?.branch} Engineering • Semester {profile?.semester} • CGPA: {profile?.cgpa || 'N/A'} • Status:{' '}
            <span className="font-bold underline decoration-brand-400">
              {profile?.placementStatus || 'Not Placed'}
            </span>
          </p>
        </div>

        {/* Decorative background glow */}
        <div className="absolute right-0 top-0 bottom-0 w-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Profile Incomplete Warning Banner if < 80% */}
      {stats.profileCompletion < 80 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
            <p className="text-xs sm:text-sm text-amber-800">
              Your profile is only <strong>{stats.profileCompletion}% complete</strong>. Add your resume, skills, and academic percentages to ensure accurate automatic eligibility filtering.
            </p>
          </div>
          <Link
            to="/student/profile"
            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs transition whitespace-nowrap shadow-sm"
          >
            Complete Profile
          </Link>
        </div>
      )}

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatsCard
          title="Profile Completion"
          value={`${stats.profileCompletion}%`}
          subtitle="Auto-calculated score"
          icon={Sparkles}
          color="indigo"
        />
        <StatsCard
          title="Eligible Drives"
          value={stats.eligibleCount}
          subtitle="Fulfill 100% criteria"
          icon={Building2}
          color="emerald"
        />
        <StatsCard
          title="Applications"
          value={stats.applicationsCount}
          subtitle="Active submissions"
          icon={FileCheck2}
          color="sky"
        />
        <StatsCard
          title="Shortlisted"
          value={stats.shortlistedCount}
          subtitle="Moved to screening"
          icon={TrendingUp}
          color="amber"
        />
        <StatsCard
          title="Selected / Offers"
          value={stats.selectedCount}
          subtitle="Final selections"
          icon={Award}
          color="purple"
        />
      </div>

      {/* Main Grid: Recommended Jobs & Application Tracking */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (2 Cols): Recommended For You */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Recommended for You</h2>
                  <p className="text-xs text-slate-500">
                    Matches your CGPA ({profile?.cgpa}) and branch ({profile?.branch}) criteria
                  </p>
                </div>
              </div>
              <Link to="/student/jobs" className="text-xs font-bold text-brand-600 hover:underline flex items-center gap-1">
                View all <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {recommendedJobs.length === 0 ? (
              <div className="py-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <Briefcase className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-700">No matching open drives right now</p>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  Keep your academic records updated. As soon as a company posts matching criteria, it will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {recommendedJobs.map(({ job, recommendationReason }) => (
                  <div
                    key={job._id}
                    className="p-4 rounded-2xl border border-slate-100 hover:border-brand-200 hover:bg-slate-50/50 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 overflow-hidden flex items-center justify-center p-1 flex-shrink-0">
                        {job.companyId?.logoUrl ? (
                          <img
                            src={job.companyId.logoUrl}
                            alt={job.companyId?.companyName}
                            className="w-full h-full object-cover rounded-lg"
                          />
                        ) : (
                          <span className="font-bold text-slate-600 text-xs">
                            {job.companyId?.companyName?.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-slate-900 text-sm">{job.jobTitle}</h3>
                          <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                            Eligible
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 font-medium">{job.companyId?.companyName}</p>
                        <p className="text-[11px] text-emerald-600 mt-0.5 font-medium">{recommendationReason}</p>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2">
                      <span className="text-xs font-bold text-slate-800 bg-slate-100 px-2 py-1 rounded-lg">
                        {job.package}
                      </span>
                      <Link
                        to={`/student/jobs/${job._id}`}
                        className="px-3.5 py-1.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-xs transition"
                      >
                        Apply Now
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Placement Drives Overview */}
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Live Placement Drives</h2>
            <div className="divide-y divide-slate-100">
              {recentJobs.map((job) => (
                <div key={job._id} className="py-3.5 flex items-center justify-between gap-4">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{job.jobTitle}</h4>
                    <p className="text-xs text-slate-500">{job.companyId?.companyName} • {job.location}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <EligibilityBadge
                      eligible={job.isEligible}
                      reasons={job.eligibilityEvaluation?.reasons || []}
                    />
                    <Link
                      to={`/student/jobs/${job._id}`}
                      className="p-1.5 text-slate-400 hover:text-brand-600 rounded-lg hover:bg-slate-100"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (1 Col): Application Status & Interviews */}
        <div className="space-y-6">
          {/* Applications Card */}
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900 text-base">My Applications</h3>
              <Link to="/student/applications" className="text-xs font-bold text-brand-600 hover:underline">
                View all
              </Link>
            </div>

            {myApplications.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">
                You haven't applied to any placement drives yet.
              </p>
            ) : (
              <div className="space-y-3">
                {myApplications.map((app) => (
                  <div
                    key={app._id}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col gap-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-900">{app.companyId?.companyName}</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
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
                    </div>
                    <p className="text-xs text-slate-600">{app.jobId?.jobTitle}</p>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1">
                      <span>Round: {app.currentRound}</span>
                      <Link to={`/student/applications/${app._id}`} className="text-brand-600 hover:underline font-semibold">
                        Details →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Schedule Preview Card */}
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
                <Calendar className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Recruitment Pipeline</h3>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed mb-4">
              Track rounds from online assessment through technical evaluation and HR interview.
            </p>
            <Link
              to="/student/interviews"
              className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1"
            >
              <span>Open Interview Timeline</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
