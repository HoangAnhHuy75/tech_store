"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { MessageCircle, Search, Send } from "lucide-react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";

import { ChatMessage, ChatUser } from "@/services/messageService";
import { WS_URL } from "@/lib/config";
import useUser from "@/hooks/useUser";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import useMessage from "@/hooks/useMessage";

export default function AdminMessagesPage() {
  const pathname = usePathname();
  const token = useAuthStore((state) => state.token);

  const { currentUser, fetchCurrentUser } = useUser();

  const {conversationUsers, fetchConversationUsers, conversation, setConversation,fetchCoversation,} = useMessage();

  const [selectedUser, setSelectedUser] = useState<ChatUser | null>(null);
  const [search, setSearch] = useState("");
  const [content, setContent] = useState("");

  const endRef = useRef<HTMLDivElement>(null);
  const stompClientRef = useRef<Client | null>(null);
  const selectedUserRef = useRef<ChatUser | null>(null);

  // Cập nhật khách hàng đang được chọn vào ref
  useEffect(() => {
    selectedUserRef.current = selectedUser;
  }, [selectedUser]);

  // Lấy thông tin Admin
  useEffect(() => {
    if (!token || !pathname.startsWith("/admin")) return;
    fetchCurrentUser();
  }, [token, pathname, fetchCurrentUser]);

  // Lấy danh sách khách hàng đã nhắn tin
  useEffect(() => {
    if (currentUser?.id == null) return;
    fetchConversationUsers(currentUser.id, search);
  }, [currentUser?.id, search, fetchConversationUsers]);

  // Kết nối WebSocket cho Admin
  useEffect(() => {
    if (currentUser?.id == null) return;
    const adminId = currentUser.id;

    const client = new Client({
      webSocketFactory: () =>
        new SockJS(`${WS_URL}?userId=${adminId}`),

      reconnectDelay: 5000,

      onConnect: () => {
        console.log("Admin WebSocket connected");

        client.subscribe("/user/queue/messages", (message) => {
          const newMessage: ChatMessage = JSON.parse(message.body);

          const selected = selectedUserRef.current;

          // Cập nhật danh sách khách hàng khi có tin nhắn mới
          fetchConversationUsers(adminId, search);

          // Chỉ hiển thị nếu tin nhắn thuộc cuộc trò chuyện đang mở
          if (
            selected &&
            (
              (newMessage.senderId === selected.id && newMessage.receiverId === adminId) ||
              (newMessage.senderId === adminId && newMessage.receiverId === selected.id)
            )
          ){
            setConversation((prev) => {
              if (prev.some((item) => item.id === newMessage.id)) {
                return prev;
              }
              return [...prev, newMessage];
            });
          }
        });
      },

      onStompError: (frame) => {
        console.error("Admin STOMP error:", frame.headers["message"]);
      },

      onWebSocketError: (error) => {
        console.error("Admin WebSocket error:", error);
      },
    });

    stompClientRef.current = client;
    client.activate();

    return () => {
      stompClientRef.current = null;
      void client.deactivate();
    };
  }, [currentUser?.id, fetchConversationUsers, setConversation]);

  // Tải lịch sử tin nhắn khi chọn khách hàng
  useEffect(() => {
    if (currentUser?.id == null || selectedUser === null) return;
    setConversation([]);
    fetchCoversation(currentUser.id, selectedUser.id);
  }, [currentUser?.id, selectedUser, setConversation, fetchCoversation]);

  // Cuộn xuống tin nhắn mới nhất
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation]);

  // Gửi tin nhắn bằng STOMP WebSocket
  const submit = (event: FormEvent) => {
    event.preventDefault();

    const text = content.trim();
    const client = stompClientRef.current;

    if (!text || currentUser?.id == null || selectedUser === null) {
      return;
    }

    if (!client?.connected) {
      console.error("Admin WebSocket chưa kết nối");
      return;
    }

    client.publish({
      destination: "/app/chat",
      body: JSON.stringify({
        senderId: currentUser.id,
        receiverId: selectedUser.id,
        content: text,
      }),
    });

    setContent("");
  };

  return (
    <>
      <header className="flex h-16 items-center border-b bg-white px-8">
        <h1 className="text-lg font-semibold text-gray-900">
          Tin nhắn
        </h1>
      </header>

      <main className="p-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-900">
            Hộp thư hỗ trợ
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Quản lý các cuộc trò chuyện với khách hàng.
          </p>
        </div>

        <div className="grid h-[calc(100vh-12rem)] min-h-[520px] grid-cols-[280px_1fr] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          {/* Danh sách khách hàng */}
          <aside className="border-r border-slate-200">
            <div className="border-b p-4">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />

                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Tìm khách hàng"
                  className="w-full rounded-xl bg-slate-100 py-2 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-blue-200"
                />
              </div>
            </div>

            <div className="overflow-y-auto">
              {conversationUsers.length === 0 ? (
                <p className="p-5 text-center text-sm text-slate-500">
                  Chưa có cuộc trò chuyện.
                </p>
              ) : (
                conversationUsers.map((user) => (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => setSelectedUser(user)}
                    className={`flex w-full items-center gap-3 border-b border-slate-100 px-4 py-3 text-left hover:bg-blue-50 ${
                      selectedUser?.id === user.id
                        ? "bg-blue-50"
                        : ""
                    }`}
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-600">
                      {(user.name || user.username || "U")
                        .charAt(0)
                        .toUpperCase()}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {user.name ||
                          user.username ||
                          `Người dùng #${user.id}`}
                      </p>

                      <p className="text-xs text-slate-500">
                        ID: {user.id}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </aside>

          {/* Nội dung cuộc trò chuyện */}
          <section className="flex min-w-0 min-h-0 flex-col">
            {selectedUser ? (
              <>
                <div className="flex items-center gap-3 border-b px-5 py-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-600">
                    {(selectedUser.name || "U")
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div>
                    <p className="text-xl font-semibold text-slate-900">
                      {selectedUser.name ||
                        `Người dùng #${selectedUser.id}`}
                    </p>

                    <p className="text-xs font-extralight">
                      Hỗ trợ khách hàng
                    </p>
                  </div>
                </div>

                <div className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-slate-50 p-6">
                  {conversation.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${
                        message.senderId === currentUser?.id
                          ? "justify-end"
                          : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-[70%] rounded-2xl px-4 py-2.5 text-sm ${
                          message.senderId === currentUser?.id
                            ? "rounded-br-sm bg-blue-600 text-white"
                            : "rounded-bl-sm bg-white text-slate-700 shadow-sm"
                        }`}
                      >
                        {message.content}
                      </div>
                    </div>
                  ))}

                  <div ref={endRef} />
                </div>

                <form
                  onSubmit={submit}
                  className="flex gap-3 border-t bg-white p-4"
                >
                  <input
                    value={content}
                    onChange={(event) => setContent(event.target.value)}
                    placeholder="Nhập nội dung trả lời..."
                    className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                  />

                  <button
                    type="submit"
                    disabled={!content.trim()}
                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                    Gửi
                  </button>
                </form>
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center text-center text-slate-400">
                <MessageCircle className="h-12 w-12" />

                <p className="mt-3 font-medium">
                  Chọn một khách hàng để bắt đầu
                </p>

                <p className="mt-1 text-sm">
                  Các tin nhắn mới sẽ xuất hiện trong danh sách bên trái.
                </p>
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
}