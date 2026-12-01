import { useCallback, useState } from "react";
import { ChatMessage, ChatUser, getConversation, getMessageUsers } from "@/services/messageService";
export default function useMessage() {

    const [conversation, setConversation] = useState<ChatMessage[]>([]);
    const [conversationUsers, setConversationUsers] = useState<ChatUser[]>([]);

    const fetchCoversation = useCallback(async (userId: number, adminId: number) => {
        try {
            const response = await getConversation(userId, adminId);
            setConversation(response)
        } catch (error) {
            console.log(error);
        }
    }, []);

    const fetchConversationUsers = useCallback(async (userId: number, key: string | "") => {
        try {
            const response = await getMessageUsers(userId, key);
            setConversationUsers(response)
        } catch (error) {
            console.log(error);
        }
    }, []);

    return { conversation, setConversation, fetchCoversation, conversationUsers, setConversationUsers, fetchConversationUsers }
}