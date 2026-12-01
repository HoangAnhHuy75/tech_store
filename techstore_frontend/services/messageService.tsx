import apiClient from "@/lib/axios";

export interface ChatUser {
  id: number;
  name: string | null;
  username?: string;
};

export interface ChatMessage {
  id: number;
  senderId: number;
  receiverId: number;
  content: string;
  createAt: string;
};

export const getConversation = async (senderId: number, receiverId: number) => {
  const params = {
    senderId: senderId,
    receiverId: receiverId,
  };
  const response = await apiClient.get("/messages/conversation", { params });
  return response.data.result as ChatMessage[];
}

export async function getMessageUsers(userId: number, key: string | "") {
  const params: { key?: string } = {};
  if (key != "") {
    params.key = key;
  }  
  const response = await apiClient.get(`/messages/${userId}`, { params });
  return response.data.result;
}


