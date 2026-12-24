import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  User,
  GraduationCap,
  Wrench,
  FolderGit2,
  Award,
  FileText,
  UploadCloud,
  CheckCircle2,
  Trash2,
  Plus,
  Save,
  Download,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';

const StudentProfile = () => {
  const { user, updateProfileState } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);

  // Student Profile State
  const [student, setStudent] = useState(null);
  const [newSkill, setNewSkill] = useState('');

  // Modals / forms for Projects & Certifications
  const [projectForm, setProjectForm] = useState({ title: '', description: '', technologies: '' });
  const [certForm, setCertForm] = useState({ name: '', organization: '', issueDate: '' });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await api.get('/students/profile/me');
      if (res.data.success) {
        setStudent(res.data.data);
      }
    } catch (err) {
      toast.error('Failed to load profile data.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setStudent((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await api.put(`/students/${student._id}`, student);
      if (res.data.success) {
        setStudent(res.data.data);
        updateProfileState(res.data.data);
        toast.success('Profile updated successfully!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error updating profile');
    } finally {
      setSaving(false);
    }
  };

  // Add / Remove Skill
  const handleAddSkill = () => {
    if (!newSkill.trim()) return;
    if (student.skills?.includes(newSkill.trim())) {
      toast.error('Skill already exists.');
      return;
    }
    const updatedSkills = [...(student.skills || []), newSkill.trim()];
    setStudent({ ...student, skills: updatedSkills });
    setNewSkill('');
  };

  const handleRemoveSkill = (skillToRemove) => {
    const updatedSkills = student.skills.filter((s) => s !== skillToRemove);
    setStudent({ ...student, skills: updatedSkills });
  };

  // Add / Remove Project
  const handleAddProject = () => {
    if (!projectForm.title || !projectForm.description) {
      toast.error('Please enter project title and description.');
      return;
    }
    const techArray = projectForm.technologies
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const newProject = {
      title: projectForm.title,
      description: projectForm.description,
      technologies: techArray,
    };

    setStudent({ ...student, projects: [...(student.projects || []), newProject] });
    setProjectForm({ title: '', description: '', technologies: '' });
  };

  const handleRemoveProject = (index) => {
    const updated = student.projects.filter((_, i) => i !== index);
    setStudent({ ...student, projects: updated });
  };

  // Add / Remove Certification
  const handleAddCert = () => {
    if (!certForm.name || !certForm.organization) {
      toast.error('Please enter certification name and organization.');
      return;
    }
    const newCert = {
      name: certForm.name,
      organization: certForm.organization,
      issueDate: certForm.issueDate || undefined,
    };
    setStudent({ ...student, certifications: [...(student.certifications || []), newCert] });
    setCertForm({ name: '', organization: '', issueDate: '' });
  };

  const handleRemoveCert = (index) => {
    const updated = student.certifications.filter((_, i) => i !== index);
    setStudent({ ...student, certifications: updated });
  };

  // Resume Upload (Multer -> Supabase Storage private bucket)
  const handleResumeFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      toast.error('Only PDF files are supported for resume upload!');
      return;
    }

    const formData = new FormData();
    formData.append('resume', file);

    try {
      setUploadingResume(true);
      const res = await api.post(`/students/${student._id}/resume`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data.success) {
        setStudent((prev) => ({
          ...prev,
          resumeUrl: res.data.data.resumeUrl,
          profileCompletion: res.data.data.profileCompletion,
        }));
        updateProfileState({
          ...student,
          resumeUrl: res.data.data.resumeUrl,
          profileCompletion: res.data.data.profileCompletion,
        });
        toast.success('Resume uploaded securely to Supabase Storage!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Resume upload failed');
    } finally {
      setUploadingResume(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading your student profile..." />;
  }

  const completion = student?.profileCompletion || 0;

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      {/* Header with Dynamic Profile Completion Meter */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <span className="text-xs font-bold text-brand-600 uppercase tracking-widest bg-brand-50 px-3 py-1 rounded-full">
            Candidate Dossier
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
            {student?.name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Roll / Student ID: <strong className="text-slate-800">{student?.studentId}</strong> • {student?.branch} Engineering
          </p>
        </div>

        {/* Completion Progress Gauge */}
        <div className="w-full md:w-64 p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100 flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-brand-600" /> Profile Completion
            </span>
            <span className="text-sm font-extrabold text-brand-600">{completion}%</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
            <div
              className="bg-brand-600 h-2 rounded-full transition-all duration-500"
              style={{ width: `${completion}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-500 mt-2">
            {completion === 100
              ? 'Excellent! Profile is 100% complete for eligibility filtering.'
              : 'Add missing academic details or resume to reach 100%.'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSaveProfile} className="space-y-8">
        {/* Section 1: Personal Details */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Personal Information</h2>
              <p className="text-xs text-slate-500">Contact and identity details</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                name="name"
                value={student?.name || ''}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                disabled
                value={student?.email || ''}
                className="w-full px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm text-slate-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Phone Number
              </label>
              <input
                type="tel"
                name="phone"
                value={student?.phone || ''}
                onChange={handleInputChange}
                placeholder="+91 9876543210"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Date of Birth
              </label>
              <input
                type="date"
                name="dateOfBirth"
                value={student?.dateOfBirth ? student.dateOfBirth.slice(0, 10) : ''}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Gender
              </label>
              <select
                name="gender"
                value={student?.gender || ''}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 2: Academic Details (Used for Automatic Eligibility Engine) */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm relative">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Academic Metrics & Criteria</h2>
                <p className="text-xs text-slate-500">
                  Input precisely as recorded in university records; checked by eligibility engine.
                </p>
              </div>
            </div>
            <span className="text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200 px-3 py-1 rounded-full">
              Eligibility Engine Source
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Branch / Discipline
              </label>
              <select
                name="branch"
                value={student?.branch || 'CSE'}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 font-bold text-slate-800"
              >
                <option value="CSE">CSE (Computer Science)</option>
                <option value="ISE">ISE (Information Science)</option>
                <option value="ECE">ECE (Electronics & Comm)</option>
                <option value="ME">ME (Mechanical)</option>
                <option value="CIVIL">CIVIL (Civil)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Current Semester
              </label>
              <select
                name="semester"
                value={student?.semester || 7}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                  <option key={s} value={s}>Semester {s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Cumulative CGPA (0 - 10)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="10"
                name="cgpa"
                value={student?.cgpa ?? 0}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Active Backlogs
              </label>
              <input
                type="number"
                min="0"
                name="backlogs"
                value={student?.backlogs ?? 0}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                10th Standard Percentage (%)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="100"
                name="tenthPercentage"
                value={student?.tenthPercentage ?? 0}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                12th Standard Percentage (%)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="100"
                name="twelfthPercentage"
                value={student?.twelfthPercentage ?? 0}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Diploma Percentage (%)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="100"
                name="diplomaPercentage"
                value={student?.diplomaPercentage ?? 0}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Placement Status
              </label>
              <input
                type="text"
                disabled
                value={student?.placementStatus || 'Not Placed'}
                className="w-full px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Technical Skills */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 rounded-xl bg-sky-50 text-sky-600">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Technical Skills</h2>
              <p className="text-xs text-slate-500">Core competencies and developer toolchain</p>
            </div>
          </div>

          <div className="flex gap-2 max-w-md mb-4">
            <input
              type="text"
              placeholder="e.g. Python, Docker, AWS, React"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddSkill();
                }
              }}
              className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
            <button
              type="button"
              onClick={handleAddSkill}
              className="px-4 py-2 bg-brand-600 text-white rounded-xl text-xs font-bold flex items-center gap-1 hover:bg-brand-700"
            >
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {(student?.skills || []).map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-semibold group hover:bg-rose-50 hover:text-rose-700 transition"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(skill)}
                  className="text-slate-400 group-hover:text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Section 4: Projects */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
              <FolderGit2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Featured Projects</h2>
              <p className="text-xs text-slate-500">Key capstone and software deliverables</p>
            </div>
          </div>

          <div className="space-y-4 mb-6">
            {(student?.projects || []).map((project, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 flex justify-between gap-4">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{project.title}</h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{project.description}</p>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {(project.technologies || []).map((t, i) => (
                      <span key={i} className="text-[10px] bg-white border border-slate-200 text-slate-700 px-2 py-0.5 rounded">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveProject(idx)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 h-fit"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Add Project Form */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-dashed border-slate-200 space-y-3">
            <h4 className="text-xs font-bold text-slate-700 uppercase">Add New Project</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Project Title"
                value={projectForm.title}
                onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                className="px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
              <input
                type="text"
                placeholder="Technologies (comma separated e.g. Node, React, AWS)"
                value={projectForm.technologies}
                onChange={(e) => setProjectForm({ ...projectForm, technologies: e.target.value })}
                className="px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
            <textarea
              placeholder="Brief description of architecture and functionality"
              rows={2}
              value={projectForm.description}
              onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
              className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
            <button
              type="button"
              onClick={handleAddProject}
              className="px-4 py-2 bg-slate-900 hover:bg-black text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Append Project
            </button>
          </div>
        </div>

        {/* Section 5: Certifications */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Industry Certifications</h2>
              <p className="text-xs text-slate-500">Verified credentials from AWS, Microsoft, Oracle, etc.</p>
            </div>
          </div>

          <div className="space-y-3 mb-6">
            {(student?.certifications || []).map((cert, idx) => (
              <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{cert.name}</h4>
                  <p className="text-xs text-slate-500">
                    Issued by: <strong>{cert.organization}</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveCert(idx)}
                  className="p-1.5 text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Add Cert Form */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-dashed border-slate-200 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Certification Title"
              value={certForm.name}
              onChange={(e) => setCertForm({ ...certForm, name: e.target.value })}
              className="flex-1 px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
            <input
              type="text"
              placeholder="Issuing Organization"
              value={certForm.organization}
              onChange={(e) => setCertForm({ ...certForm, organization: e.target.value })}
              className="flex-1 px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
            <button
              type="button"
              onClick={handleAddCert}
              className="px-4 py-2 bg-slate-900 hover:bg-black text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Add Cert
            </button>
          </div>
        </div>

        {/* Section 6: Supabase Storage Resume Upload */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Resume Management (Supabase Storage)</h2>
              <p className="text-xs text-slate-500">
                Upload your official PDF resume. Stored securely in a private Supabase Storage bucket with signed download URLs.
              </p>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-slate-50 border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-center">
            <UploadCloud className="w-10 h-10 text-brand-600 mb-2" />
            <h4 className="font-bold text-sm text-slate-800">
              {student?.resumeUrl ? 'Update Existing PDF Resume' : 'Upload Resume PDF'}
            </h4>
            <p className="text-xs text-slate-500 max-w-sm mt-1 mb-4">
              Only PDF format is accepted (max 10MB). Stored in Supabase Storage and linked to your profile record.
            </p>

            <label className="cursor-pointer px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-xs shadow-md shadow-brand-500/20 transition flex items-center gap-2">
              <span>{uploadingResume ? 'Uploading to Supabase Storage...' : 'Choose PDF File'}</span>
              <input
                type="file"
                accept="application/pdf"
                disabled={uploadingResume}
                onChange={handleResumeFileChange}
                className="hidden"
              />
            </label>

            {student?.resumeUrl && (
              <div className="mt-5 p-3 rounded-xl bg-white border border-slate-200 flex items-center gap-4 text-xs">
                <div className="flex items-center gap-2 text-emerald-600 font-bold">
                  <CheckCircle2 className="w-4 h-4" /> Resume Available on Cloud
                </div>
                <a
                  href={student.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-600 hover:text-brand-800 font-bold flex items-center gap-1"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Preview / Download
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Sticky Save Action */}
        <div className="flex items-center justify-end gap-4 pt-4 border-t border-slate-200">
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-3.5 bg-brand-600 hover:bg-brand-700 disabled:bg-brand-400 text-white font-bold rounded-xl shadow-lg shadow-brand-500/20 transition flex items-center gap-2 text-sm"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving Changes...' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default StudentProfile;
