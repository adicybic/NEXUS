import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

interface GroupSettingsProps {
  groupId: string;
  group: any;
  onUpdate: (group: any) => void;
}

export default function GroupSettings({
  groupId,
  group,
  onUpdate,
}: GroupSettingsProps) {
  const [name, setName] = useState(group?.name || "");
  const [description, setDescription] = useState(group?.description || "");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error("Group name is required");
      return;
    }

    setSaving(true);
    try {
      const { data, error } = await supabase
        .from("groups")
        .update({
          name: name.trim(),
          description: description.trim(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", groupId)
        .select()
        .single();

      if (error) throw error;

      toast.success("Group updated successfully");
      onUpdate(data);
    } catch (err) {
      console.error("Error updating group:", err);
      toast.error("Failed to update group");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure? This action cannot be undone.")) {
      return;
    }

    setDeleting(true);
    try {
      // Delete group members first
      await supabase.from("group_members").delete().eq("group_id", groupId);

      // Delete group
      const { error } = await supabase.from("groups").delete().eq("id", groupId);

      if (error) throw error;

      toast.success("Group deleted successfully");
      window.location.href = "/admin";
    } catch (err) {
      console.error("Error deleting group:", err);
      toast.error("Failed to delete group");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Basic Settings */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200">
        <h3 className="text-lg font-bold text-slate-900 mb-6">Group Settings</h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">
              Group Name
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter group name"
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
              rows={4}
              className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-transparent transition-all"
            />
          </div>

          <Button onClick={handleSave} disabled={saving} className="w-full">
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>

      {/* Group Info */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200">
        <h3 className="text-lg font-bold text-slate-900 mb-4">Group Information</h3>

        <div className="space-y-3">
          <div className="flex justify-between items-center py-3 border-b border-slate-100">
            <span className="text-sm text-slate-600">Group ID</span>
            <span className="text-sm font-mono text-slate-900">{groupId}</span>
          </div>

          <div className="flex justify-between items-center py-3 border-b border-slate-100">
            <span className="text-sm text-slate-600">Created</span>
            <span className="text-sm text-slate-900">
              {group?.created_at ? new Date(group.created_at).toLocaleDateString() : "—"}
            </span>
          </div>

          <div className="flex justify-between items-center py-3">
            <span className="text-sm text-slate-600">Last Updated</span>
            <span className="text-sm text-slate-900">
              {group?.updated_at ? new Date(group.updated_at).toLocaleDateString() : "—"}
            </span>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-red-50 rounded-2xl p-6 border border-red-200">
        <h3 className="text-lg font-bold text-red-900 mb-2">Danger Zone</h3>
        <p className="text-sm text-red-700 mb-4">
          Deleting a group will remove all members and associated data. This action cannot be undone.
        </p>

        <Button
          onClick={handleDelete}
          disabled={deleting}
          className="w-full bg-red-600 hover:bg-red-700 text-white"
        >
          {deleting ? "Deleting..." : "Delete Group"}
        </Button>
      </div>
    </div>
  );
}
