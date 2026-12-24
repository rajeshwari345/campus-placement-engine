import dotenv from 'dotenv';
import { clerkClient, getAuth } from '@clerk/express';
import { ensureSupabase } from '../config/supabase.js';
import { mapUser } from '../utils/mappers.js';

dotenv.config();

export const isClerkConfigured = Boolean(
  process.env.CLERK_SECRET_KEY && process.env.CLERK_PUBLISHABLE_KEY
);

/**
 * Finds or provisions the Supabase Postgres `users` row for an authenticated Clerk user.
 * Links pre-seeded accounts (matching email) automatically on first Clerk sign-in.
 */
export const syncClerkUser = async (clerkUserId) => {
  const client = ensureSupabase();

  // 1. Check by clerk_user_id first
  const { data: existingByClerk, error: findErr } = await client
    .from('users')
    .select('*')
    .eq('clerk_user_id', clerkUserId)
    .maybeSingle();

  if (findErr) throw findErr;
  if (existingByClerk) {
    return existingByClerk;
  }

  // 2. Fetch authoritative user profile from Clerk Backend API
  const clerkUser = await clerkClient.users.getUser(clerkUserId);
  const primaryEmail =
    clerkUser.emailAddresses?.find((e) => e.id === clerkUser.primaryEmailAddressId)?.emailAddress ||
    clerkUser.emailAddresses?.[0]?.emailAddress;

  if (!primaryEmail) {
    const err = new Error('Clerk account has no primary email address.');
    err.statusCode = 400;
    throw err;
  }

  const normalizedEmail = primaryEmail.toLowerCase();
  const fullName =
    [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ').trim() ||
    clerkUser.username ||
    normalizedEmail.split('@')[0];
  const avatarUrl = clerkUser.imageUrl || '';

  // 3. Link existing pre-seeded user by email if present (preserves admin/company/demo roles!)
  const { data: existingByEmail, error: emailErr } = await client
    .from('users')
    .select('*')
    .eq('email', normalizedEmail)
    .maybeSingle();

  if (emailErr) throw emailErr;

  if (existingByEmail) {
    const { data: linked, error: linkErr } = await client
      .from('users')
      .update({
        clerk_user_id: clerkUserId,
        avatar_url: avatarUrl || existingByEmail.avatar_url,
      })
      .eq('id', existingByEmail.id)
      .select()
      .single();

    if (linkErr) throw linkErr;
    return linked;
  }

  // 4. Create brand-new user with default role = 'student'
  // (Never trust user-editable unsafeMetadata for privileged roles!)
  const { data: newUser, error: createErr } = await client
    .from('users')
    .insert({
      clerk_user_id: clerkUserId,
      name: fullName,
      email: normalizedEmail,
      role: 'student',
      avatar_url: avatarUrl,
    })
    .select()
    .single();

  if (createErr) throw createErr;

  // Auto-provision an initial student profile
  const generatedStudentId = `STU${Date.now().toString().slice(-6)}`;
  const { error: stuErr } = await client.from('students').insert({
    user_id: newUser.id,
    student_id: generatedStudentId,
    name: fullName,
    email: normalizedEmail,
    branch: 'CSE',
    semester: 7,
    cgpa: 0,
    tenth_percentage: 0,
    twelfth_percentage: 0,
    diploma_percentage: 0,
    backlogs: 0,
    placement_status: 'Not Placed',
  });

  if (stuErr) {
    console.warn('[Auth Sync] Auto-student creation warning:', stuErr.message);
  }

  return newUser;
};

/**
 * Requires a valid Clerk session token and loads the corresponding Supabase user row.
 */
export const protect = async (req, res, next) => {
  if (!isClerkConfigured) {
    return res.status(503).json({
      success: false,
      message:
        'Clerk authentication is not configured yet. Set CLERK_PUBLISHABLE_KEY and CLERK_SECRET_KEY in server/.env.',
    });
  }

  try {
    const auth = getAuth(req);
    if (!auth || !auth.userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please sign in with Clerk.',
      });
    }

    const dbUser = await syncClerkUser(auth.userId);
    req.auth = auth;
    req.userRow = dbUser;
    req.user = mapUser(dbUser);
    next();
  } catch (error) {
    console.error('[Auth Protect Error]', error.message);
    return res.status(error.statusCode || 401).json({
      success: false,
      message: error.message || 'Invalid or expired authentication session.',
    });
  }
};

/**
 * Attaches req.user when a valid Clerk token is present; otherwise continues anonymously.
 */
export const optionalAuth = async (req, res, next) => {
  if (!isClerkConfigured || !req.headers.authorization) {
    return next();
  }

  try {
    const auth = getAuth(req);
    if (auth && auth.userId) {
      const dbUser = await syncClerkUser(auth.userId);
      req.auth = auth;
      req.userRow = dbUser;
      req.user = mapUser(dbUser);
    }
  } catch {
    // Proceed anonymously on public endpoints
  }
  next();
};

/**
 * Enforces RBAC role authorization using the authoritative role stored in Supabase public.users.
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Access restricted to [${roles.join(', ')}] role(s).`,
      });
    }
    next();
  };
};
