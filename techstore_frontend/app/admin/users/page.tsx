"use client";

import {useEffect, useState } from "react";
import { Eye, LoaderCircle, Pencil, Trash2, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import useUser from "@/hooks/useUser";
import { UserType, type User } from "@/services/userService";
import UserForm from "@/components/user/userForm";


export default function AdminUsersPage() {
  const { users, isLoading, fetchUsers } = useUser();
  const [username, setUsername] = useState("");
  const [userType, setUserType] = useState<UserType | "">("");
  // const [searchVersion, setSearchVersion] = useState(0);
  const [dialog, setDialog] = useState<"create" | "edit" | "details" | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  useEffect(() => {
    void fetchUsers(username, userType);
  }, [fetchUsers, username, userType]);

  // const applyFilters = () => {
  //   setUsername(username.trim());
  //   setUserType(userType);
  //   setSearchVersion((version) => version + 1);
  // };

  const openDialog = (type: "edit" | "details", user: User) => {
    setSelectedUser(user);
    setDialog(type);
  };


  const closeAndReload = () => {
    setDialog(null);
  };

  return (
    <div className="min-h-full bg-slate-50 p-4 sm:p-8">
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-2"><UsersRound className="h-6 w-6 text-blue-600" /></div>
            <h1 className="text-2xl font-bold text-gray-900">Quản lý người dùng</h1>
          </div>
          <p className="mt-2 text-sm text-gray-500">Tìm kiếm, xem và cập nhật thông tin người dùng.</p>
        </div>
      </div>

      <section className="mb-5 rounded-xl border bg-white p-4 shadow-sm">
        <div className="grid items-end gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
          <div className="min-w-0">
            <label htmlFor="user-username-search" className="mb-1.5 block text-xs font-medium text-gray-500">Tìm theo username</label>
            <Input id="user-username-search" onChange={(event) => setUsername(event.target.value)} placeholder="Nhập username..." className="h-10 min-w-0" />
          </div>
          <label className="min-w-0">
            <span className="mb-1.5 block text-xs font-medium text-gray-500">Lọc theo loại user</span>
            <select value={userType} onChange={(event) => setUserType(event.target.value as UserType | "")} className="h-10 w-full rounded-lg border border-input bg-white px-3 text-sm text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <option value="">Tất cả loại user</option>
              {Object.values(UserType).map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead className="border-b bg-gray-50">
              <tr>
                {["Tên user", "Username", "Loại user", "SĐT", "Hành động"].map((heading) => <th key={heading} className="px-5 py-4 text-center text-sm font-semibold text-gray-700">{heading}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y">
              {isLoading ? (
                <tr><td colSpan={5} className="px-6 py-12 text-center text-sm text-gray-500"><LoaderCircle className="mr-2 inline h-4 w-4 animate-spin" />Đang tải người dùng...</td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-12 text-center text-sm text-gray-500">Không tìm thấy người dùng phù hợp.</td></tr>
              ) : users.map((user) => (
                <tr key={user.id} className="transition hover:bg-gray-50">
                  <td className="px-5 py-4 text-center font-medium text-gray-900">{user.name || "—"}</td>
                  <td className="px-5 py-4 text-center text-gray-600">{user.username || "—"}</td>
                  <td className="px-5 py-4 text-center"><span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">{user.userType}</span></td>
                  <td className="px-5 py-4 text-center text-gray-600">{user.phone || "—"}</td>
                  <td className="px-5 py-4"><div className="flex justify-center gap-2">
                    <Button variant="outline" size="icon" title="Xem chi tiết" aria-label={`Xem chi tiết ${user.name}`} onClick={() => openDialog("details", user)}><Eye className="h-4 w-4" /></Button>
                    <Button variant="outline" size="icon" title="Sửa" aria-label={`Sửa ${user.name}`} onClick={() => openDialog("edit", user)}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="outline" size="icon" title="Backend chưa hỗ trợ API xóa" aria-label={`Xóa ${user.name}`} className="text-red-500 hover:text-red-600"><Trash2 className="h-4 w-4" /></Button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={dialog === "create" || dialog === "edit"} onOpenChange={(open) => { if (!open) setDialog(null); }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader><DialogTitle>{dialog === "edit" ? "Sửa thông tin người dùng" : "Thêm người dùng"}</DialogTitle></DialogHeader>
          <UserForm key={`${dialog}-${selectedUser?.id ?? "new"}`} user={dialog === "edit" ? selectedUser : null} onSaved={closeAndReload} />
        </DialogContent>
      </Dialog>

      <Dialog open={dialog === "details"} onOpenChange={(open) => { if (!open) setDialog(null); }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>Chi tiết người dùng</DialogTitle></DialogHeader>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-4 rounded-lg border bg-slate-50 p-5 text-center text-sm">
            <dt className="self-center font-medium text-gray-500">Tên user</dt><dd className="self-center break-words text-gray-900">{selectedUser?.name || "—"}</dd>
            <dt className="self-center font-medium text-gray-500">Username</dt><dd className="self-center break-all text-gray-900">{selectedUser?.username || "—"}</dd>
            <dt className="self-center font-medium text-gray-500">Loại user</dt><dd className="self-center break-words text-gray-900">{selectedUser ? selectedUser.userType : "—"}</dd>
            <dt className="self-center font-medium text-gray-500">Số điện thoại</dt><dd className="self-center break-words text-gray-900">{selectedUser?.phone || "—"}</dd>
          </dl>
        </DialogContent>
      </Dialog>
    </div>
  );
}
