/**
 * Meeting Creation & Management Helpers
 * Utilities for creating and managing meetings in the system
 */

import { supabase } from "@/lib/supabase";
import { generateMeetingRoomName } from "@/lib/jitsi";
import type { Meeting, MeetingDB } from "@/types";

/**
 * Convert database meeting (snake_case) to app meeting (camelCase)
 */
export const convertMeetingFromDB = (dbMeeting: MeetingDB): Meeting => ({
  id: dbMeeting.id,
  meetingRoomId: dbMeeting.meeting_room_id,
  initiatorId: dbMeeting.initiator_id,
  initiatorRole: dbMeeting.initiator_role,
  participantId: dbMeeting.participant_id,
  participantRole: dbMeeting.participant_role,
  initiatorName: dbMeeting.initiator_name,
  participantName: dbMeeting.participant_name,
  initiatorEmail: dbMeeting.initiator_email,
  participantEmail: dbMeeting.participant_email,
  status: dbMeeting.status,
  claimId: dbMeeting.claim_id,
  title: dbMeeting.title,
  description: dbMeeting.description,
  scheduledAt: dbMeeting.scheduled_at,
  startedAt: dbMeeting.started_at,
  endedAt: dbMeeting.ended_at,
  duration: dbMeeting.duration,
  recordingUrl: dbMeeting.recording_url,
  notes: dbMeeting.notes,
  createdAt: dbMeeting.created_at,
  updatedAt: dbMeeting.updated_at,
});

export interface CreateMeetingParams {
  initiatorId: string;
  initiatorRole: "user" | "company";
  initiatorName: string;
  initiatorEmail?: string;
  participantId: string;
  participantRole: "user" | "company";
  participantName: string;
  participantEmail?: string;
  title: string;
  description?: string;
  scheduledAt?: string; // ISO format, defaults to now
  claimId?: string;
  subject?: string;
}

/**
 * Create a new meeting
 */
