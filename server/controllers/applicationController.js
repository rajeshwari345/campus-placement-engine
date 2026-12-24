import { ensureSupabase, getSignedResumeUrl } from '../config/supabase.js';
import { checkEligibility } from '../services/eligibilityService.js';
import { createNotification } from '../services/notificationService.js';
import { mapApplication, mapInterview, mapJob, mapStudent } from '../utils/mappers.js';

/**
 * @desc    Apply for a placement drive (enforces status, deadline, duplicate, and eligibility rules)
 * @route   POST /api/applications
 * @access  Private (Student)
 */
export const applyForJob = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const { jobId } = req.body;

    const { data: studentRow, error: sErr } = await client
      .from('students')
      .select('*')
      .eq('user_id', req.user.id)
      .maybeSingle();

    if (sErr) throw sErr;
    if (!studentRow) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found. Please complete your profile first.',
      });
    }

    const { data: jobRow, error: jErr } = await client
      .from('jobs')
      .select('*, companies(*)')
      .eq('id', jobId)
      .maybeSingle();

    if (jErr) throw jErr;
    if (!jobRow) {
      return res.status(404).json({ success: false, message: 'Placement drive not found.' });
    }

    const job = mapJob(jobRow);
    const student = mapStudent(studentRow);

    if (job.status !== 'Open') {
      return res.status(400).json({
        success: false,
        message: 'This placement drive is no longer accepting applications.',
      });
    }

    if (new Date() > new Date(job.applicationDeadline)) {
      return res.status(400).json({
        success: false,
        message: 'Application deadline has passed for this drive.',
      });
    }

    const { data: existing } = await client
      .from('applications')
      .select('id')
      .eq('student_id', student.id)
      .eq('job_id', job.id)
      .maybeSingle();

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied for this placement drive.',
      });
    }

    const eligibilityResult = checkEligibility(student, job);
    if (!eligibilityResult.eligible) {
      return res.status(400).json({
        success: false,
        message: 'You are not eligible for this placement drive.',
        reasons: eligibilityResult.reasons,
        criteria: eligibilityResult.criteria,
      });
    }

    const { data: created, error: insErr } = await client
      .from('applications')
      .insert({
        student_id: student.id,
        job_id: job.id,
        company_id: job.companyId.id,
        status: 'Applied',
        current_round: 'Application Submitted',
        remarks: 'Application submitted successfully. Awaiting screening.',
      })
      .select('*, students(*), jobs(*), companies(*)')
      .single();

    if (insErr) throw insErr;

    await createNotification({
      userId: req.user.id,
      title: 'Application Submitted Successfully',
      message: `Your application for ${job.jobTitle} at ${job.companyId?.companyName} has been received.`,
      type: 'success',
      link: `/student/applications/${created.id}`,
    });

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully!',
      data: mapApplication(created),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all applications for the logged-in student
 * @route   GET /api/applications/student/me
 * @access  Private (Student)
 */
