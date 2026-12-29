import { useCallback, useEffect, useRef } from "react";
import { createSocket } from "../services/socket";

// Menyambung selama ada token. `handlers`: { "nama:event": (payload) => void }
export function useSocket(token, handlers) {
  const socketRef = useRef(null);
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  useEffect(() => {
    if (!token) return undefined;
    const socket = createSocket(token);
    if (!socket) return undefined;

    socketRef.current = socket;
    Object.keys(handlersRef.current).forEach((event) => {
      socket.on(event, (payload) => handlersRef.current[event](payload));
    });
    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [token]);

  const emit = useCallback(
    (event, payload) => socketRef.current?.emit(event, payload),
    []
  );

  return { emit };
}
