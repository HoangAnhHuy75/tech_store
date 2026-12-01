"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createUser, updateUser, type User, type UserRequest } from "@/services/userService";

export default function UserForm({ user, onSaved }: { user?: User | null; onSaved: () => void }) {
  const [name, setName] = useState(user?.name ?? "");
  const [username, setUsername] = useState(user?.username ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [password, setPassword] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    setError(null);
    const data: UserRequest = {
      name: name.trim(),
      username: username.trim(),
      phone: phone.trim(),
      password,
      roleNames: [],
    };

    try {
      if (user) await updateUser(user.id, data);
      else await createUser({ ...data, password });
      onSaved();
    } catch (cause) {
      console.error("Không thể lưu người dùng:", cause);
      setError("Không thể lưu người dùng. Hãy kiểm tra dữ liệu và thử lại.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="space-y-1.5">
        <Label htmlFor="user-name">Tên người dùng</Label>
        <Input id="user-name" autoComplete="name" required value={name} onChange={(event) => setName(event.target.value)} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="user-username">Username</Label>
        <Input id="user-username" autoComplete="username" required disabled={Boolean(user)} value={username} onChange={(event) => setUsername(event.target.value)} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="user-phone">Số điện thoại</Label>
        <Input id="user-phone" type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="user-password">{user ? "Mật khẩu mới (bắt buộc theo API hiện tại)" : "Mật khẩu"}</Label>
        <Input id="user-password" type="password" autoComplete="new-password" required minLength={6} value={password} onChange={(event) => setPassword(event.target.value)} />
      </div>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <div className="flex justify-end pt-2">
        <Button type="submit" disabled={isSaving}>{isSaving ? "Đang lưu..." : user ? "Lưu thay đổi" : "Thêm người dùng"}</Button>
      </div>
    </form>
  );
}
