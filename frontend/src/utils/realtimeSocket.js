import { io } from "socket.io-client";
import { getApiBaseUrl } from "./apiBase";

let socketInstance = null;

export const getRealtimeSocket = () => {
  if (socketInstance) return socketInstance;
  const token = localStorage.getItem("token");
  const baseUrl = getApiBaseUrl();
  const socketOptions = {
    transports: ["websocket", "polling"],
    auth: {
      token: token ? `Bearer ${token}` : "",
    },
  };
  socketInstance = baseUrl ? io(baseUrl, socketOptions) : io(socketOptions);
  return socketInstance;
};

export const closeRealtimeSocket = () => {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
};
