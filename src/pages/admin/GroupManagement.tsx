import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

interface Group {
  id: string;
  name: string;
  description: string;
  created_at: string;
  member_count?: number;
}

export default function GroupManagement() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!user) return;
    loadGroups();
  }, [user]);

  const loadGroups = async () => {
    try {
      const { data, error } = await supabase
        .from("groups")
        .select("*")
        .eq("created_by", user?.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Get member counts
      const groupsWithCounts = await Promise.all(
        (data || []).map(async (group) => {
          const { count } = await supabase
            .from("group_members")
            .select("*", { count: "exact", head: true })
            .eq("group_id", group.id);

          return { ...group, member_count: count || 0 };
        })
      );

      setGroups(groupsWithCounts);
    } catch (err) {
      console.error("Error loading groups:", err);
      toast.error("Failed to load groups");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!name.trim()) {
      toast.error("Group name is required");
      return;
    }

    setCreating(true);
    try {
      const { data, error } = await supabase
        .from("groups")
        .insert({
          name: name.trim(),
          description: description.trim(),
          created_by: user?.id,
        })
        .select()
        .single();

      if (error) throw error;

      toast.success("Group created successfully");
      setName("");
      setDescription("");
      setShowCreate(false);
      loadGroups();
    } catch (err) {
      console.error("Error creating group:", err);
      toast.error("Failed to create group");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (groupId: string) => {
    if (!window.confirm("Are you sure? This will delete the group and all its members.")) {
      return;
    }

    try {
      // Delete members first
      await supabase.from("group_members").delete().eq("group_id", groupId);

      // Delete group
      const { error } = await supabase.from("groups").delete().eq("id", groupId);

      if (error) throw error;

      toast.success("Group deleted");
      loadGroups();
    } catch (err) {
      console.error("Error deleting group:", err);
      toast.error("Failed to delete group");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <span className="w-8 h-8 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Groups</h1>
            <p className="text-slate-500 mt-1">Manage your claim groups</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => navigate("/admin")}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              ← Back
            </button>
            <Button onClick={() => setShowCreate(!showCreate)}>
              {showCreate ? "Cancel" : "+ New Group"}
            </Button>
          </div>
        </div>

        {/* Create Form */}
        {showCreate && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 mb-8">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Create New Group</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">
                  Group Name
                </label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter group name"
                  onKeyPress={(e) => e.key === "Enter" && handleCreate()}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter group description"
                  rows={3}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-transparent transition-all"
                />
              </div>

              <Button onClick={handleCreate} disabled={creating} className="w-full">
                {creating ? "Creating..." : "Create Group"}
              </Button>
            </div>
          </div>
        )}

        {/* Groups Grid */}
        {groups.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
            <span className="material-symbols-outlined text-5xl text-slate-300 mb-3 block">
              groups
            </span>
            <p className="text-slate-500 font-medium mb-4">No groups yet</p>
            <Button onClick={() => setShowCreate(true)}>Create Your First Group</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {groups.map((group) => (
              <div
                key={group.id}
                className="bg-white rounded-2xl p-6 border border-slate-200 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-slate-900">{group.name}</h3>
                    <p className="text-sm text-slate-500 mt-1 line-clamp-2">
                      {group.description || "No description"}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDelete(group.id)}
                    className="text-slate-400 hover:text-red-600 transition-colors"
                  >
                    <span className="material-symbols-outlined">delete</span>
                  </button>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <span className="material-symbols-outlined text-lg">people</span>
                    <span>{group.member_count} members</span>
                  </div>
                  <button
                    onClick={() => navigate(`/admin/group?id=${group.id}`)}
                    className="px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-sm font-semibold hover:bg-indigo-100 transition-colors"
                  >
                    Manage
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
