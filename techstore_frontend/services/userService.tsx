import apiClient from "@/lib/axios";


export interface User {
  id: number;
  name: string;
  username: string;
  email: string | null;
  phone: string | null;
  userType: UserType;
  roles?: { name: string; description?: string }[];
}

export interface UserRequest {
  name: string;
  username: string;
  phone: string;
  password: string;
  roleNames: string[];
}

export enum UserType {
  NORMAL = "NORMAL",
  BRONZE = "BRONZE",
  SILVER = "SILVER",
  GOLD = "GOLD",
  ALL = "ALL",
}

export const findUsers = async (username: string, userType: UserType | "") => {
  const params: { username?: string; userType?: UserType } = {};
  if (username !== "") {
    params.username = username;
  }
  if (userType !== "") {
    params.userType = userType;
  }
  const response = await apiClient.get("/users", {
    params,
  });
  return response.data.result as User[];
};

export const createUser = async (data: UserRequest) => {
  const response = await apiClient.post("/users", data);
  return response.data.result as User;
};

export const updateUser = async (id: number, data: UserRequest) => {
  const response = await apiClient.put(`/users/${id}`, data);
  return response.data.result as User;
};

export const getCurrentUser = async () => {
  const result = await apiClient.get("/users/me");
  return result.data.result as User;
};

export const getAdministrator = async () => {
  const result = await apiClient.get("/users/admin");
  return result.data.result as User;
};

