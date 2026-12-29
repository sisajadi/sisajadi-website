import { io } from "socket.io-client";

/*
| Koneksi Socket.io ke backend. Tidak dipakai di mode demo
| (VITE_API_BASE_URL belum diisi); chat disimpan di browser.
|
| Event yang dikirim dan diterima (dua arah, payload sama):
|   chat:message  { conversation: { id, buyer, seller, material }, message }
|   chat:offer    { conversationId, messageId, status: "accepted" | "rejected" }
| Server meneruskan event ke pembeli & mitra di percakapan itu.
*/

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const createSocket = (token) =>
  API_BASE_URL
    ? io(new URL(API_BASE_URL, window.location.origin).origin, {
        auth: { token },
      })
    : null;
