import { ensureSupabase, getSignedResumeUrl } from '../config/supabase.js';
import { mapCompany, mapStudent } from '../utils/mappers.js';

/**
 * Helper to fetch role-specific profile with fresh signed resume URL if applicable.
 */
const loadUserProfile = async (client, user) => {
  if (user.role === 'student') {
    const { data: studentRow } = await client
      .from('students')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (!studentRow) return null;
    const signedResumeUrl = await getSignedResumeUrl(studentRow.resume_path, studentRow.resume_url);
    return mapStudent(studentRow, { signedResumeUrl });
  }

  if (user.role === 'company') {
    const { data: companyRow } = await client
      .from('companies')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();
    return mapCompany(companyRow);
  }

  return null;
};

/**
 * @desc    Sync & retrieve the currently authenticated Clerk user and profile
 * @route   GET /api/auth/me
 * @access  Private (Clerk)
 */
export const getMe = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const profile = await loadUserProfile(client, req.user);

    res.status(200).json({
      success: true,
      data: {
        user: req.user,
        profile,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Explicit sync endpoint invoked right after Clerk sign-in/sign-up
 * @route   POST /api/auth/sync
 * @access  Private (Clerk)
 */
export const syncAccount = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const profile = await loadUserProfile(client, req.user);

    res.status(200).json({
      success: true,
      message: 'Account synchronized with Supabase successfully',
      data: {
        user: req.user,
        profile,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Logout confirmation endpoint (Clerk handles client session revocation)
 * @route   POST /api/auth/logout
 * @access  Public
 */
export const logout = async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Signed out successfully',
  });
};
