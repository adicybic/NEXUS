import { useAuth } from "@/contexts/AuthContext";
import DashboardLayout from "@/layouts/DashboardLayout";
import MeetingsTable from "@/components/MeetingsTable";

export default function UserMeetings() {
  const { user } = useAuth();

  if (!user) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-slate-600 dark:text-slate-400">Loading...</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto py-8">
        <MeetingsTable
          userId={user.id}
          userRole="user"
          userName={user.name || "User"}
          userEmail={user.email}
        />
      </div>
    </DashboardLayout>
  );
}
