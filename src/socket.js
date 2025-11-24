// socket.js
import { io } from "socket.io-client";

let socket;

export const initSocket = () => {
  if (!socket) {
    // IMPORTANT: Make sure this URL matches your server's listen port
    socket = io(`${import.meta.env.VITE_API_SOCKET}`, {
      autoConnect: true, // You can set this to true since you're calling initSocket when ready
      withCredentials: true,
    });
    console.log("🔌 Socket initialized and attempting connection...");
  }
  return socket;
};

export const getSocket = () => {
  if (!socket)
    throw new Error("Socket not initialized. Call initSocket first.");
  return socket;
};
