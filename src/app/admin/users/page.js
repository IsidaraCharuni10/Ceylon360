"use client";

import { useState, useMemo, useEffect } from "react";
import Navbar from "@/components/layout/Navbar";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { Search, Users } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "@/hooks/useTranslation";

const ROWS_PER_PAGE = 5;

export default function UserManagementPage() {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    async function loadUsers() {
      try {
        const res = await fetch("/api/admin/users");
        const data = await res.json();

        if (!res.ok) throw new Error();

        setUsers(data);
      } catch (err) {
        console.error(err);
        toast.error(t("admin.users.loadError"));
      }
    }

    loadUsers();
  }, [t]);

  const filteredUsers = useMemo(() => {
    return users.filter((user) =>
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase())
    );
  }, [search, users]);

  const totalPages = Math.ceil(filteredUsers.length / ROWS_PER_PAGE);
  const paginatedUsers = filteredUsers.slice(
    (page - 1) * ROWS_PER_PAGE,
    page * ROWS_PER_PAGE
  );

  function handleSearch(value) {
    setSearch(value);
    setPage(1);
  }

  return (
    <div className="min-h-screen bg-[#f6f2ed] flex flex-col">
      <Navbar />

      <div className="flex flex-1 pt-16">
        <AdminSidebar />

        <main className="flex-1 p-8 overflow-x-hidden">
          <div className="max-w-7xl mx-auto w-full">

            <div className="flex items-center gap-3">
              <Users className="text-[#8b2942]" size={20} />
              <div>
                <h1 className="text-xl font-semibold text-[#3b2f2a]">
                  {t("admin.users.title")}
                </h1>
                <p className="text-sm text-[#7a6f66]">
                  {t("admin.users.description")}
                </p>
              </div>
            </div>

            <div className="mt-6 bg-white border border-[#e7e2dc] rounded-2xl p-6">
              <div className="relative">
                <Search
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7a6f66]"
                />
                <input
                  value={search}
                  onChange={(e) => handleSearch(e.target.value)}
                  placeholder={t("admin.users.searchPlaceholder")}
                  className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#f4f1ed] border border-[#e7e2dc] focus:outline-none focus:border-[#8b2942]"
                />
              </div>
            </div>

            <div className="mt-6 bg-white border border-[#e7e2dc] rounded-2xl p-6">

              <h2 className="text-sm font-medium text-[#3b2f2a] mb-4">
                {t("admin.users.allUsers")} ({filteredUsers.length})
              </h2>

              <div className="overflow-x-auto">
                <table className="min-w-[800px] w-full text-sm">
                  <thead className="text-xs text-[#7a6f66] border-b border-[#e7e2dc]">
                    <tr>
                      <th className="py-3 text-left">{t("admin.users.name")}</th>
                      <th className="py-3 text-left">{t("admin.users.email")}</th>
                      <th className="py-3 text-left">{t("admin.users.phone")}</th>
                      <th className="py-3 text-left">{t("admin.users.role")}</th>
                      <th className="py-3 text-left">{t("admin.users.joined")}</th>
                    </tr>
                  </thead>

                  <tbody>
                    {paginatedUsers.map((user) => (
                      <tr
                        key={user.id}
                        className="border-b border-[#f0ebe6]"
                      >
                        <td className="py-4">{user.name}</td>
                        <td className="py-4">{user.email}</td>
                        <td className="py-4">{user.phone}</td>

                        <td className="py-4">
                          <span className="px-3 py-1 text-xs rounded-full bg-gray-100">
                            {user.role}
                          </span>
                        </td>

                        <td className="py-4">
                          {new Date(user.joined).toLocaleDateString("en-LK")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="flex justify-between items-center mt-6 text-sm">
                  <span>
                    {t("admin.users.page")} {page} {t("admin.users.of")} {totalPages}
                  </span>

                  <div className="flex gap-2">
                    <button
                      disabled={page === 1}
                      onClick={() => setPage(page - 1)}
                      className="px-3 py-1 border rounded"
                    >
                      {t("admin.users.prev")}
                    </button>

                    <button
                      disabled={page === totalPages}
                      onClick={() => setPage(page + 1)}
                      className="px-3 py-1 border rounded"
                    >
                      {t("admin.users.next")}
                    </button>
                  </div>
                </div>
              )}

            </div>

          </div>
        </main>
      </div>
    </div>
  );
}