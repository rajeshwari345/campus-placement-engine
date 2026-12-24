import {
  deleteFromStorage,
  ensureSupabase,
  getSignedResumeUrl,
  uploadToStorage,
} from '../config/supabase.js';
import { mapStudent } from '../utils/mappers.js';

/**
 * @desc    Get all students (with search, branch/semester/CGPA/status filters & pagination)
 * @route   GET /api/students
 * @access  Private (Admin / Company)
 */
export const getAllStudents = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const {
      search,
      branch,
      semester,
      minCGPA,
      placementStatus,
      page = 1,
      limit = 10,
      sortBy = 'created_at',
      order = 'desc',
    } = req.query;

    const allowedSortColumns = {
      createdAt: 'created_at',
      created_at: 'created_at',
      name: 'name',
      cgpa: 'cgpa',
      studentId: 'student_id',
      branch: 'branch',
    };
    const sortColumn = allowedSortColumns[sortBy] || 'created_at';

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const from = (pageNum - 1) * limitNum;
    const to = from + limitNum - 1;

    let query = client.from('students').select('*', { count: 'exact' });

    if (search) {
      const safe = search.replace(/[%_,()]/g, '').trim();
      if (safe) {
        query = query.or(
          `name.ilike.%${safe}%,student_id.ilike.%${safe}%,email.ilike.%${safe}%`
        );
      }
    }

    if (branch && branch !== 'ALL') {
      query = query.eq('branch', branch.toUpperCase());
    }

    if (semester && semester !== 'ALL') {
      query = query.eq('semester', Number(semester));
    }

    if (minCGPA !== undefined && minCGPA !== '') {
      query = query.gte('cgpa', Number(minCGPA));
    }

    if (placementStatus && placementStatus !== 'ALL') {
      query = query.eq('placement_status', placementStatus);
    }

    const { data, count, error } = await query
      .order(sortColumn, { ascending: order === 'asc' })
      .range(from, to);

    if (error) throw error;

    const mapped = await Promise.all(
      (data || []).map(async (row) => {
        const signedResumeUrl = await getSignedResumeUrl(row.resume_path, row.resume_url);
        return mapStudent(row, { signedResumeUrl });
      })
    );

    const total = count || 0;
    res.status(200).json({
      success: true,
      data: mapped,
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
 * @desc    Get currently logged-in student's own profile
 * @route   GET /api/students/profile/me
 * @access  Private (Student)
 */
export const getMyProfile = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const { data: row, error } = await client
      .from('students')
      .select('*')
      .eq('user_id', req.user.id)
      .maybeSingle();

    if (error) throw error;
    if (!row) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found for this user.',
      });
    }

    const signedResumeUrl = await getSignedResumeUrl(row.resume_path, row.resume_url);

    res.status(200).json({
      success: true,
      data: mapStudent(row, { signedResumeUrl }),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get student by ID
 * @route   GET /api/students/:id
 * @access  Private
 */
export const getStudentById = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const { data: row, error } = await client
      .from('students')
      .select('*, users(id, clerk_user_id, name, email, role, avatar_url, created_at, updated_at)')
      .eq('id', req.params.id)
      .maybeSingle();

    if (error) throw error;
    if (!row) {
      return res.status(404).json({ success: false, message: 'Student record not found.' });
    }

    if (req.user.role === 'student' && row.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access to this student profile.',
      });
    }

    const signedResumeUrl = await getSignedResumeUrl(row.resume_path, row.resume_url);

    res.status(200).json({
      success: true,
      data: mapStudent(row, { signedResumeUrl }),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update student profile
 * @route   PUT /api/students/:id
 * @access  Private (Student or Admin)
 */
export const updateStudent = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const { data: existing, error: findErr } = await client
      .from('students')
      .select('*')
      .eq('id', req.params.id)
      .maybeSingle();

    if (findErr) throw findErr;
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    if (req.user.role === 'student' && existing.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this profile.',
      });
    }

    const updatePayload = {};
    const body = req.body;

    if (body.name !== undefined) updatePayload.name = String(body.name).trim();
    if (body.phone !== undefined) updatePayload.phone = String(body.phone).trim();
    if (body.dateOfBirth !== undefined) updatePayload.date_of_birth = body.dateOfBirth || null;
    if (body.gender !== undefined) updatePayload.gender = body.gender || '';
    if (body.studentId !== undefined && req.user.role === 'admin') {
      updatePayload.student_id = String(body.studentId).trim().toUpperCase();
    } else if (body.studentId !== undefined && existing.student_id.startsWith('STU')) {
      // Allow new students to replace auto-generated placeholder ID once
      updatePayload.student_id = String(body.studentId).trim().toUpperCase();
    }
    if (body.branch !== undefined) updatePayload.branch = String(body.branch).trim().toUpperCase();
    if (body.semester !== undefined) updatePayload.semester = Number(body.semester);
    if (body.cgpa !== undefined) updatePayload.cgpa = Number(body.cgpa);
    if (body.tenthPercentage !== undefined) updatePayload.tenth_percentage = Number(body.tenthPercentage);
    if (body.twelfthPercentage !== undefined) updatePayload.twelfth_percentage = Number(body.twelfthPercentage);
    if (body.diplomaPercentage !== undefined) updatePayload.diploma_percentage = Number(body.diplomaPercentage);
    if (body.backlogs !== undefined) updatePayload.backlogs = Number(body.backlogs);
    if (Array.isArray(body.skills)) updatePayload.skills = body.skills;
    if (Array.isArray(body.projects)) updatePayload.projects = body.projects;
    if (Array.isArray(body.certifications)) updatePayload.certifications = body.certifications;
    if (body.placementStatus !== undefined && req.user.role === 'admin') {
      updatePayload.placement_status = body.placementStatus;
    }

    const { data: updated, error: updErr } = await client
      .from('students')
      .update(updatePayload)
      .eq('id', req.params.id)
      .select()
      .single();

    if (updErr) throw updErr;

    if (updatePayload.name) {
      await client.from('users').update({ name: updatePayload.name }).eq('id', existing.user_id);
    }

    const signedResumeUrl = await getSignedResumeUrl(updated.resume_path, updated.resume_url);

    res.status(200).json({
      success: true,
      message: 'Student profile updated successfully',
      data: mapStudent(updated, { signedResumeUrl }),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Upload student resume PDF to Supabase Storage (private 'resumes' bucket)
 * @route   POST /api/students/:id/resume
 * @access  Private (Student or Admin)
 */
export const uploadResumeFile = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const { data: student, error: findErr } = await client
      .from('students')
      .select('*')
      .eq('id', req.params.id)
      .maybeSingle();

    if (findErr) throw findErr;
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    if (req.user.role === 'student' && student.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to upload resume for this student.',
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please select a valid PDF resume file to upload.',
      });
    }

    const folderPrefix = req.user.clerkUserId || student.user_id;
    const { path: newPath, url: signedUrl } = await uploadToStorage(req.file, 'resumes', folderPrefix);

    // Best-effort cleanup of replaced file
    if (student.resume_path && student.resume_path !== newPath) {
      await deleteFromStorage('resumes', student.resume_path);
    }

    const { data: updated, error: updErr } = await client
      .from('students')
      .update({
        resume_path: newPath,
        resume_url: '',
      })
      .eq('id', student.id)
      .select()
      .single();

    if (updErr) throw updErr;

    const mapped = mapStudent(updated, { signedResumeUrl: signedUrl });

    res.status(200).json({
      success: true,
      message: 'Resume uploaded securely to Supabase Storage',
      data: {
        resumeUrl: signedUrl,
        resumePath: newPath,
        profileCompletion: mapped.profileCompletion,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete student profile and associated user
 * @route   DELETE /api/students/:id
 * @access  Private (Admin)
 */
export const deleteStudent = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const { data: student, error: findErr } = await client
      .from('students')
      .select('*')
      .eq('id', req.params.id)
      .maybeSingle();

    if (findErr) throw findErr;
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    if (student.resume_path) {
      await deleteFromStorage('resumes', student.resume_path);
    }

    // Deleting user cascades to students, applications, interviews, notifications
    const { error: delErr } = await client.from('users').delete().eq('id', student.user_id);
    if (delErr) throw delErr;

    res.status(200).json({
      success: true,
      message: 'Student and related records deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};
