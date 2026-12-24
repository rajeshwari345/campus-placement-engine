import { ensureSupabase } from '../config/supabase.js';
import { mapJob, mapStudent } from '../utils/mappers.js';

/**
 * Core Automatic Eligibility Filtering Engine
 * Evaluates a student's academic metrics against placement drive criteria.
 * Works with either mapped camelCase objects or raw Postgres rows.
 */
export const checkEligibility = (student, job) => {
  if (!student || !job) {
    return {
      eligible: false,
      reasons: ['Incomplete student or job eligibility information.'],
      criteria: {},
    };
  }

  const mappedJob = job.eligibility ? job : mapJob(job);
  const mappedStudent = student.tenthPercentage !== undefined ? student : mapStudent(student);
  const req = mappedJob.eligibility || {};

  const reasons = [];

  // 1. Branch Validation
  const allowedBranches = (req.branches || []).map((b) => b.trim().toUpperCase());
  const studentBranch = (mappedStudent.branch || '').trim().toUpperCase();
  const branchPassed = allowedBranches.length === 0 || allowedBranches.includes(studentBranch);
  if (!branchPassed) {
    reasons.push(
      `Eligible branches: ${allowedBranches.join(', ')} (Your branch: ${studentBranch || 'Not specified'})`
    );
  }

  // 2. CGPA Validation
  const studentCGPA = Number(mappedStudent.cgpa) || 0;
  const minCGPA = Number(req.minCGPA) || 0;
  const cgpaPassed = studentCGPA >= minCGPA;
  if (!cgpaPassed) {
    reasons.push(
      `Minimum CGPA required: ${minCGPA.toFixed(2)} (Your CGPA: ${studentCGPA.toFixed(2)})`
    );
  }

  // 3. 10th Percentage Validation
  const studentTenth = Number(mappedStudent.tenthPercentage) || 0;
  const minTenth = Number(req.minTenth) || 0;
  const tenthPassed = studentTenth >= minTenth;
  if (!tenthPassed) {
    reasons.push(
      `Minimum 10th standard percentage: ${minTenth}% (Your score: ${studentTenth}%)`
    );
  }

  // 4. 12th / Diploma Percentage Validation
  const studentTwelfth = Number(mappedStudent.twelfthPercentage) || 0;
  const studentDiploma = Number(mappedStudent.diplomaPercentage) || 0;
  const effectiveHigherSecondary = Math.max(studentTwelfth, studentDiploma);
  const minTwelfth = Number(req.minTwelfth) || 0;
  const twelfthPassed = effectiveHigherSecondary >= minTwelfth;
  if (!twelfthPassed) {
    reasons.push(
      `Minimum 12th/Diploma percentage: ${minTwelfth}% (Your score: ${effectiveHigherSecondary}%)`
    );
  }

  // 5. Backlogs Validation
  const studentBacklogs = Number(mappedStudent.backlogs) || 0;
  const maxBacklogs = Number(req.maxBacklogs ?? 0);
  const backlogsPassed = studentBacklogs <= maxBacklogs;
  if (!backlogsPassed) {
    reasons.push(
      `Maximum active backlogs allowed: ${maxBacklogs} (You currently have: ${studentBacklogs})`
    );
  }

  const eligible = branchPassed && cgpaPassed && tenthPassed && twelfthPassed && backlogsPassed;

  return {
    eligible,
    reasons,
    criteria: {
      branch: {
        passed: branchPassed,
        required: allowedBranches,
        actual: studentBranch,
      },
      cgpa: {
        passed: cgpaPassed,
        required: minCGPA,
        actual: studentCGPA,
      },
      tenth: {
        passed: tenthPassed,
        required: minTenth,
        actual: studentTenth,
      },
      twelfth: {
        passed: twelfthPassed,
        required: minTwelfth,
        actual: effectiveHigherSecondary,
      },
      backlogs: {
        passed: backlogsPassed,
        maxAllowed: maxBacklogs,
        actual: studentBacklogs,
      },
    },
  };
};

/**
 * Automatically identifies all students eligible for a specific placement drive.
 */
export const getEligibleStudentsForJob = async (jobId) => {
  const client = ensureSupabase();

  const { data: jobRow, error: jobErr } = await client
    .from('jobs')
    .select('*, companies(*)')
    .eq('id', jobId)
    .maybeSingle();

  if (jobErr) throw jobErr;
  if (!jobRow) {
    const err = new Error('Placement drive not found');
    err.statusCode = 404;
    throw err;
  }

  const { data: studentRows, error: studentErr } = await client
    .from('students')
    .select('*')
    .order('cgpa', { ascending: false });

  if (studentErr) throw studentErr;

  const job = mapJob(jobRow);
  const eligibleStudents = [];

  for (const row of studentRows || []) {
    const student = mapStudent(row);
    const evaluation = checkEligibility(student, job);
    if (evaluation.eligible) {
      eligibleStudents.push({ student, evaluation });
    }
  }

  return {
    job,
    totalEligible: eligibleStudents.length,
    eligibleStudents,
  };
};

/**
 * Finds all active placement drives for which a student is eligible.
 */
export const getRecommendedJobsForStudent = async (studentId) => {
  const client = ensureSupabase();

  const { data: studentRow, error: sErr } = await client
    .from('students')
    .select('*')
    .eq('id', studentId)
    .maybeSingle();

  if (sErr) throw sErr;
  if (!studentRow) {
    const err = new Error('Student profile not found');
    err.statusCode = 404;
    throw err;
  }

  const { data: jobRows, error: jErr } = await client
    .from('jobs')
    .select('*, companies(*)')
    .eq('status', 'Open')
    .gte('application_deadline', new Date().toISOString())
    .order('package_value', { ascending: false });

  if (jErr) throw jErr;

  const student = mapStudent(studentRow);
  const recommendedJobs = [];

  for (const row of jobRows || []) {
    const job = mapJob(row);
    const evaluation = checkEligibility(student, job);
    if (evaluation.eligible) {
      recommendedJobs.push({
        job,
        evaluation,
        recommendationReason: `Matches all criteria (≥ ${job.eligibility.minCGPA} CGPA, ${job.eligibility.branches.join(', ')})`,
      });
    }
  }

  return recommendedJobs;
};
