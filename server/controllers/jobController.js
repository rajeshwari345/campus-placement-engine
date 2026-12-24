import { ensureSupabase } from '../config/supabase.js';
import {
  checkEligibility,
  getEligibleStudentsForJob,
  getRecommendedJobsForStudent,
} from '../services/eligibilityService.js';
import { createNotification } from '../services/notificationService.js';
import { mapApplication, mapJob, mapStudent } from '../utils/mappers.js';

const extractPackageNumber = (pkgText, explicitVal) => {
  if (explicitVal !== undefined && explicitVal !== null && explicitVal !== '') {
    return Number(explicitVal) || 0;
  }
  const match = String(pkgText || '').match(/(\d+(\.\d+)?)/);
  return match ? parseFloat(match[1]) : 0;
};

/**
 * @desc    Get all placement drives
 * @route   GET /api/jobs
 * @access  Public / Optional Auth
 */
export const getAllJobs = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const { search, branch, status, location, packageMin } = req.query;

    let query = client
      .from('jobs')
      .select('*, companies(*)')
      .order('created_at', { ascending: false });

    if (status && status !== 'ALL') {
      query = query.eq('status', status);
    } else if (!req.user || req.user.role === 'student') {
      query = query.eq('status', 'Open');
    }

    if (search) {
      const safe = search.replace(/[%_,()]/g, '').trim();
      if (safe) {
        query = query.or(
          `job_title.ilike.%${safe}%,description.ilike.%${safe}%,location.ilike.%${safe}%`
        );
      }
    }

    if (branch && branch !== 'ALL') {
      query = query.contains('eligible_branches', [branch.toUpperCase()]);
    }

    if (location && location !== 'ALL') {
      query = query.ilike('location', `%${location}%`);
    }

    if (packageMin) {
      query = query.gte('package_value', Number(packageMin));
    }

    const { data: jobRows, error } = await query;
    if (error) throw error;

    let student = null;
    let appliedJobIds = new Set();

    if (req.user && req.user.role === 'student') {
      const { data: studentRow } = await client
        .from('students')
        .select('*')
        .eq('user_id', req.user.id)
        .maybeSingle();

      if (studentRow) {
        student = mapStudent(studentRow);
        const { data: studentApps } = await client
          .from('applications')
          .select('job_id')
          .eq('student_id', student.id);
        appliedJobIds = new Set((studentApps || []).map((a) => a.job_id));
      }
    }

    const jobs = (jobRows || []).map((row) => {
      const jobObj = mapJob(row);
      if (student) {
        const evalResult = checkEligibility(student, jobObj);
        jobObj.isEligible = evalResult.eligible;
        jobObj.eligibilityEvaluation = evalResult;
        jobObj.hasApplied = appliedJobIds.has(jobObj.id);
      }
      return jobObj;
    });

    res.status(200).json({
      success: true,
      count: jobs.length,
      data: jobs,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single job by ID with detailed eligibility breakdown
 * @route   GET /api/jobs/:id
 * @access  Public / Optional Auth
 */
export const getJobById = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const { data: row, error } = await client
      .from('jobs')
      .select('*, companies(*)')
      .eq('id', req.params.id)
      .maybeSingle();

    if (error) throw error;
    if (!row) {
      return res.status(404).json({ success: false, message: 'Placement drive not found' });
    }

    const jobObj = mapJob(row);

    if (req.user && req.user.role === 'student') {
      const { data: studentRow } = await client
        .from('students')
        .select('*')
        .eq('user_id', req.user.id)
        .maybeSingle();

      if (studentRow) {
        const student = mapStudent(studentRow);
        const evaluation = checkEligibility(student, jobObj);
        const { data: appRow } = await client
          .from('applications')
          .select('*')
          .eq('student_id', student.id)
          .eq('job_id', jobObj.id)
          .maybeSingle();

        jobObj.studentEvaluation = evaluation;
        jobObj.hasApplied = Boolean(appRow);
        jobObj.application = mapApplication(appRow);
      }
    }

    res.status(200).json({
      success: true,
      data: jobObj,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create new placement drive & notify all eligible students
 * @route   POST /api/jobs
 * @access  Private (Admin)
 */
export const createJob = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const {
      companyId,
      jobTitle,
      description,
      package: ctcPackage,
      packageValue,
      location,
      eligibility = {},
      applicationDeadline,
      status = 'Open',
    } = req.body;

    const parsedPackageValue = extractPackageNumber(ctcPackage, packageValue);
    const branches = Array.isArray(eligibility.branches)
      ? eligibility.branches.map((b) => String(b).trim().toUpperCase())
      : ['CSE', 'ISE', 'ECE'];

    const { data: created, error } = await client
      .from('jobs')
      .insert({
        company_id: companyId,
        job_title: jobTitle,
        description,
        package_text: ctcPackage,
        package_value: parsedPackageValue,
        location,
        eligible_branches: branches,
        min_cgpa: Number(eligibility.minCGPA ?? 6.0),
        min_tenth: Number(eligibility.minTenth ?? 60),
        min_twelfth: Number(eligibility.minTwelfth ?? 60),
        max_backlogs: Number(eligibility.maxBacklogs ?? 0),
        application_deadline: new Date(applicationDeadline).toISOString(),
        status,
      })
      .select('*, companies(*)')
      .single();

    if (error) throw error;
    const populatedJob = mapJob(created);

    // Notify eligible students asynchronously
    (async () => {
      try {
        const { data: allStudents } = await client.from('students').select('*');
        for (const row of allStudents || []) {
          const student = mapStudent(row);
          const evalResult = checkEligibility(student, populatedJob);
          if (evalResult.eligible) {
            await createNotification({
              userId: row.user_id,
              title: `New Drive: ${populatedJob.companyId?.companyName || 'Recruiter'}`,
              message: `You are eligible for "${jobTitle}" offering ${ctcPackage}. Apply before ${new Date(
                applicationDeadline
              ).toLocaleDateString()}.`,
              type: 'job',
              link: `/student/jobs/${populatedJob.id}`,
            });
          }
        }
      } catch (notifyErr) {
        console.error('Error notifying eligible students:', notifyErr.message);
      }
    })();

    res.status(201).json({
      success: true,
      message: 'Placement drive created and eligible students notified',
      data: populatedJob,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update placement drive
 * @route   PUT /api/jobs/:id
 * @access  Private (Admin)
 */
export const updateJob = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const body = req.body;
    const updatePayload = {};

    if (body.companyId !== undefined) updatePayload.company_id = body.companyId;
    if (body.jobTitle !== undefined) updatePayload.job_title = body.jobTitle;
    if (body.description !== undefined) updatePayload.description = body.description;
    if (body.package !== undefined) {
      updatePayload.package_text = body.package;
      updatePayload.package_value = extractPackageNumber(body.package, body.packageValue);
    } else if (body.packageValue !== undefined) {
      updatePayload.package_value = Number(body.packageValue);
    }
    if (body.location !== undefined) updatePayload.location = body.location;
    if (body.applicationDeadline !== undefined) {
      updatePayload.application_deadline = new Date(body.applicationDeadline).toISOString();
    }
    if (body.status !== undefined) updatePayload.status = body.status;
    if (body.eligibility) {
      if (Array.isArray(body.eligibility.branches)) {
        updatePayload.eligible_branches = body.eligibility.branches.map((b) =>
          String(b).trim().toUpperCase()
        );
      }
      if (body.eligibility.minCGPA !== undefined) updatePayload.min_cgpa = Number(body.eligibility.minCGPA);
      if (body.eligibility.minTenth !== undefined) updatePayload.min_tenth = Number(body.eligibility.minTenth);
      if (body.eligibility.minTwelfth !== undefined) updatePayload.min_twelfth = Number(body.eligibility.minTwelfth);
      if (body.eligibility.maxBacklogs !== undefined) updatePayload.max_backlogs = Number(body.eligibility.maxBacklogs);
    }

    const { data, error } = await client
      .from('jobs')
      .update(updatePayload)
      .eq('id', req.params.id)
      .select('*, companies(*)')
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      return res.status(404).json({ success: false, message: 'Placement drive not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Placement drive updated successfully',
      data: mapJob(data),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete placement drive
 * @route   DELETE /api/jobs/:id
 * @access  Private (Admin)
 */
export const deleteJob = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const { data, error } = await client
      .from('jobs')
      .delete()
      .eq('id', req.params.id)
      .select('id')
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      return res.status(404).json({ success: false, message: 'Placement drive not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Placement drive and associated applications removed.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Check eligibility for a specific student against a job
 * @route   GET /api/jobs/:jobId/check-eligibility/:studentId
 * @access  Private
 */
export const checkJobEligibility = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const { jobId, studentId } = req.params;

    const [{ data: jobRow, error: jErr }, { data: studentRow, error: sErr }] = await Promise.all([
      client.from('jobs').select('*, companies(*)').eq('id', jobId).maybeSingle(),
      client.from('students').select('*').eq('id', studentId).maybeSingle(),
    ]);

    if (jErr) throw jErr;
    if (sErr) throw sErr;
    if (!jobRow) {
      return res.status(404).json({ success: false, message: 'Placement drive not found' });
    }
    if (!studentRow) {
      return res.status(404).json({ success: false, message: 'Student record not found' });
    }

    const job = mapJob(jobRow);
    const student = mapStudent(studentRow);
    const result = checkEligibility(student, job);

    res.status(200).json({
      success: true,
      data: {
        job: {
          _id: job.id,
          jobTitle: job.jobTitle,
          company: job.companyId?.companyName,
          package: job.package,
          eligibility: job.eligibility,
        },
        student: {
          _id: student.id,
          name: student.name,
          studentId: student.studentId,
          branch: student.branch,
          cgpa: student.cgpa,
          backlogs: student.backlogs,
        },
        ...result,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all eligible students for a placement drive
 * @route   GET /api/jobs/:jobId/eligible-students
 * @access  Private (Admin / Company)
 */
export const getEligibleStudentsList = async (req, res, next) => {
  try {
    const result = await getEligibleStudentsForJob(req.params.jobId);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get recommended placement drives for logged-in student
 * @route   GET /api/jobs/recommended/me
 * @access  Private (Student)
 */
export const getRecommendedJobs = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const { data: studentRow, error } = await client
      .from('students')
      .select('id')
      .eq('user_id', req.user.id)
      .maybeSingle();

    if (error) throw error;
    if (!studentRow) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const recommended = await getRecommendedJobsForStudent(studentRow.id);

    res.status(200).json({
      success: true,
      count: recommended.length,
      data: recommended,
    });
  } catch (error) {
    next(error);
  }
};
