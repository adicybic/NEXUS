import { useAuth } from "@/contexts/AuthContext";
import AdminLayout from "@/layouts/AdminLayout";
import MeetingsTable from "@/components/MeetingsTable";

export default function CompanyMeetings() {
  const { user } = useAuth();

  if (!user) {
    return (
      <AdminLayout>
        <div className="text-center py-12">
          <p className="text-slate-600 dark:text-slate-400">Loading...</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto py-8">
        <MeetingsTable
          userId={user.id}
          userRole="company"
          userName={user.name || "Company"}
          userEmail={user.email}
        />
      </div>
    </AdminLayout>
  );
}
