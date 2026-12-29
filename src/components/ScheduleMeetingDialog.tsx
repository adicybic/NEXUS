import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/lib/supabase";
import { createMeeting } from "@/lib/meetings";
import { Loader2, Calendar, Clock } from "lucide-react";
import { toast } from "sonner";

interface ScheduleMeetingDialogProps {
  isOpen: boolean;
  onClose: () => void;
  companyUserId: string;
  companyUserName: string;
  companyUserEmail?: string;
  onMeetingCreated?: () => void;
}

interface User {
  id: string;
  full_name: string;
  email: string;
  phone: string;
}

export default function ScheduleMeetingDialog({
  isOpen,
  onClose,
  companyUserId,
  companyUserName,
  companyUserEmail,
  onMeetingCreated,
}: ScheduleMeetingDialogProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [meetingDate, setMeetingDate] = useState("");
  const [meetingTime, setMeetingTime] = useState("");

  useEffect(() => {
    if (isOpen) {
      fetchUsers();
    }
  }, [isOpen]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, email, phone")
        .eq("role", "user")
        .not("id", "eq", companyUserId) // Exclude the current company user
        .order("full_name", { ascending: true });

      if (error) {
        console.error("Error fetching users:", error);
        toast.error("Failed to load users");
        setUsers([]);
        return;
      }

      setUsers(data || []);
      
      // If no users found, show a message
      if (!data || data.length === 0) {
        console.warn("No users found in the system");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Error loading users");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedUserId || !title || !meetingDate || !meetingTime) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      setSubmitting(true);

      const selectedUser = users.find((u) => u.id === selectedUserId);
      if (!selectedUser) {
        toast.error("Invalid user selection");
        return;
      }

      // Combine date and time into ISO string
      const scheduledDateTime = new Date(`${meetingDate}T${meetingTime}`);
      if (isNaN(scheduledDateTime.getTime())) {
        toast.error("Invalid date or time");
        return;
      }

      console.log("Creating meeting with params:", {
        initiatorId: companyUserId,
        participantId: selectedUserId,
        title,
        scheduledAt: scheduledDateTime.toISOString(),
      });

      const meeting = await createMeeting({
        initiatorId: companyUserId,
        initiatorRole: "company",
        initiatorName: companyUserName,
        initiatorEmail: companyUserEmail,
        participantId: selectedUserId,
        participantRole: "user",
        participantName: selectedUser.full_name,
        participantEmail: selectedUser.email,
        title,
        description,
        scheduledAt: scheduledDateTime.toISOString(),
        subject: title,
      });

      if (meeting) {
        console.log("Meeting created successfully:", meeting);
        toast.success("Meeting scheduled successfully!");
        resetForm();
        onClose();
        onMeetingCreated?.();
      } else {
        console.error("Meeting creation returned null");
        toast.error("Failed to schedule meeting - Please check the database is set up");
      }
    } catch (error) {
      console.error("Error scheduling meeting:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      toast.error(`Error: ${errorMessage}`);
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSelectedUserId("");
    setTitle("");
    setDescription("");
    setMeetingDate("");
    setMeetingTime("");
  };

  // Get minimum date (today)
  const today = new Date().toISOString().split("T")[0];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Schedule New Meeting</DialogTitle>
          <DialogDescription>
            Schedule a meeting with a user to discuss their claim
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* User Selection */}
          <div className="space-y-2">
            <Label htmlFor="user" className="text-sm font-medium">
              Select User <span className="text-red-500">*</span>
            </Label>
            {loading ? (
              <div className="h-10 bg-slate-100 dark:bg-slate-800 rounded-lg animate-pulse" />
            ) : users.length === 0 ? (
              <div className="h-10 bg-amber-50 dark:bg-amber-950/30 rounded-lg border border-amber-200 dark:border-amber-800 flex items-center px-3">
                <p className="text-sm text-amber-700 dark:text-amber-300">
                  No users available at the moment
                </p>
              </div>
            ) : (
              <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                <SelectTrigger id="user" disabled={loading || users.length === 0}>
                  <SelectValue placeholder="Choose a user" />
                </SelectTrigger>
                <SelectContent>
                  {users.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      <div className="flex flex-col">
                        <span>{user.full_name}</span>
                        <span className="text-xs text-slate-500">{user.phone}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {/* Meeting Title */}
          <div className="space-y-2">
            <Label htmlFor="title" className="text-sm font-medium">
              Meeting Title <span className="text-red-500">*</span>
            </Label>
            <Input
              id="title"
              placeholder="e.g., Claim Settlement Discussion"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={submitting}
              className="focus:ring-indigo-500"
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm font-medium">
              Description
            </Label>
            <Textarea
              id="description"
              placeholder="Add details about the meeting (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={submitting}
              rows={3}
              className="focus:ring-indigo-500"
            />
          </div>

          {/* Date and Time */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date" className="text-sm font-medium">
                Date <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                <Input
                  id="date"
                  type="date"
                  min={today}
                  value={meetingDate}
                  onChange={(e) => setMeetingDate(e.target.value)}
                  disabled={submitting}
                  className="pl-9 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="time" className="text-sm font-medium">
                Time <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                <Input
                  id="time"
                  type="time"
                  value={meetingTime}
                  onChange={(e) => setMeetingTime(e.target.value)}
                  disabled={submitting}
                  className="pl-9 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Selected User Info */}
          {selectedUserId && users.find((u) => u.id === selectedUserId) && (
            <div className="p-3 bg-indigo-50 dark:bg-indigo-950/30 rounded-lg border border-indigo-200 dark:border-indigo-800">
              <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                Meeting will be scheduled with:
              </p>
              <p className="text-sm font-semibold text-indigo-900 dark:text-indigo-100 mt-1">
                {users.find((u) => u.id === selectedUserId)?.full_name}
              </p>
              <p className="text-xs text-indigo-700 dark:text-indigo-300">
                {users.find((u) => u.id === selectedUserId)?.phone}
              </p>
            </div>
          )}

          {/* Buttons */}
          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting || !selectedUserId}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Scheduling...
                </>
              ) : (
                "Schedule Meeting"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
