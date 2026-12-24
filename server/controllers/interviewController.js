import { ensureSupabase } from '../config/supabase.js';
import { createNotification } from '../services/notificationService.js';
import { mapInterview } from '../utils/mappers.js';

/**
 * @desc    Schedule interview round for an application
 * @route   POST /api/interviews
 * @access  Private (Admin / Company)
 */
export const createInterview = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const { applicationId, roundName, roundNumber = 1, date, remarks = '' } = req.body;

    const { data: appRow, error: appErr } = await client
      .from('applications')
      .select('*, students(*), jobs(*), companies(*)')
      .eq('id', applicationId)
      .maybeSingle();

    if (appErr) throw appErr;
    if (!appRow) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    const { data: interviewRow, error } = await client
      .from('interviews')
      .insert({
        application_id: applicationId,
        round_name: roundName,
        round_number: Number(roundNumber) || 1,
        interview_date: new Date(date).toISOString(),
        status: 'Pending',
        remarks,
      })
      .select()
      .single();

    if (error) throw error;

    const nextStatus = appRow.status === 'Applied' ? 'Shortlisted' : appRow.status;
    await client
      .from('applications')
      .update({
        current_round: `${roundName}`,
        status: nextStatus,
      })
      .eq('id', applicationId);

    if (appRow.students?.user_id) {
      await createNotification({
        userId: appRow.students.user_id,
        title: `Interview Scheduled: ${roundName}`,
        message: `Your ${roundName} with ${appRow.companies?.company_name} is scheduled on ${new Date(
          date
        ).toLocaleString()}.`,
        type: 'interview',
        link: '/student/interviews',
      });
    }

    res.status(201).json({
      success: true,
      message: 'Interview round scheduled successfully',
      data: mapInterview(interviewRow),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get interviews for a specific application
 * @route   GET /api/interviews/application/:applicationId
 * @access  Private
 */
export const getInterviewsByApplication = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const { data, error } = await client
      .from('interviews')
      .select('*')
      .eq('application_id', req.params.applicationId)
      .order('round_number', { ascending: true });

    if (error) throw error;

    res.status(200).json({
      success: true,
      count: (data || []).length,
      data: (data || []).map(mapInterview),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all interviews (Admin / Company overview)
 * @route   GET /api/interviews
 * @access  Private (Admin / Company)
 */
export const getAllInterviews = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const { status } = req.query;

    let query = client
      .from('interviews')
      .select('*, applications(*, students(*), jobs(*), companies(*))')
      .order('interview_date', { ascending: true });

    if (status && status !== 'ALL') {
      query = query.eq('status', status);
    }

    const { data, error } = await query;
    if (error) throw error;

    res.status(200).json({
      success: true,
      count: (data || []).length,
      data: (data || []).map(mapInterview),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update interview round result
 * @route   PUT /api/interviews/:id
 * @access  Private (Admin / Company)
 */
export const updateInterview = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const { status, remarks, date } = req.body;

    const updatePayload = {};
    if (status) updatePayload.status = status;
    if (remarks !== undefined) updatePayload.remarks = remarks;
    if (date) updatePayload.interview_date = new Date(date).toISOString();

    const { data: updated, error } = await client
      .from('interviews')
      .update(updatePayload)
      .eq('id', req.params.id)
      .select('*, applications(*, students(*), companies(*), jobs(*))')
      .maybeSingle();

    if (error) throw error;
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Interview round not found' });
    }

    const studentUserId = updated.applications?.students?.user_id;
    if (studentUserId) {
      let notifyTitle = `Interview Result: ${updated.round_name}`;
      let notifyType = 'info';

      if (status === 'Passed') {
        notifyTitle = `${updated.round_name} Passed!`;
        notifyType = 'success';
      } else if (status === 'Failed') {
        notifyTitle = `Update on ${updated.round_name}`;
        notifyType = 'warning';
      }

      await createNotification({
        userId: studentUserId,
        title: notifyTitle,
        message: remarks || `Status for ${updated.round_name} has been updated to "${updated.status}".`,
        type: notifyType,
        link: '/student/interviews',
      });
    }

    res.status(200).json({
      success: true,
      message: `Interview status updated to ${updated.status}`,
      data: mapInterview(updated),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete interview round
 * @route   DELETE /api/interviews/:id
 * @access  Private (Admin)
 */
export const deleteInterview = async (req, res, next) => {
  try {
    const client = ensureSupabase();
    const { data, error } = await client
      .from('interviews')
      .delete()
      .eq('id', req.params.id)
      .select('id')
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      return res.status(404).json({ success: false, message: 'Interview round not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Interview round removed successfully',
    });
  } catch (error) {
    next(error);
  }
};
