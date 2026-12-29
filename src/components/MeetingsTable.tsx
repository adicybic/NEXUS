import { useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/lib/supabase";
import { Meeting, MeetingStatus } from "@/types";
import { formatDistanceToNow } from "date-fns";
import { Video, Phone, CheckCircle, Clock } from "lucide-react";
import JitsiMeetComponent from "@/components/JitsiMeetComponent";
import ScheduleMeetingDialog from "@/components/ScheduleMeetingDialog";

interface MeetingsTableProps {
  userId: string;
  userRole: "user" | "company";
  userName: string;
  userEmail?: string;
}

const STATUS_CONFIG: Record<MeetingStatus, { label: string; color: string; icon: JSX.Element }> = {
  scheduled: {
    label: "Scheduled",
    color: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
    icon: <Clock className="h-4 w-4" />,
  },
  ongoing: {
    label: "Ongoing",
    color: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
    icon: <Video className="h-4 w-4" />,
  },
  completed: {
    label: "Completed",
    color: "bg-slate-100 text-slate-700 dark:bg-slate-900/40 dark:text-slate-300",
    icon: <CheckCircle className="h-4 w-4" />,
  },
  cancelled: {
    label: "Cancelled",
    color: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
    icon: <Phone className="h-4 w-4" />,
  },
};

export default function MeetingsTable({
  userId,
  userRole,
  userName,
  userEmail,
}: MeetingsTableProps) {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);
  const [isScheduleDialogOpen, setIsScheduleDialogOpen] = useState(false);
  const [isJitsiActive, setIsJitsiActive] = useState(false);

  useEffect(() => {
    fetchMeetings();
    const interval = setInterval(fetchMeetings, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, [userId, userRole]);

  const fetchMeetings = async () => {
    try {
      let query = supabase.from("meetings").select("*");

      if (userRole === "user") {
        query = query.or(
          `initiator_id.eq.${userId},participant_id.eq.${userId}`
        );
      } else {
        query = query.or(
          `initiator_id.eq.${userId},participant_id.eq.${userId}`
        );
      }

      const { data, error } = await query.order("scheduled_at", {
        ascending: false,
      });

      if (error) throw error;

      // Convert snake_case fields to camelCase
      const convertedMeetings = (data || []).map((meeting: any) => ({
        id: meeting.id,
        meetingRoomId: meeting.meeting_room_id,
        initiatorId: meeting.initiator_id,
        initiatorRole: meeting.initiator_role,
        participantId: meeting.participant_id,
        participantRole: meeting.participant_role,
        initiatorName: meeting.initiator_name,
        participantName: meeting.participant_name,
        initiatorEmail: meeting.initiator_email,
        participantEmail: meeting.participant_email,
        status: meeting.status,
        claimId: meeting.claim_id,
        title: meeting.title,
        description: meeting.description,
        scheduledAt: meeting.scheduled_at,
        startedAt: meeting.started_at,
        endedAt: meeting.ended_at,
        duration: meeting.duration,
        recordingUrl: meeting.recording_url,
        notes: meeting.notes,
        createdAt: meeting.created_at,
        updatedAt: meeting.updated_at,
      } as Meeting));

      setMeetings(convertedMeetings);
    } catch (error) {
      console.error("Error fetching meetings:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinMeeting = (meeting: Meeting) => {
    setSelectedMeeting(meeting);
    setIsJitsiActive(true);

    // Update meeting status to ongoing
    updateMeetingStatus(meeting.id, "ongoing");
  };

  const updateMeetingStatus = async (meetingId: string, status: MeetingStatus) => {
    try {
      const { error } = await supabase
        .from("meetings")
        .update({
          status,
          started_at: status === "ongoing" ? new Date().toISOString() : undefined,
          updated_at: new Date().toISOString(),
        })
        .eq("id", meetingId);

      if (error) throw error;
      fetchMeetings();
    } catch (error) {
      console.error("Error updating meeting status:", error);
    }
  };

  const handleMeetingEnd = async () => {
    if (selectedMeeting) {
      const duration = selectedMeeting.startedAt
        ? Math.floor(
            (new Date().getTime() - new Date(selectedMeeting.startedAt).getTime()) / 60000
          )
        : 0;

      await supabase
        .from("meetings")
        .update({
          status: "completed",
          ended_at: new Date().toISOString(),
          duration,
          updated_at: new Date().toISOString(),
        })
        .eq("id", selectedMeeting.id);

      setIsJitsiActive(false);
      setSelectedMeeting(null);
      fetchMeetings();
    }
  };

  if (isJitsiActive && selectedMeeting) {
    return (
      <JitsiMeetComponent
        roomName={selectedMeeting.meetingRoomId}
        displayName={userName}
        email={userEmail}
        subject={selectedMeeting.title}
        onClose={handleMeetingEnd}
        onConferenceLeft={handleMeetingEnd}
        fullScreen={true}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Meetings</h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
            Manage your live meetings with {userRole === "user" ? "company" : "users"}
          </p>
        </div>
        {userRole === "company" && (
          <Button 
            onClick={() => setIsScheduleDialogOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-700"
          >
            <Video className="h-4 w-4 mr-2" />
            Schedule Meeting
          </Button>
        )}
      </div>

      {userRole === "company" && (
        <ScheduleMeetingDialog
          isOpen={isScheduleDialogOpen}
          onClose={() => setIsScheduleDialogOpen(false)}
          companyUserId={userId}
          companyUserName={userName}
          companyUserEmail={userEmail}
          onMeetingCreated={fetchMeetings}
        />
      )}

      <Card>
        <CardHeader>
          <CardTitle>All Meetings</CardTitle>
          <CardDescription>
            {meetings.length} total {meetings.length === 1 ? "meeting" : "meetings"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">
              <p className="text-slate-600 dark:text-slate-400">Loading meetings...</p>
            </div>
          ) : meetings.length === 0 ? (
            <div className="text-center py-8">
              <Video className="h-8 w-8 text-slate-400 mx-auto mb-2" />
              <p className="text-slate-600 dark:text-slate-400">
                No meetings yet. Schedule one to get started!
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Title</TableHead>
                    <TableHead>Participant</TableHead>
                    <TableHead>Scheduled</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {meetings.map((meeting) => {
                    const isInitiator = meeting.initiatorId === userId;
                    const participantName = isInitiator
                      ? meeting.participantName
                      : meeting.initiatorName;
                    const config = STATUS_CONFIG[meeting.status];

                    return (
                      <TableRow key={meeting.id}>
                        <TableCell className="font-medium">{meeting.title}</TableCell>
                        <TableCell>{participantName}</TableCell>
                        <TableCell>
                          {formatDistanceToNow(new Date(meeting.scheduledAt), {
                            addSuffix: true,
                          })}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={`${config.color} border-0`}
                          >
                            <span className="mr-1">{config.icon}</span>
                            {config.label}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {meeting.duration ? `${meeting.duration} min` : "—"}
                        </TableCell>
                        <TableCell className="text-right">
                          {meeting.status === "scheduled" && (
                            <Button
                              size="sm"
                              variant="default"
                              onClick={() => handleJoinMeeting(meeting)}
                              className="bg-indigo-600 hover:bg-indigo-700"
                            >
                              <Video className="h-3 w-3 mr-1" />
                              Join
                            </Button>
                          )}
                          {meeting.status === "ongoing" && (
                            <Button
                              size="sm"
                              variant="default"
                              onClick={() => handleJoinMeeting(meeting)}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              <Video className="h-3 w-3 mr-1" />
                              Rejoin
                            </Button>
                          )}
                          {meeting.status === "completed" && (
                            <span className="text-xs text-slate-600 dark:text-slate-400">
                              Completed
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
