import { createContext, useContext, useMemo } from "react";
import { useAuth } from "./AuthContext";
import { usePersistentState } from "../hooks/usePersistentState";
import { useSocket } from "../hooks/useSocket";
import { IS_DEMO_AUTH } from "../services/authService";
import { MOCK_CONVERSATIONS } from "../utils/mockSellerData";
import { getSellerId, getStoreName } from "../utils/seller";

const ChatContext = createContext(null);

const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const lastTime = (conversation) => conversation.messages.at(-1)?.at || "";

// Pesan dengan id yang sama diabaikan, jadi aman bila server mengirim balik
const applyMessage = (list, { conversation, message }) => {
  const existing = list.find((item) => item.id === conversation.id);
  if (existing?.messages.some((item) => item.id === message.id)) return list;

  const base = existing || { unread: { buyer: 0, seller: 0 }, messages: [] };
  const receiver = message.from === "buyer" ? "seller" : "buyer";
  const updated = {
    ...base,
    ...conversation,
    messages: [...base.messages, message],
    unread: { ...base.unread, [receiver]: base.unread[receiver] + 1 },
  };
  return [updated, ...list.filter((item) => item.id !== conversation.id)];
};

const applyOffer = (list, { conversationId, messageId, status }) =>
  list.map((conversation) =>
    conversation.id !== conversationId
      ? conversation
      : {
          ...conversation,
          messages: conversation.messages.map((message) =>
            message.id === messageId && message.offer?.status === "pending"
              ? { ...message, offer: { ...message.offer, status } }
              : message
          ),
        }
  );

export function ChatProvider({ children }) {
  const { user, role, token } = useAuth();
  const [list, setList] = usePersistentState(
    IS_DEMO_AUTH ? "demo_chats" : "chats",
    IS_DEMO_AUTH ? MOCK_CONVERSATIONS : []
  );
  const { emit } = useSocket(token, {
    "chat:message": (payload) => setList((prev) => applyMessage(prev, payload)),
    "chat:offer": (payload) => setList((prev) => applyOffer(prev, payload)),
  });

  const side = role === "seller" ? "seller" : "buyer";
  const myId = side === "seller" ? getSellerId(user) : user?.id;

  const conversations = useMemo(
    () =>
      user
        ? list
            .filter((item) => String(item[side].id) === String(myId))
            // Mitra tidak perlu melihat obrolan yang belum ada isinya
            .filter((item) => side === "buyer" || item.messages.length > 0)
            .sort((a, b) => lastTime(b).localeCompare(lastTime(a)))
        : [],
    [list, side, myId, user]
  );

  const unreadCount = conversations.reduce(
    (sum, item) => sum + item.unread[side],
    0
  );

  // Pembeli membuka chat dari halaman bahan atau etalase
  const openConversation = ({ seller, material }) => {
    const id = `${user.id}-${seller.id}`;
    setList((prev) => {
      const existing = prev.find((item) => item.id === id);
      const conversation = {
        unread: { buyer: 0, seller: 0 },
        messages: [],
        ...existing,
        id,
        buyer: { id: user.id, name: user.name },
        seller,
        material: material || existing?.material || null,
      };
      return [conversation, ...prev.filter((item) => item.id !== id)];
    });
    return id;
  };

  const sendMessage = (conversation, content) => {
    const { id, buyer, seller, material } = conversation;
    const payload = {
      conversation: { id, buyer, seller, material },
      message: {
        id: newId(),
        from: side,
        at: new Date().toISOString(),
        ...content,
      },
    };
    setList((prev) => applyMessage(prev, payload));
    emit("chat:message", payload);
  };

  const respondOffer = (conversationId, messageId, status) => {
    const payload = { conversationId, messageId, status };
    setList((prev) => applyOffer(prev, payload));
    emit("chat:offer", payload);
  };

  const markRead = (conversationId) =>
    setList((prev) =>
      prev.some((item) => item.id === conversationId && item.unread[side] > 0)
        ? prev.map((item) =>
            item.id === conversationId
              ? { ...item, unread: { ...item.unread, [side]: 0 } }
              : item
          )
        : prev
    );

  return (
    <ChatContext.Provider
      value={{
        side,
        myName: side === "seller" ? getStoreName(user) : user?.name,
        conversations,
        unreadCount,
        openConversation,
        sendMessage,
        respondOffer,
        markRead,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);
  if (!context) throw new Error("useChat harus digunakan di dalam ChatProvider");
  return context;
}
