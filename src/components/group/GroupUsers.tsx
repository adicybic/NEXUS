import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

interface GroupMember {
  id: string;
  user_id: string;
  group_id: string;
  role: "admin" | "member";
  joined_at: string;
  user?: {
    name: string;
    email: string;
    phone: string;
  };
}

export default function GroupUsers({ groupId }: { groupId: string }) {
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    loadMembers();
  }, [groupId]);

  const loadMembers = async () => {
    try {
      const { data, error } = await supabase
        .from("group_members")
        .select("*, user:profiles(*)")
        .eq("group_id", groupId)
        .order("joined_at", { ascending: false });

      if (error) throw error;
      setMembers(data || []);
    } catch (err) {
      console.error("Error loading members:", err);
      toast.error("Failed to load members");
    } finally {
      setLoading(false);
    }
  };

  const addMember = async () => {
    if (!email.trim()) {
      toast.error("Please enter an email");
      return;
    }

    setAdding(true);
    try {
      // Find user by email
      const { data: userData, error: userError } = await supabase
        .from("profiles")
        .select("id")
        .eq("email", email)
        .single();

      if (userError) {
        toast.error("User not found");
        return;
      }

      // Check if already a member
      const { data: existing } = await supabase
        .from("group_members")
        .select("id")
        .eq("group_id", groupId)
        .eq("user_id", userData.id)
        .single();

      if (existing) {
        toast.error("User is already a member");
        return;
      }

      // Add member
      const { error: addError } = await supabase
        .from("group_members")
        .insert({
          group_id: groupId,
          user_id: userData.id,
          role: "member",
        });

      if (addError) throw addError;

      toast.success("Member added successfully");
      setEmail("");
      loadMembers();
    } catch (err) {
      console.error("Error adding member:", err);
      toast.error("Failed to add member");
    } finally {
      setAdding(false);
    }
  };

  const removeMember = async (memberId: string) => {
    try {
      const { error } = await supabase
        .from("group_members")
        .delete()
        .eq("id", memberId);

      if (error) throw error;
      toast.success("Member removed");
      loadMembers();
    } catch (err) {
      console.error("Error removing member:", err);
      toast.error("Failed to remove member");
    }
  };

  const updateRole = async (memberId: string, newRole: "admin" | "member") => {
    try {
      const { error } = await supabase
        .from("group_members")
        .update({ role: newRole })
        .eq("id", memberId);

      if (error) throw error;
      toast.success("Role updated");
      loadMembers();
    } catch (err) {
      console.error("Error updating role:", err);
      toast.error("Failed to update role");
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading members...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Add Member */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200">
        <h3 className="text-lg font-bold text-slate-900 mb-4">Add Member</h3>
        <div className="flex gap-3">
          <Input
            type="email"
            placeholder="Enter email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && addMember()}
          />
          <Button onClick={addMember} disabled={adding}>
            {adding ? "Adding..." : "Add"}
          </Button>
        </div>
      </div>

      {/* Members List */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-200">
          <h3 className="text-lg font-bold text-slate-900">
            Members ({members.length})
          </h3>
        </div>

        {members.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            No members yet
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {members.map((member) => (
              <div
                key={member.id}
                className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
                    {member.user?.name?.[0] || "U"}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">
                      {member.user?.name || "Unknown"}
                    </p>
                    <p className="text-sm text-slate-500">{member.user?.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <select
                    value={member.role}
                    onChange={(e) =>
                      updateRole(member.id, e.target.value as "admin" | "member")
                    }
                    className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm font-medium text-slate-900 bg-white hover:border-slate-300 transition-colors"
                  >
                    <option value="member">Member</option>
                    <option value="admin">Admin</option>
                  </select>

                  <button
                    onClick={() => removeMember(member.id)}
                    className="px-3 py-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors text-sm font-medium"
                  >
                    Remove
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
