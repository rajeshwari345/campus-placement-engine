import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  BarChart3,
  Download,
  Printer,
  Award,
  Users,
  Building2,
  CheckCircle2,
  GraduationCap,
} from 'lucide-react';
import toast from 'react-hot-toast';

const AdminReports = () => {
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState(null);
  const [branchReport, setBranchReport] = useState([]);
  const [companyReport, setCompanyReport] = useState([]);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const [overRes, branchRes, compRes] = await Promise.all([
        api.get('/reports/overview'),
        api.get('/reports/branch'),
        api.get('/reports/company'),
      ]);

      if (overRes.data.success) setOverview(overRes.data.data.totals);
      if (branchRes.data.success) setBranchReport(branchRes.data.data);
      if (compRes.data.success) setCompanyReport(compRes.data.data);
    } catch (err) {
      toast.error('Failed to load placement reports');
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = async () => {
    try {
      const response = await api.get('/reports/export-csv', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `campus_placement_report_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('CSV Report exported successfully!');
    } catch (err) {
      toast.error('Error downloading CSV report');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading || !overview) {
    return <LoadingSpinner message="Generating placement analytics reports..." />;
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12 print:p-0 print:m-0">
      {/* Header and Print/Export Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <span className="text-xs font-bold text-brand-600 uppercase tracking-widest bg-brand-50 px-3 py-1 rounded-full">
            Official Academic Records
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
            Campus Placement & Recruitment Reports
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Aggregated institutional statistics across engineering disciplines and enterprise recruitment partners.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-md transition flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" /> Export CSV Report
          </button>
          <button
            onClick={handlePrint}
            className="px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs transition flex items-center gap-1.5 shadow-sm"
          >
            <Printer className="w-4 h-4" /> Print Report
          </button>
        </div>
      </div>

      {/* Printable Heading (Only visible during print) */}
      <div className="hidden print:block text-center border-b pb-4 mb-6">
        <h1 className="text-2xl font-bold">COLLEGE CAMPUS PLACEMENT MANAGEMENT SYSTEM</h1>
        <p className="text-sm text-slate-600">Official Placement Dossier & Statistics Report</p>
        <p className="text-xs text-slate-400 mt-1">Generated: {new Date().toLocaleDateString()}</p>
      </div>

      {/* 1. Overall Placement Summary Cards */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm print:border-none print:shadow-none print:p-0">
        <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Award className="w-5 h-5 text-brand-600" /> Overall Placement Performance Summary
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <span className="text-xs text-slate-500 font-semibold uppercase">Total Candidates</span>
            <h3 className="text-2xl font-extrabold text-slate-900 mt-1">{overview.totalStudents}</h3>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100">
            <span className="text-xs text-emerald-700 font-semibold uppercase">Placed Candidates</span>
            <h3 className="text-2xl font-extrabold text-emerald-700 mt-1">{overview.placedStudents}</h3>
          </div>

          <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-100">
            <span className="text-xs text-indigo-700 font-semibold uppercase">Active Applications</span>
            <h3 className="text-2xl font-extrabold text-indigo-700 mt-1">{overview.totalApplications}</h3>
          </div>

          <div className="p-4 rounded-2xl bg-purple-50 border border-purple-100">
            <span className="text-xs text-purple-700 font-semibold uppercase">Placement Ratio</span>
            <h3 className="text-2xl font-extrabold text-purple-700 mt-1">{overview.placementRate}%</h3>
          </div>
        </div>
      </div>

      {/* 2. Branch-Wise Placement Breakdown */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm print:border-none print:shadow-none print:p-0">
        <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-brand-600" /> Discipline-Wise Placement Statistics
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 uppercase tracking-wider text-[11px] font-bold">
                <th className="py-3 px-4">Academic Branch</th>
                <th className="py-3 px-4">Total Students</th>
                <th className="py-3 px-4">Placed Students</th>
                <th className="py-3 px-4">Unplaced</th>
                <th className="py-3 px-4">Average CGPA</th>
                <th className="py-3 px-4 text-right">Placement Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {branchReport.map((b) => (
                <tr key={b.branch} className="hover:bg-slate-50/50">
                  <td className="py-3 px-4 font-bold text-slate-900">{b.branch}</td>
                  <td className="py-3 px-4">{b.totalStudents}</td>
                  <td className="py-3 px-4 font-bold text-emerald-700">{b.placedStudents}</td>
                  <td className="py-3 px-4 text-slate-500">{b.unplacedStudents}</td>
                  <td className="py-3 px-4 font-mono font-semibold">{b.avgCGPA}</td>
                  <td className="py-3 px-4 text-right font-extrabold text-brand-700">
                    {b.placementPercentage}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Company Recruitment Breakdown */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm print:border-none print:shadow-none print:p-0">
        <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Building2 className="w-5 h-5 text-brand-600" /> Enterprise Recruitment Activity
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 uppercase tracking-wider text-[11px] font-bold">
                <th className="py-3 px-4">Company Name</th>
                <th className="py-3 px-4">Industry</th>
                <th className="py-3 px-4">Drives Hosted</th>
                <th className="py-3 px-4">Applicants</th>
                <th className="py-3 px-4">Shortlisted</th>
                <th className="py-3 px-4">Selected Offers</th>
                <th className="py-3 px-4 text-right">Highest CTC</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {companyReport.map((c) => (
                <tr key={c.companyId} className="hover:bg-slate-50/50">
                  <td className="py-3 px-4 font-bold text-slate-900">{c.companyName}</td>
                  <td className="py-3 px-4 text-slate-600">{c.industry}</td>
                  <td className="py-3 px-4">{c.drivesCount}</td>
                  <td className="py-3 px-4 font-mono">{c.totalApplicants}</td>
                  <td className="py-3 px-4 text-amber-700 font-bold">{c.shortlisted}</td>
                  <td className="py-3 px-4 text-emerald-700 font-extrabold">{c.selected}</td>
                  <td className="py-3 px-4 text-right font-extrabold text-brand-700">
                    {c.highestPackage}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminReports;
