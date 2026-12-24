import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import StatsCard from '../../components/common/StatsCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  Building2,
  Briefcase,
  Users,
  Award,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';

const CompanyDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [drives, setDrives] = useState([]);
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    fetchCompanyData();
  }, []);

  const fetchCompanyData = async () => {
    try {
      setLoading(true);
      const [drivesRes, appsRes] = await Promise.all([
        api.get('/jobs'),
        api.get('/applications'),
      ]);

      if (drivesRes.data.success) {
        setDrives(drivesRes.data.data);
      }
      if (appsRes.data.success) {
        setApplications(appsRes.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading corporate recruitment portal..." />;
  }

  const shortlisted = applications.filter((a) => a.status === 'Shortlisted');
  const selected = applications.filter((a) => a.status === 'Selected');

  return (
    <div className="space-y-8 pb-12">
      <div className="bg-gradient-to-r from-slate-900 to-sky-950 rounded-3xl p-6 sm:p-8 text-white">
        <span className="text-xs font-bold text-sky-400 uppercase tracking-widest bg-white/10 px-3 py-1 rounded-full">
          Enterprise Portal
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-2">
          Welcome, {user?.name}!
        </h1>
        <p className="text-xs sm:text-sm text-sky-200/80 mt-1">
          Review qualified student dossiers and oversee recruitment rounds.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <StatsCard
          title="Active Drives"
          value={drives.length}
          subtitle="Hiring roles"
          icon={Briefcase}
          color="indigo"
        />
        <StatsCard
          title="Total Applicants"
          value={applications.length}
          subtitle="Screened candidates"
          icon={Users}
          color="sky"
        />
        <StatsCard
          title="Shortlisted"
          value={shortlisted.length}
          subtitle="In evaluation"
          icon={Building2}
          color="amber"
        />
        <StatsCard
          title="Selected Offers"
          value={selected.length}
          subtitle="Released offers"
          icon={Award}
          color="emerald"
        />
      </div>

      {/* Drives & Applications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
          <h3 className="font-bold text-slate-900 text-base mb-4">Placement Drives</h3>
          <div className="space-y-3">
            {drives.map((d) => (
              <div key={d._id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex justify-between items-center text-xs">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{d.jobTitle}</h4>
                  <p className="text-slate-500 mt-0.5">{d.package} • {d.location}</p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                  {d.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
          <h3 className="font-bold text-slate-900 text-base mb-4">Recent Applicants</h3>
          <div className="space-y-3">
            {applications.slice(0, 5).map((app) => (
              <div key={app._id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex justify-between items-center text-xs">
                <div>
                  <h4 className="font-bold text-slate-900">{app.studentId?.name}</h4>
                  <p className="text-slate-500 text-[11px]">{app.studentId?.studentId} • {app.studentId?.branch} ({app.studentId?.cgpa} CGPA)</p>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-700 font-bold text-[10px]">
                  {app.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyDashboard;
