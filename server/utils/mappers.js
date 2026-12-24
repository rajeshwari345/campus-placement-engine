/**
 * Calculates dynamic profile completion percentage (0-100) for a student record.
 */
export const calculateProfileCompletion = (student) => {
  if (!student) return 0;
  let score = 0;

  // Personal Info (20%)
  if (student.name) score += 4;
  if (student.email) score += 4;
  if (student.phone) score += 4;
  if (student.gender) score += 4;
  if (student.date_of_birth || student.dateOfBirth) score += 4;

  // Academic Info (40%)
  if (student.student_id || student.studentId) score += 8;
  if (student.branch) score += 8;
  if (Number(student.cgpa) > 0) score += 8;
  if (Number(student.tenth_percentage ?? student.tenthPercentage) > 0) score += 8;
  const twelfth = Number(student.twelfth_percentage ?? student.twelfthPercentage) || 0;
  const diploma = Number(student.diploma_percentage ?? student.diplomaPercentage) || 0;
  if (twelfth > 0 || diploma > 0) score += 8;

  // Skills (15%)
  if (Array.isArray(student.skills) && student.skills.length > 0) score += 15;

  // Projects / Certifications (10%)
  const hasProjects = Array.isArray(student.projects) && student.projects.length > 0;
  const hasCerts = Array.isArray(student.certifications) && student.certifications.length > 0;
  if (hasProjects || hasCerts) score += 10;

  // Resume (15%)
  if (student.resume_path || student.resume_url || student.resumeUrl) score += 15;

  return Math.min(score, 100);
};

export const mapUser = (u) => {
  if (!u) return null;
  return {
    _id: u.id,
    id: u.id,
    clerkUserId: u.clerk_user_id || null,
    name: u.name,
    email: u.email,
    role: u.role,
    avatarUrl: u.avatar_url || '',
    createdAt: u.created_at,
    updatedAt: u.updated_at,
  };
};

export const mapStudent = (s, { signedResumeUrl } = {}) => {
  if (!s) return null;
  return {
    _id: s.id,
    id: s.id,
    userId: s.users ? mapUser(s.users) : s.user_id,
    studentId: s.student_id,
    name: s.name,
    email: s.email,
    phone: s.phone || '',
    dateOfBirth: s.date_of_birth || '',
    gender: s.gender || '',
    branch: s.branch,
    semester: Number(s.semester),
    cgpa: Number(s.cgpa),
    tenthPercentage: Number(s.tenth_percentage),
    twelfthPercentage: Number(s.twelfth_percentage),
    diplomaPercentage: Number(s.diploma_percentage),
    backlogs: Number(s.backlogs),
    skills: Array.isArray(s.skills) ? s.skills : [],
    projects: Array.isArray(s.projects) ? s.projects : [],
    certifications: Array.isArray(s.certifications) ? s.certifications : [],
    resumeUrl: signedResumeUrl ?? s.resume_url ?? '',
    resumePath: s.resume_path || '',
    placementStatus: s.placement_status,
    profileCompletion: calculateProfileCompletion(s),
    createdAt: s.created_at,
    updatedAt: s.updated_at,
  };
};

export const mapCompany = (c) => {
  if (!c) return null;
  return {
    _id: c.id,
    id: c.id,
    companyName: c.company_name,
    description: c.description || '',
    industry: c.industry,
    location: c.location,
    website: c.website || '',
    logoUrl: c.logo_url || '',
    logoPath: c.logo_path || '',
    contactPerson: c.contact_person || '',
    email: c.email,
    userId: c.user_id || null,
    createdAt: c.created_at,
    updatedAt: c.updated_at,
  };
};

export const mapJob = (j) => {
  if (!j) return null;
  return {
    _id: j.id,
    id: j.id,
    companyId: j.companies ? mapCompany(j.companies) : j.company_id,
    jobTitle: j.job_title,
    description: j.description,
    package: j.package_text,
    packageValue: Number(j.package_value),
    location: j.location,
    eligibility: {
      branches: Array.isArray(j.eligible_branches) ? j.eligible_branches : [],
      minCGPA: Number(j.min_cgpa),
      minTenth: Number(j.min_tenth),
      minTwelfth: Number(j.min_twelfth),
      maxBacklogs: Number(j.max_backlogs),
    },
    applicationDeadline: j.application_deadline,
    status: j.status,
    createdAt: j.created_at,
    updatedAt: j.updated_at,
  };
};

export const mapInterview = (i) => {
  if (!i) return null;
  return {
    _id: i.id,
    id: i.id,
    applicationId: i.applications ? mapApplication(i.applications) : i.application_id,
    roundName: i.round_name,
    roundNumber: Number(i.round_number),
    date: i.interview_date,
    status: i.status,
    remarks: i.remarks || '',
    createdAt: i.created_at,
    updatedAt: i.updated_at,
  };
};

export const mapApplication = (a) => {
  if (!a) return null;
  return {
    _id: a.id,
    id: a.id,
    studentId: a.students ? mapStudent(a.students) : a.student_id,
    jobId: a.jobs ? mapJob(a.jobs) : a.job_id,
    companyId: a.companies ? mapCompany(a.companies) : a.company_id,
    appliedAt: a.applied_at,
    status: a.status,
    currentRound: a.current_round,
    remarks: a.remarks || '',
    interviews: Array.isArray(a.interviews) ? a.interviews.map(mapInterview) : undefined,
    createdAt: a.created_at,
    updatedAt: a.updated_at,
  };
};

export const mapNotification = (n) => {
  if (!n) return null;
  return {
    _id: n.id,
    id: n.id,
    userId: n.user_id,
    title: n.title,
    message: n.message,
    type: n.type,
    isRead: Boolean(n.is_read),
    link: n.link || '',
    createdAt: n.created_at,
  };
};
