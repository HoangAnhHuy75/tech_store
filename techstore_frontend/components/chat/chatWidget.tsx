"use client";
import { FormEvent, useEffect, useRef, useState } from "react";
import { MessageCircle, Send, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { useAuthStore } from "@/stores/authStore";
import { ChatMessage } from "@/services/messageService";
import { WS_URL } from "@/lib/config";
import useMessage from "@/hooks/useMessage";
import useUser from "@/hooks/useUser";

export default function ChatWidget() {
  const pathname = usePathname();
  const token = useAuthStore((state) => state.token);

  const { conversation, setConversation, fetchCoversation } = useMessage();
  const { currentUser, admin, fetchCurrentUser, fetchAdmin } = useUser();

  const [open, setOpen] = useState(false);
  const [content, setContent] = useState("");

  const endRef = useRef<HTMLDivElement>(null);
  const stompClientRef = useRef<Client | null>(null);

  // Lấy thông tin User và Admin
  useEffect(() => {
    if (!token || pathname.startsWith("/admin")) return;
    fetchAdmin();
    fetchCurrentUser();
  }, [pathname, token, fetchAdmin, fetchCurrentUser]);

  useEffect(() => {
    if (!open || !currentUser?.id || !admin?.id) return;
    fetchCoversation(currentUser.id, admin.id);
  }, [open, currentUser?.id, admin?.id, fetchCoversation]);

  // Kết nối WebSocket và tải lịch sử
  useEffect(() => {
    if (!open || currentUser?.id === null || admin?.id === null || !token) {
      return;
    }

    // Tạo STOMP client
    const client = new Client({
      webSocketFactory: () => new SockJS(`${WS_URL}?userId=${currentUser?.id}`),
      reconnectDelay: 5000,

      onConnect: () => {
        console.log("WebSocket connected");

        // Subscribe để nhận tin nhắn
        client.subscribe("/user/queue/messages", (message) => {
          const newMessage: ChatMessage = JSON.parse(message.body);

          setConversation((prev) => {
            // Tránh thêm tin nhắn trùng ID
            if (prev.some((item) => item.id === newMessage.id)) {
              return prev;
            }

            return [...prev, newMessage];
          });
        });
      },

      onStompError: (frame) => {
        console.error("STOMP error:", frame.headers["message"]);
      },

      onWebSocketError: (error) => {
        console.error("WebSocket error:", error);
      },
    });

    stompClientRef.current = client;
    client.activate();

    // Ngắt kết nối khi đóng chat hoặc component bị unmount
    return () => {
      // active = false;
      stompClientRef.current = null;
      void client.deactivate();
    };
  }, [open, currentUser?.id, admin?.id, token, setConversation]);

  // Cuộn xuống tin nhắn mới nhất
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation]);

  if (!token || pathname.startsWith("/admin") || currentUser?.id === null || admin?.id === null) {
    return null;
  }

  // Gửi tin nhắn bằng STOMP
  const submit = (event: FormEvent) => {
    event.preventDefault();

    const text = content.trim();
    const client = stompClientRef.current;

    if (!text || !client?.connected) return;

    client.publish({
      destination: "/app/chat",
      body: JSON.stringify({
        senderId: currentUser?.id,
        receiverId: admin?.id,
        content: text,
      }),
    });

    setContent("");
  };

  return (
    <div className="fixed right-6 top-20 z-[60] flex flex-col items-end">
      {open && (
        <div className="mb-3 flex h-[min(520px,calc(100vh-7rem))] w-[min(360px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-blue-600 px-4 py-3 text-white">
            <div>
              <p className="font-semibold">Hỗ trợ TechStore</p>
              <p className="text-xs text-blue-100">
                Chúng tôi sẽ phản hồi sớm
              </p>
            </div>

            <button
              type="button"
              aria-label="Đóng chat"
              onClick={() => setOpen(false)}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4">
            {conversation.length === 0 && (
              <p className="pt-8 text-center text-sm text-slate-500">
                Hãy gửi tin nhắn cho admin.
              </p>
            )}

            {conversation.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.senderId === currentUser?.id
                  ? "justify-end"
                  : "justify-start"
                  }`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${message.senderId === currentUser?.id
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
            className="flex gap-2 border-t bg-white p-3"
          >
            <input
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Nhập tin nhắn..."
              className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />

            <button
              type="submit"
              aria-label="Gửi tin nhắn"
              className="rounded-xl bg-blue-600 p-2 text-white hover:bg-blue-700"
              disabled={!content.trim()}
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        aria-label="Mở chat với admin"
        onClick={() => setOpen((value) => !value)}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg transition hover:scale-105 hover:bg-blue-700"
      >
        <MessageCircle className="h-6 w-6" />
      </button>
    </div>
  );
}
