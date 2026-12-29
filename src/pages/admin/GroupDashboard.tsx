import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import GroupUsers from "@/components/group/GroupUsers";
import GroupAllClaims from "@/components/group/GroupAllClaims";
import GroupAnalytics from "@/components/group/GroupAnalytics";
import GroupSettings from "@/components/group/GroupSettings";

export default function GroupDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const groupId = searchParams.get("id");
  const [group, setGroup] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("users");

  useEffect(() => {
    if (!user || !groupId) return;
    const loadGroup = async () => {
      try {
        const { data, error } = await supabase
          .from("groups")
          .select("*")
          .eq("id", groupId)
          .eq("created_by", user.id)
          .single();

        if (error) throw error;
        setGroup(data);
      } catch (err) {
        console.error("Error loading group:", err);
        navigate("/admin/groups");
      } finally {
        setLoading(false);
      }
    };
    loadGroup();
  }, [user, groupId, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <span className="w-8 h-8 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin" />
      </div>
    );
  }

  if (!group) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Group Not Found</h2>
          <p className="text-slate-500 mb-6">The group you're looking for doesn't exist</p>
          <button
            onClick={() => navigate("/admin/groups")}
            className="px-6 py-2.5 bg-slate-900 text-white rounded-xl font-semibold hover:opacity-90 transition-all"
          >
            Back to Groups
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">{group.name}</h1>
              <p className="text-slate-500 mt-1">{group.description}</p>
            </div>
            <button
              onClick={() => navigate("/admin/groups")}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              ← Back
            </button>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4 bg-slate-100 p-1 rounded-lg">
              <TabsTrigger value="users" className="flex items-center gap-2">
                <span className="material-symbols-outlined text-lg">people</span>
                <span className="hidden sm:inline">Users</span>
              </TabsTrigger>
              <TabsTrigger value="claims" className="flex items-center gap-2">
                <span className="material-symbols-outlined text-lg">description</span>
                <span className="hidden sm:inline">All Claims</span>
              </TabsTrigger>
              <TabsTrigger value="analytics" className="flex items-center gap-2">
                <span className="material-symbols-outlined text-lg">analytics</span>
                <span className="hidden sm:inline">Analytics</span>
              </TabsTrigger>
              <TabsTrigger value="settings" className="flex items-center gap-2">
                <span className="material-symbols-outlined text-lg">settings</span>
                <span className="hidden sm:inline">Settings</span>
              </TabsTrigger>
            </TabsList>

            <div className="mt-6">
              <TabsContent value="users" className="space-y-6">
                <GroupUsers groupId={group.id} />
              </TabsContent>

              <TabsContent value="claims" className="space-y-6">
                <GroupAllClaims groupId={group.id} />
              </TabsContent>

              <TabsContent value="analytics" className="space-y-6">
                <GroupAnalytics groupId={group.id} />
              </TabsContent>

              <TabsContent value="settings" className="space-y-6">
                <GroupSettings groupId={group.id} group={group} onUpdate={setGroup} />
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
