import { useCallback, useState } from "react";
import {
  findUsers,
  getCurrentUser,
  getAdministrator,
  UserType,
  type User,
} from "@/services/userService";

export default function useUser() {
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User>();
  const [admin, setAdmin] = useState<User>();
  const [isLoading, setIsLoading] = useState(false);

  const fetchUsers = useCallback(async (name: string, userType: UserType | "") => {
    setIsLoading(true);
    try {
      const data = await findUsers(name, userType);
      setUsers(data);
    } catch (error) {
      console.error("Không thể tải danh sách người dùng:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchCurrentUser = useCallback(async () => {
    try {
      const data = await getCurrentUser();
      setCurrentUser(data);
    } catch (error) {
      console.error("Không thể tải thông tin người dùng:", error);
    }
  }, []);

  const fetchAdmin = useCallback(async () => {
    try {
      const data = await getAdministrator();
      setAdmin(data);
    } catch (error) {
      console.error("Không thể tải thông tin admin:", error);
    }
  }, []);

  return {
    users,
    currentUser,
    admin,
    isLoading,
    fetchUsers,
    fetchCurrentUser,
    fetchAdmin,
  };
}