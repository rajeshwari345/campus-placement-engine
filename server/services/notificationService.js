import { supabase } from '../config/supabase.js';

/**
 * Creates a persistent notification for a user in Supabase Postgres.
 */
export const createNotification = async ({ userId, title, message, type = 'info', link = '' }) => {
  if (!supabase || !userId) return null;
  try {
    const { data, error } = await supabase
      .from('notifications')
      .insert({
        user_id: userId,
        title,
        message,
        type,
        link,
      })
      .select()
      .single();

    if (error) {
      console.error('[Notification Service Error]', error.message);
      return null;
    }
    return data;
  } catch (error) {
    console.error('[Notification Service Error]', error.message);
    return null;
  }
};