export const createMeeting = async (params: CreateMeetingParams): Promise<Meeting | null> => {
  try {
    const {
      initiatorId,
      initiatorRole,
      initiatorName,
      initiatorEmail,
      participantId,
      participantRole,
      participantName,
      participantEmail,
      title,
      description,
      scheduledAt = new Date().toISOString(),
      claimId,
      subject,
    } = params;

    const meetingRoomId = generateMeetingRoomName();

    const { data, error } = await supabase
      .from("meetings")
      .insert([
        {
          meeting_room_id: meetingRoomId,
          initiator_id: initiatorId,
          initiator_role: initiatorRole,
          initiator_name: initiatorName,
          initiator_email: initiatorEmail,
          participant_id: participantId,
          participant_role: participantRole,
          participant_name: participantName,
          participant_email: participantEmail,
          title,
          description,
          subject,
          scheduled_at: scheduledAt,
          claim_id: claimId,
          status: "scheduled",
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Error creating meeting:", error);
      throw new Error(`Database error: ${error.message} (${error.code})`);
    }

    console.log("Meeting created successfully:", data);
    return data ? convertMeetingFromDB(data) : null;
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error("Unexpected error creating meeting:", errorMsg);
    throw error;
  }
};

/**
 * Get a meeting by ID
 */
export const getMeeting = async (meetingId: string): Promise<Meeting | null> => {
  try {
    const { data, error } = await supabase
      .from("meetings")
      .select("*")
      .eq("id", meetingId)
      .single();

    if (error) {
      console.error("Error fetching meeting:", error);
      return null;
    }

    return data ? convertMeetingFromDB(data) : null;
  } catch (error) {
    console.error("Unexpected error fetching meeting:", error);
    return null;
  }
};

/**
 * Get all meetings for a user
 */
export const getUserMeetings = async (userId: string): Promise<Meeting[]> => {
  try {
    const { data, error } = await supabase
      .from("meetings")
      .select("*")
      .or(`initiator_id.eq.${userId},participant_id.eq.${userId}`)
      .order("scheduled_at", { ascending: false });

    if (error) {
      console.error("Error fetching user meetings:", error);
      return [];
    }

    return (data || []).map(convertMeetingFromDB);
  } catch (error) {
    console.error("Unexpected error fetching user meetings:", error);
    return [];
  }
};

/**
 * Get meetings for a specific claim
 */
export const getClaimMeetings = async (claimId: string): Promise<Meeting[]> => {
  try {
    const { data, error } = await supabase
      .from("meetings")
      .select("*")
      .eq("claim_id", claimId)
      .order("scheduled_at", { ascending: false });

    if (error) {
      console.error("Error fetching claim meetings:", error);
      return [];
    }

    return (data || []).map(convertMeetingFromDB);
  } catch (error) {
    console.error("Unexpected error fetching claim meetings:", error);
    return [];
  }
};

/**
 * Update meeting status
 */
export const updateMeetingStatus = async (
  meetingId: string,
  status: "scheduled" | "ongoing" | "completed" | "cancelled"
): Promise<boolean> => {
  try {
    const updateData: any = {
      status,
      updated_at: new Date().toISOString(),
    };

    if (status === "ongoing") {
      updateData.started_at = new Date().toISOString();
    } else if (status === "completed") {
      updateData.ended_at = new Date().toISOString();
    }

    const { error } = await supabase
      .from("meetings")
      .update(updateData)
      .eq("id", meetingId);

    if (error) {
      console.error("Error updating meeting status:", error);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Unexpected error updating meeting status:", error);
    return false;
  }
};

/**
 * Update meeting duration and notes
 */
export const completeMeeting = async (
  meetingId: string,
  duration: number,
  notes?: string,
  recordingUrl?: string
): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from("meetings")
      .update({
        status: "completed",
        ended_at: new Date().toISOString(),
        duration,
        notes,
        recording_url: recordingUrl,
        updated_at: new Date().toISOString(),
      })
      .eq("id", meetingId);

    if (error) {
      console.error("Error completing meeting:", error);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Unexpected error completing meeting:", error);
    return false;
  }
};

/**
 * Cancel a meeting
 */
export const cancelMeeting = async (meetingId: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from("meetings")
      .update({
        status: "cancelled",
        updated_at: new Date().toISOString(),
      })
      .eq("id", meetingId);

    if (error) {
      console.error("Error cancelling meeting:", error);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Unexpected error cancelling meeting:", error);
    return false;
  }
};

/**
 * Delete a meeting
 */
export const deleteMeeting = async (meetingId: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from("meetings")
      .delete()
      .eq("id", meetingId);

    if (error) {
      console.error("Error deleting meeting:", error);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Unexpected error deleting meeting:", error);
    return false;
  }
};

/**
 * Get recent meetings (last 7 days)
 */
export const getRecentMeetings = async (limit = 10): Promise<Meeting[]> => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const { data, error } = await supabase
      .from("meetings")
      .select("*")
      .gte("scheduled_at", sevenDaysAgo.toISOString())
      .order("scheduled_at", { ascending: false })
      .limit(limit);

    if (error) {
      console.error("Error fetching recent meetings:", error);
      return [];
    }

    return (data || []).map(convertMeetingFromDB);
  } catch (error) {
    console.error("Unexpected error fetching recent meetings:", error);
    return [];
  }
};

/**
 * Get meeting statistics
 */
export const getMeetingStats = async (
  userId: string
): Promise<{
  total: number;
  completed: number;
  ongoing: number;
  scheduled: number;
  cancelled: number;
  averageDuration: number;
}> => {
  try {
    const { data, error } = await supabase
      .from("meetings")
      .select("*")
      .or(`initiator_id.eq.${userId},participant_id.eq.${userId}`);

    if (error) {
      console.error("Error fetching meeting stats:", error);
      return {
        total: 0,
        completed: 0,
        ongoing: 0,
        scheduled: 0,
        cancelled: 0,
        averageDuration: 0,
      };
    }

    const meetings = data || [];
    const stats = {
      total: meetings.length,
      completed: meetings.filter((m) => m.status === "completed").length,
      ongoing: meetings.filter((m) => m.status === "ongoing").length,
      scheduled: meetings.filter((m) => m.status === "scheduled").length,
      cancelled: meetings.filter((m) => m.status === "cancelled").length,
      averageDuration:
        meetings
          .filter((m) => m.duration)
          .reduce((sum, m) => sum + (m.duration || 0), 0) / meetings.length || 0,
    };

    return stats;
  } catch (error) {
    console.error("Unexpected error fetching meeting stats:", error);
    return {
      total: 0,
      completed: 0,
      ongoing: 0,
      scheduled: 0,
      cancelled: 0,
      averageDuration: 0,
    };
  }
};
