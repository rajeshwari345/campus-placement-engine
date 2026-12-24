import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  Award,
  CheckCircle2,
  Building2,
  Calendar,
  Sparkles,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';

const StudentPlacementStatus = () => {
  const { profile } = useAuth();
  const [selectedApps, setSelectedApps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSelections();
  }, []);

  const fetchSelections = async () => {
    try {
      setLoading(true);
      const res = await api.get('/applications/student/me');
      if (res.data.success) {
        const offers = res.data.data.filter((a) => a.status === 'Selected');
        setSelectedApps(offers);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Checking official placement verification..." />;
  }

  const isPlaced = profile?.placementStatus === 'Placed' || selectedApps.length > 0;

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-12">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Placement Verification</h1>
        <p className="text-xs text-slate-500 mt-1">
          Official collegiate placement record and confirmed offer confirmations.
        </p>
      </div>

      {isPlaced ? (
        <div className="bg-gradient-to-br from-indigo-900 via-brand-900 to-purple-900 rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden shadow-2xl">
          <div className="relative z-10 text-center max-w-lg mx-auto">
            <div className="w-20 h-20 rounded-3xl bg-white/10 backdrop-blur-md flex items-center justify-center mx-auto mb-6 border border-white/20 shadow-inner">
              <Award className="w-10 h-10 text-amber-300 animate-bounce" />
            </div>

            <span className="px-3.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-extrabold text-xs tracking-wider border border-emerald-500/30 uppercase">
              CONFIRMED PLACED CANDIDATE
            </span>

            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-4">
              Congratulations, {profile?.name}!
            </h2>

            <p className="mt-3 text-sm text-indigo-100 leading-relaxed">
              You have secured an official placement offer through our automated recruitment system.
            </p>
          </div>

          {/* Confirmed Offers */}
          <div className="mt-8 space-y-4 relative z-10 max-w-xl mx-auto">
            {selectedApps.map((app) => (
              <div
                key={app._id}
                className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-5 flex items-center justify-between text-left"
              >
                <div>
                  <h4 className="font-bold text-lg text-white">{app.jobId?.jobTitle}</h4>
                  <p className="text-xs text-indigo-200">{app.companyId?.companyName}</p>
                </div>
                <div className="text-right">
                  <span className="text-lg font-extrabold text-amber-300 block">{app.jobId?.package}</span>
                  <span className="text-[10px] text-emerald-300 font-bold uppercase">OFFER RELEASED</span>
                </div>
              </div>
            ))}
          </div>

          <div className="absolute -right-10 -bottom-10 w-80 h-80 bg-brand-500/20 rounded-full blur-3xl pointer-events-none" />
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm text-center max-w-xl mx-auto space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
            <TrendingUp className="w-8 h-8" />
          </div>

          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
              Current Placement Status
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 mt-1">In Active Recruitment</h2>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              You have not yet been marked as Placed. Continue checking newly posted drives and ensuring your academic details remain complete.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-left text-xs space-y-2">
            <h4 className="font-bold text-slate-800">Tips for maximizing selections:</h4>
            <ul className="list-disc list-inside space-y-1 text-slate-600">
              <li>Keep your CGPA updated as semester results are published.</li>
              <li>Upload your latest PDF resume to Supabase Storage.</li>
              <li>Apply promptly to drives matching your branch criteria.</li>
            </ul>
          </div>

          <Link
            to="/student/jobs"
            className="inline-flex items-center gap-2 px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-xs shadow-md transition"
          >
            <span>Explore Placement Drives</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}
    </div>
  );
};

export default StudentPlacementStatus;