export const getMyApplications = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const { data: studentRow, error: sErr } = await client
      .from('students')
      .select('id')
      .eq('user_id', req.user.id)
      .maybeSingle();

    if (sErr) throw sErr;
    if (!studentRow) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const { data: appRows, error } = await client
      .from('applications')
      .select('*, jobs(*), companies(*), interviews(*)')
      .eq('student_id', studentRow.id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    const enriched = (appRows || []).map((row) => {
      const sortedInterviews = [...(row.interviews || [])].sort(
        (a, b) => a.round_number - b.round_number
      );
      return mapApplication({ ...row, interviews: sortedInterviews });
    });

    res.status(200).json({
      success: true,
      count: enriched.length,
      data: enriched,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all applications for a specific student
 * @route   GET /api/applications/student/:studentId
 * @access  Private
 */
export const getApplicationsByStudentId = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const { studentId } = req.params;

    const { data: studentRow } = await client
      .from('students')
      .select('id, user_id')
      .eq('id', studentId)
      .maybeSingle();

    if (!studentRow) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }
    if (req.user.role === 'student' && studentRow.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    const { data: appRows, error } = await client
      .from('applications')
      .select('*, jobs(*), companies(*), interviews(*)')
      .eq('student_id', studentId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.status(200).json({
      success: true,
      count: (appRows || []).length,
      data: (appRows || []).map(mapApplication),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all applications for a specific job
 * @route   GET /api/applications/job/:jobId
 * @access  Private (Admin / Company)
 */
export const getApplicationsByJobId = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const { data: appRows, error } = await client
      .from('applications')
      .select('*, students(*), jobs(*), companies(*), interviews(*)')
      .eq('job_id', req.params.jobId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.status(200).json({
      success: true,
      count: (appRows || []).length,
      data: (appRows || []).map(mapApplication),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all applications (Admin / Company) with search, filters & pagination
 * @route   GET /api/applications
 * @access  Private (Admin / Company)
 */
export const getAllApplications = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const { status, jobId, companyId, search, page = 1, limit = 50 } = req.query;

    let query = client
      .from('applications')
      .select('*, students(*), jobs(*), companies(*), interviews(*)')
      .order('created_at', { ascending: false });

    if (status && status !== 'ALL') query = query.eq('status', status);
    if (jobId && jobId !== 'ALL') query = query.eq('job_id', jobId);
    if (companyId && companyId !== 'ALL') query = query.eq('company_id', companyId);

    // Scope company users strictly to their own company's applications
    if (req.user.role === 'company') {
      const { data: companyRow } = await client
        .from('companies')
        .select('id')
        .eq('user_id', req.user.id)
        .maybeSingle();
      if (companyRow) {
        query = query.eq('company_id', companyRow.id);
      }
    }

    const { data: rows, error } = await query;
    if (error) throw error;

    let applications = (rows || []).map(mapApplication);

    if (search) {
      const term = search.toLowerCase();
      applications = applications.filter((app) => {
        const sName = app.studentId?.name?.toLowerCase() || '';
        const sRoll = app.studentId?.studentId?.toLowerCase() || '';
        const cName = app.companyId?.companyName?.toLowerCase() || '';
        const jTitle = app.jobId?.jobTitle?.toLowerCase() || '';
        return (
          sName.includes(term) ||
          sRoll.includes(term) ||
          cName.includes(term) ||
          jTitle.includes(term)
        );
      });
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 50);
    const total = applications.length;
    const paginated = applications.slice((pageNum - 1) * limitNum, pageNum * limitNum);

    res.status(200).json({
      success: true,
      data: paginated,
      pagination: {
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum) || 1,
        limit: limitNum,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single application details
 * @route   GET /api/applications/:id
 * @access  Private
 */
export const getApplicationById = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const { data: row, error } = await client
      .from('applications')
      .select('*, students(*), jobs(*), companies(*), interviews(*)')
      .eq('id', req.params.id)
      .maybeSingle();

    if (error) throw error;
    if (!row) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    if (req.user.role === 'student' && row.students?.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    const sortedInterviews = [...(row.interviews || [])]
      .sort((a, b) => a.round_number - b.round_number)
      .map(mapInterview);

    const mapped = mapApplication(row);
    mapped.interviews = sortedInterviews;

    if (row.students?.resume_path) {
      mapped.studentId.resumeUrl = await getSignedResumeUrl(
        row.students.resume_path,
        row.students.resume_url
      );
    }

    res.status(200).json({
      success: true,
      data: mapped,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update application status (Shortlisted, Rejected, Selected)
 * @route   PUT /api/applications/:id
 * @access  Private (Admin / Company)
 */
export const updateApplicationStatus = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const { status, remarks, currentRound } = req.body;

    const updatePayload = {};
    if (status) updatePayload.status = status;
    if (remarks !== undefined) updatePayload.remarks = remarks;
    if (currentRound) updatePayload.current_round = currentRound;

    const { data: updated, error } = await client
      .from('applications')
      .update(updatePayload)
      .eq('id', req.params.id)
      .select('*, students(*), jobs(*), companies(*)')
      .maybeSingle();

    if (error) throw error;
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    // Mark student as Placed on selection
    if (status === 'Selected' && updated.student_id) {
      await client
        .from('students')
        .update({ placement_status: 'Placed' })
        .eq('id', updated.student_id);
    }

    if (updated.students?.user_id) {
      let notifyTitle = `Application Status Update: ${updated.jobs?.job_title || 'Drive'}`;
      let notifyType = 'info';

      if (status === 'Shortlisted') {
        notifyTitle = `Shortlisted for ${updated.companies?.company_name}!`;
        notifyType = 'success';
      } else if (status === 'Selected') {
        notifyTitle = `Congratulations! Selected at ${updated.companies?.company_name}`;
        notifyType = 'success';
      } else if (status === 'Rejected') {
        notifyTitle = `Update regarding ${updated.companies?.company_name} application`;
        notifyType = 'warning';
      }

      await createNotification({
        userId: updated.students.user_id,
        title: notifyTitle,
        message: remarks || `Your application status is now "${status}".`,
        type: notifyType,
        link: `/student/applications/${updated.id}`,
      });
    }

    res.status(200).json({
      success: true,
      message: `Application marked as ${updated.status}`,
      data: mapApplication(updated),
    });
  } catch (error) {
    next(error);
  }
};
