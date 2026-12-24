import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { Search, MapPin, IndianRupee, Calendar, Briefcase, ChevronRight, GraduationCap } from 'lucide-react';

const PublicJobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [branchFilter, setBranchFilter] = useState('ALL');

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

  const filteredJobs = jobs.filter((j) => {
    const term = searchTerm.toLowerCase();
    const titleMatch = j.jobTitle?.toLowerCase().includes(term);
    const companyMatch = j.companyId?.companyName?.toLowerCase().includes(term);
    const locationMatch = j.location?.toLowerCase().includes(term);
    return titleMatch || companyMatch || locationMatch;
  });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        {/* Banner */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Active Placement Drives</h1>
          <p className="text-sm text-slate-500 mt-1">
            Browse campus recruitment drives currently accepting applications.
          </p>
        </div>

        {/* Search & Filters */}
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between mb-8">
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by company, role or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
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
          <LoadingSpinner message="Fetching live placement drives..." />
        ) : filteredJobs.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="No placement drives found"
            description="Try adjusting your search criteria or branch filters."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredJobs.map((job) => (
              <div
                key={job._id}
                className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center p-1">
                        {job.companyId?.logoUrl ? (
                          <img
                            src={job.companyId.logoUrl}
                            alt={job.companyId.companyName}
                            className="w-full h-full object-cover rounded-lg"
                          />
                        ) : (
                          <span className="font-bold text-slate-500 text-sm">
                            {job.companyId?.companyName?.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 text-base leading-snug line-clamp-1">
                          {job.jobTitle}
                        </h3>
                        <p className="text-xs text-slate-500 font-medium">
                          {job.companyId?.companyName}
                        </p>
                      </div>
                    </div>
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
                      <span className="font-medium text-slate-800 line-clamp-1">
                        {job.location}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-slate-500">
                        <GraduationCap className="w-3.5 h-3.5 text-purple-600" /> Min CGPA:
                      </span>
                      <span className="font-semibold text-slate-800">
                        {job.eligibility?.minCGPA || 0} CGPA
                      </span>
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

                  {/* Branches badges */}
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {job.eligibility?.branches?.map((b) => (
                      <span
                        key={b}
                        className="text-[10px] font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded"
                      >
                        {b}
                      </span>
                    ))}
                  </div>
                </div>

                <Link
                  to={`/student/jobs/${job._id}`}
                  className="w-full py-2.5 px-4 bg-brand-50 hover:bg-brand-100 text-brand-700 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5"
                >
                  <span>Check Eligibility & Details</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default PublicJobsPage;
