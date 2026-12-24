import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import {
  Briefcase,
  ChevronLeft,
  Save,
  Building2,
  Calendar,
  IndianRupee,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';

const ALL_BRANCHES = ['CSE', 'ISE', 'ECE', 'ME', 'CIVIL', 'EEE'];

const AdminJobCreate = () => {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState([]);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    companyId: '',
    jobTitle: '',
    description: '',
    package: '',
    location: '',
    applicationDeadline: '',
    status: 'Open',
    minCGPA: 6.5,
    minTenth: 60,
    minTwelfth: 60,
    maxBacklogs: 0,
    branches: ['CSE', 'ISE', 'ECE'],
  });

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const res = await api.get('/companies');
        if (res.data.success) {
          setCompanies(res.data.data);
          if (res.data.data.length > 0) {
            setFormData((prev) => ({ ...prev, companyId: res.data.data[0]._id }));
          }
        }
      } catch (err) {
        toast.error('Failed to load companies.');
      }
    };
    fetchCompanies();
  }, []);

  const handleBranchToggle = (branch) => {
    setFormData((prev) => {
      const exists = prev.branches.includes(branch);
      const updated = exists
        ? prev.branches.filter((b) => b !== branch)
        : [...prev.branches, branch];
      return { ...prev, branches: updated };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.companyId) {
      toast.error('Please select a hiring company.');
      return;
    }

    if (formData.branches.length === 0) {
      toast.error('Please select at least one eligible academic branch.');
      return;
    }

    try {
      setSaving(true);
      const payload = {
        companyId: formData.companyId,
        jobTitle: formData.jobTitle,
        description: formData.description,
        package: formData.package,
        packageValue: parseFloat(formData.package) || 0,
        location: formData.location,
        applicationDeadline: formData.applicationDeadline,
        status: formData.status,
        eligibility: {
          branches: formData.branches,
          minCGPA: Number(formData.minCGPA),
          minTenth: Number(formData.minTenth),
          minTwelfth: Number(formData.minTwelfth),
          maxBacklogs: Number(formData.maxBacklogs),
        },
      };

      const res = await api.post('/jobs', payload);
      if (res.data.success) {
        toast.success('Placement drive created and eligible students notified!');
        navigate('/admin/jobs');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error creating placement drive.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      <div>
        <Link
          to="/admin/jobs"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition"
        >
          <ChevronLeft className="w-4 h-4" /> Back to Drives
        </Link>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Create New Placement Drive
            </h1>
            <p className="text-xs text-slate-500">
              Define role parameters and criteria for the automatic eligibility filtering engine.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Company and Title */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                Recruiting Company
              </label>
              <select
                required
                value={formData.companyId}
                onChange={(e) => setFormData({ ...formData, companyId: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold"
              >
                {companies.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.companyName} ({c.industry})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                Job Title / Position
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Cloud Software Engineer"
                value={formData.jobTitle}
                onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm"
              />
            </div>
          </div>

          {/* Package, Location, Deadline */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                Compensation / CTC (e.g. ₹6.5 LPA)
              </label>
              <input
                type="text"
                required
                placeholder="₹6.5 LPA"
                value={formData.package}
                onChange={(e) => setFormData({ ...formData, package: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-bold text-emerald-700"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                Work Location
              </label>
              <input
                type="text"
                required
                placeholder="Bengaluru / Hybrid"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                Application Deadline
              </label>
              <input
                type="date"
                required
                value={formData.applicationDeadline}
                onChange={(e) => setFormData({ ...formData, applicationDeadline: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm"
              />
            </div>
          </div>

          {/* Eligibility Engine Criteria Configuration */}
          <div className="p-6 rounded-2xl bg-indigo-50/50 border border-indigo-100 space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-brand-600" />
              <h3 className="font-bold text-slate-900 text-sm">
                Automatic Eligibility Engine Parameters
              </h3>
            </div>
            <p className="text-xs text-slate-600">
              The engine automatically validates candidate profiles against these exact rules. Ineligible candidates are prevented from applying.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Min CGPA (0 - 10)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  required
                  value={formData.minCGPA}
                  onChange={(e) => setFormData({ ...formData, minCGPA: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-brand-700"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Min 10th %
                </label>
                <input
                  type="number"
                  step="1"
                  min="0"
                  max="100"
                  required
                  value={formData.minTenth}
                  onChange={(e) => setFormData({ ...formData, minTenth: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Min 12th / Diploma %
                </label>
                <input
                  type="number"
                  step="1"
                  min="0"
                  max="100"
                  required
                  value={formData.minTwelfth}
                  onChange={(e) => setFormData({ ...formData, minTwelfth: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Max Active Backlogs
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={formData.maxBacklogs}
                  onChange={(e) => setFormData({ ...formData, maxBacklogs: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold"
                />
              </div>
            </div>

            {/* Branches Selection */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase mb-2">
                Eligible Academic Branches
              </label>
              <div className="flex flex-wrap gap-2">
                {ALL_BRANCHES.map((b) => {
                  const isChecked = formData.branches.includes(b);
                  return (
                    <button
                      key={b}
                      type="button"
                      onClick={() => handleBranchToggle(b)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                        isChecked
                          ? 'bg-brand-600 text-white shadow-sm'
                          : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {b}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
              Job Description & Roles
            </label>
            <textarea
              rows={4}
              required
              placeholder="Outline responsibilities, key technologies, and interview process stages..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Link
              to="/admin/jobs"
              className="px-5 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl text-xs"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 disabled:bg-brand-400 text-white font-bold rounded-xl text-xs shadow-md transition flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Publishing...' : 'Publish Placement Drive'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminJobCreate;
