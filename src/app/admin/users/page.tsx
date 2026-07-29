"use client";

import React, { useEffect, useState } from "react";
import { Search, ChevronRight, Ban, Trash2 } from "lucide-react";
import Link from "next/link";
import api from "@/lib/api";
import toast from "react-hot-toast";
import { DeleteConfirmModal } from "@/components/ui/Modal";
import { ErrorState } from "@/components/ui/ErrorState";
import type { AdminUser } from "@/types";

const border = "0.5px solid #E5E3DC";

// Backend returns raw Mongoose documents ("_id", not "id"); normalize so
// keys, links, and the disable/delete actions all get a real id.
const normalizeUser = (raw: AdminUser & { _id?: string }): AdminUser => ({
  ...raw,
  id: raw.id ?? raw._id ?? "",
});

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);

  const handleToggleStatus = async (u: AdminUser) => {
    const nextStatus = u.status === "active" ? "suspended" : "active";
    try {
      await api.patch(`/admin/users/${u.id}`, { status: nextStatus });
      setUsers((prev) =>
        prev.map((x) => (x.id === u.id ? { ...x, status: nextStatus } : x))
      );
      toast.success(
        nextStatus === "active" ? "Account re-enabled" : "Account disabled"
      );
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/admin/users/${deleteTarget.id}`);
      setUsers((prev) => prev.filter((x) => x.id !== deleteTarget.id));
      toast.success("User deleted");
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
  };

  const loadUsers = () => {
    setLoading(true);
    setError(null);
    api
      .get<{ success: boolean; total: number; page: number; users: AdminUser[] }>(
        "/admin/users"
      )
      .then((r) => setUsers(r.data.users.map(normalizeUser)))
      .catch(() => {
        setError(
          "We couldn't load the user list. Please check your connection and try again."
        );
        toast.error("Could not load users");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filtered = users.filter((u) => {
    const matchSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === "all" || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif italic text-[36px] text-obsidian leading-none mb-1">Users</h1>
        <p className="text-[13px] font-sans font-light text-stone">
          {users.length} registered accounts
        </p>
      </div>

      <div className="flex items-center gap-3 mb-6">
        <div className="flex items-center h-10 bg-white rounded-lg flex-1 max-w-[360px]" style={{ border }}>
          <Search className="h-4 w-4 text-stone ml-3.5 flex-shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email"
            className="flex-1 h-full px-3 text-[13px] font-sans font-light text-obsidian placeholder:text-stone/50 focus:outline-none bg-transparent"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="h-10 px-3 text-[12px] font-sans text-obsidian bg-white rounded-lg appearance-none cursor-pointer focus:outline-none"
          style={{ border }}
        >
          <option value="all">All roles</option>
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      {error ? (
        <div className="bg-white rounded-xl" style={{ border }}>
          <ErrorState message={error} onRetry={loadUsers} />
        </div>
      ) : (
      <div className="bg-white rounded-xl overflow-hidden" style={{ border }}>
        <table className="w-full">
          <thead>
            <tr style={{ borderBottom: border }}>
              {["Name", "Email", "Role", "Status", "Joined", ""].map((h) => (
                <th
                  key={h}
                  className="text-left text-[11px] font-sans font-normal text-stone tracking-[0.06em] px-5 py-3.5"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} style={{ borderBottom: border }}>
                    {Array.from({ length: 6 }).map((__, j) => (
                      <td key={j} className="px-5 py-4">
                        <div className="h-3 bg-parchment/70 rounded animate-pulse w-24" />
                      </td>
                    ))}
                  </tr>
                ))
              : filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-ivory/60 transition-colors" style={{ borderBottom: border }}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-full bg-emerald flex items-center justify-center text-white text-[11px] font-sans font-medium flex-shrink-0">
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-[13px] font-sans text-obsidian">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-[12px] font-sans font-light text-stone">{u.email}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`text-[10px] font-sans font-medium tracking-[0.04em] px-2 py-0.5 rounded-full ${
                          u.role === "admin"
                            ? "bg-ruby-light text-ruby"
                            : "bg-parchment text-stone"
                        }`}
                      >
                        {u.role === "admin" ? "Admin" : "User"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`text-[10px] font-sans font-medium tracking-[0.04em] px-2 py-0.5 rounded-full ${
                          u.status === "active"
                            ? "bg-emerald-light text-emerald"
                            : u.status === "suspended"
                            ? "bg-ruby-light text-ruby"
                            : "bg-parchment text-stone"
                        }`}
                      >
                        {u.status === "active"
                          ? "Active"
                          : u.status === "suspended"
                          ? "Suspended"
                          : "Inactive"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-[12px] font-sans font-light text-stone">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 justify-end">
                        <button
                          onClick={() => handleToggleStatus(u)}
                          className="p-1.5 rounded-lg text-stone hover:text-obsidian hover:bg-ivory transition-colors"
                          title={
                            u.status === "active"
                              ? "Disable account"
                              : "Enable account"
                          }
                        >
                          <Ban className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(u)}
                          className="p-1.5 rounded-lg text-ruby hover:bg-ruby-light transition-colors"
                          title="Delete user"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        <Link
                          href={`/admin/users/${u.id}`}
                          className="p-1.5 rounded-lg text-stone hover:text-obsidian hover:bg-ivory transition-colors"
                          title="View details"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
        {!loading && filtered.length === 0 && (
          <div className="py-16 text-center">
            <p className="text-[13px] font-sans font-light text-stone">
              {users.length === 0 ? "No users found." : "No users match your search."}
            </p>
          </div>
        )}
      </div>
      )}

      <DeleteConfirmModal
        isOpen={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete this user?"
        description={`This will permanently remove ${
          deleteTarget?.name || "this user"
        } and all of their data. This cannot be undone.`}
      />
    </div>
  );
}
