import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  UserCheck,
  Building2,
  Briefcase,
  FileCheck2,
  CalendarClock,
  BarChart3,
  Bell,
  Award,
  FileText,
  Sparkles,
} from 'lucide-react';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, profile } = useAuth();

  const getNavLinks = () => {
    if (!user) return [];

    if (user.role === 'admin') {
      return [
        { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
        { name: 'Students Directory', path: '/admin/students', icon: UserCheck },
        { name: 'Companies', path: '/admin/companies', icon: Building2 },
        { name: 'Placement Drives', path: '/admin/jobs', icon: Briefcase },
        { name: 'Applications', path: '/admin/applications', icon: FileCheck2 },
        { name: 'Interviews & Rounds', path: '/admin/interviews', icon: CalendarClock },
        { name: 'Placement Reports', path: '/admin/reports', icon: BarChart3 },
      ];
    }

    if (user.role === 'company') {
      return [
        { name: 'Dashboard', path: '/company/dashboard', icon: LayoutDashboard },
        { name: 'Our Drives', path: '/company/jobs', icon: Briefcase },
        { name: 'Applications', path: '/company/applications', icon: FileCheck2 },
      ];
    }

    // Student Links
    return [
      { name: 'Overview', path: '/student/dashboard', icon: LayoutDashboard },
      { name: 'My Profile', path: '/student/profile', icon: UserCheck },
      { name: 'Placement Drives', path: '/student/jobs', icon: Briefcase },
      { name: 'My Applications', path: '/student/applications', icon: FileCheck2 },
      { name: 'Interview Schedule', path: '/student/interviews', icon: CalendarClock },
      { name: 'Placement Status', path: '/student/placement-status', icon: Award },
      { name: 'Notifications', path: '/student/notifications', icon: Bell },
    ];
  };

  const navLinks = getNavLinks();

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-30 lg:hidden"
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed top-16 bottom-0 left-0 w-64 bg-white border-r border-slate-100 z-30 flex flex-col justify-between transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4 space-y-1 overflow-y-auto">
          <div className="px-3 py-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            {user?.role === 'admin' ? 'Administration' : user?.role === 'company' ? 'Recruiter' : 'Student Portal'}
          </div>

          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.path}
                to={link.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                    isActive
                      ? 'bg-brand-50 text-brand-700 font-bold shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`
                }
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span>{link.name}</span>
              </NavLink>
            );
          })}
        </div>

        {/* Student Quick Completion Widget in Sidebar */}
        {user?.role === 'student' && profile && (
          <div className="p-4 m-4 rounded-2xl bg-gradient-to-br from-indigo-50/80 to-brand-50/50 border border-brand-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-brand-900 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-brand-600" /> Profile Status
              </span>
              <span className="text-xs font-extrabold text-brand-600">
                {profile.profileCompletion || 0}%
              </span>
            </div>
            <div className="w-full bg-white rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-brand-600 h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${profile.profileCompletion || 0}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500 mt-2">
              {profile.profileCompletion >= 80
                ? 'Profile is ready for campus recruitment drives.'
                : 'Complete profile to maximize eligibility.'}
            </p>
          </div>
        )}
      </aside>
    </>
  );
};

export default Sidebar;
