import React, { useState, useEffect, useRef, lazy, Suspense } from "react";
import ChatPage from "../components/chat";
import "../App.css";
import MoreOptions from "../components/section/MoreOptions";
import MoreOptionsGroup from "../components/section/moreOptionsGroup";
import GroupSettings from "../components/groupSettings";

import axios from "axios";
import { MdDelete } from "react-icons/md";
import { getSocket, initSocket } from "../socket";
import {
  useGetCurrentUserDetailsQuery,
  useGetGroupDetailsQuery,
  useGetUserDetailsQuery,
} from "../redux/apiSlice";

const EmojiPicker = lazy(() => import("emoji-picker-react"));

function Page({ isShow }) {
  const [selUser, setSelUser] = useState(null);
  const [selGroup, setSelGroup] = useState(null);
  const [selectedUserDetails, setSelectedUserDetails] = useState(null);
  const [selectedGroupDetails, setSelectedGroupDetails] = useState(null);

  const [loadingDetails, setLoadingDetails] = useState(false);

  const [showMore, setShowMore] = useState(false);
  const [showMoreGroup, setShowMoreGroup] = useState(false);
  const [grpSettings, setGrpSettings] = useState(false);
  const [addMembers, setAddMembers] = useState(false);
  const [msg, setMsg] = useState("");
  const [messages, setMessages] = useState([]);
  const [senderDetailsCache, setSenderDetailsCache] = useState({});
  const [file, setFile] = useState(null);
  const [model, setModel] = useState("");
  const [friends, setFriends] = useState([]);
  const [sortedFriends, setSortedFriends] = useState([]);
  const [selMesseges, setSelMesseges] = useState([]);
  const [unreadCounts, setUnreadCounts] = useState({});
  const messagesEndRef = useRef(null);
  const [showPicker, setShowPicker] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [skip, setSkip] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [Pro, setPro] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [recentActivity, setRecentActivity] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typing, setTyping] = useState(false);

  const socket = useRef(null);
  const chatBoxRef = useRef(null);
  const moreOptionsRef = useRef(null);
  const moreOptionsGroupRef = useRef(null);
  const grpSettingsRef = useRef(null);
  const emojiPickerRef = useRef(null);

  const selUserRef = useRef(selUser);
  const selGroupRef = useRef(selGroup); // ADD a ref to track currently sending message temp IDs
  const sendingMsgIdsRef = useRef({});

  const { data: currentUserData, isLoading: isCurrentUserLoading } =
    useGetCurrentUserDetailsQuery({
      pollingInterval: 30000,
    });

  const {
    data: selUserData,
    isLoading: isSelUserLoading,
    isFetching: isSelUserFetching,
  } = useGetUserDetailsQuery(selUser, {
    skip: !selUser,
    pollingInterval: 30000,
  });

  const {
    data: selGroupData,
    isLoading: isSelGroupLoading,
    isFetching: isSelGroupFetching,
  } = useGetGroupDetailsQuery(selGroup, {
    skip: !selGroup,
    pollingInterval: 30000,
  });

  const user = currentUserData?.user;
  const usersel = selUserData?.user;
  const groupsel = selGroupData?.grp;

  useEffect(() => {
    if (selUser && usersel) {
      setSelectedUserDetails(usersel);
      setSelectedGroupDetails(null);
    } else if (selGroup && groupsel) {
      setSelectedGroupDetails(groupsel);
      setSelectedUserDetails(null);
    } else if (!selUser && !selGroup) {
      setSelectedUserDetails(null);
      setSelectedGroupDetails(null);
    }

    setLoadingDetails(isSelUserFetching || isSelGroupFetching);
  }, [
    selUser,
    selGroup,
    usersel,
    groupsel,
    isSelUserFetching,
    isSelGroupFetching,
  ]);

  useEffect(() => {
    selUserRef.current = selUser;
  }, [selUser]);
  useEffect(() => {
    selGroupRef.current = selGroup;
  }, [selGroup]);

  const limit = 20;

  const isLoading =
    loadingDetails ||
    isSelUserLoading ||
    isSelGroupLoading ||
    isCurrentUserLoading;
  const hasSelection = selUser || selGroup;

  const isNearBottom = () => {
    if (!chatBoxRef.current) return false;
    const { scrollTop, scrollHeight, clientHeight } = chatBoxRef.current;
    return scrollHeight - scrollTop - clientHeight < 100;
  };

  const scrollToBottom = (behavior = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  useEffect(() => {
    if (selUser || selGroup) {
      setSkip(0);
      setHasMore(true);
      setMessages([]);
      fetchMessages(0, true);
    }
  }, [selUser, selGroup]);

  const fetchSenderDetails = async (messageArray) => {
    const senderIdsToFetch = new Set();
    messageArray.forEach((m) => {
      if (m.senderId && !senderDetailsCache[m.senderId]) {
        senderIdsToFetch.add(m.senderId);
      }
    });

    if (senderIdsToFetch.size === 0) return;

    const ids = Array.from(senderIdsToFetch);
    const newDetails = {};

    for (const userId of ids) {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_REACT}userApi/getUserDetails`,
          {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId }),
          }
        );
        const data = await res.json();
        if (res.ok) {
          newDetails[userId] = data.user;
        }
      } catch (err) {
        console.error("Error fetching user details for ID:", userId, err);
      }
    }

    setSenderDetailsCache((prev) => ({ ...prev, ...newDetails }));
  };

  useEffect(() => {
    if (messages.length > 0) {
      fetchSenderDetails(messages);
    } // when opening a chat, mark messages as seen (for current selection)
    // We'll call markMessagesAsSeen inside the socket init effect whenever selection changes.
  }, [messages]);

  const fetchMessages = async (skipValue = 0, isInitial = false) => {
    if (!user?._id || (!selUser && !selGroup)) return;
    if (loadingMore) return;

    setLoadingMore(true);
    const isGroup = !!selGroup;
    const endpoint = isGroup
      ? `${import.meta.env.VITE_API_REACT}msgApi/getGrpMsg`
      : `${import.meta.env.VITE_API_REACT}msgApi/getMsg`;
    const body = isGroup
      ? { groupId: selGroup, limit, skip: skipValue }
      : { userA: user._id, userB: selUser, limit, skip: skipValue };

    try {
      const res = await axios.post(endpoint, body);
      const newMsgs = res.data.msg || [];

      if (newMsgs.length < limit) setHasMore(false);

      const reversedMsgs = newMsgs.reverse();

      const validReversedMsgs = reversedMsgs.filter((m) => m && m._id);

      if (isInitial) {
        // ensure messages include a status field
        const prepared = validReversedMsgs.map((m) => ({
          ...m,
          status: m.status || (m.senderId === user._id ? "sent" : "delivered"),
        }));
        setMessages(prepared);
        setSkip(limit);
        setTimeout(() => scrollToBottom("instant"), 100);
      } else {
        const oldScrollHeight = chatBoxRef.current.scrollHeight;
        const prepared = validReversedMsgs.map((m) => ({
          ...m,
          status: m.status || (m.senderId === user._id ? "sent" : "delivered"),
        }));
        setMessages((prev) => [...prepared, ...prev]);
        setSkip((prev) => prev + limit);

        setTimeout(() => {
          if (chatBoxRef.current) {
            chatBoxRef.current.scrollTop =
              chatBoxRef.current.scrollHeight - oldScrollHeight;
          }
        }, 100);
      }
    } catch (err) {
      console.error("Error fetching messages:", err);
    } finally {
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    if (!user?._id) return;
    const fetchFriends = async () => {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_REACT}userApi/getUserFrds`,
          {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
          }
        );
        const data = await res.json();
        if (res.ok) setFriends(data.user || []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchFriends();
  }, [user]);

  const handleUserSelect = (userId) => {
    setSelGroup(null);
    setSelUser(userId);
    setModel("UserModel");
    setMessages([]);
    setSelMesseges([]);
    setUnreadCounts((prev) => ({
      ...prev,
      [userId]: 0,
    }));
  };

  const handleGroupSelect = (groupId) => {
    setSelUser(null);
    setSelGroup(groupId);
    setModel("GroupModel");
    setMessages([]);
    setSelMesseges([]);
    setUnreadCounts((prev) => ({
      ...prev,
      [groupId]: 0,
    }));
  };

  useEffect(() => {
    console.log("rt", unreadCounts);
  }, [unreadCounts]);

  const handleScroll = () => {
    if (chatBoxRef.current.scrollTop === 0 && hasMore && !loadingMore) {
      fetchMessages(skip);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      const checkAndClose = (ref, setter) => {
        if (ref.current && !ref.current.contains(event.target)) {
          setter(false);
        }
      };

      checkAndClose(moreOptionsRef, setShowMore);
      checkAndClose(moreOptionsGroupRef, setShowMoreGroup);
      checkAndClose(grpSettingsRef, setGrpSettings);
      checkAndClose(emojiPickerRef, setShowPicker);
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []); // ---- SENDING MESSAGES: ensure local message with 'sending' status, server updates will change it ----

  // const sendMsg = async () => {
  //   if (!msg.trim() && !file) return;
  //   setIsSending(true); // create a temporary message id if backend doesn't return immediately

  //   const tempId = Date.now().toString(); // Add temp ID to the ref for later check in socket listener
  //   sendingMsgIdsRef.current[tempId] = true;

  //   const newLocalMsg = {
  //     _id: tempId,
  //     senderId: user._id,
  //     receiverId: selUser || selGroup,
  //     text: msg,
  //     media: file ? `/uploads/${file.name}` : null,
  //     mediaType: file ? file.type : null,
  //     recModel: model,
  //     createdAt: new Date().toISOString(),
  //     status: "sending",
  //   };

  //   setMessages((prev) => [...prev, newLocalMsg]);
  //   const msgToSend = msg; // Capture current msg value
  //   setMsg("");

  //   try {
  //     const formData = new FormData();
  //     formData.append("senderId", user._id);
  //     formData.append("receiverId", selUser || selGroup);
  //     formData.append("text", msgToSend); // Use captured value
  //     if (file) formData.append("file", file);
  //     formData.append("recModel", model);

  //     const res = await fetch(
  //       `${import.meta.env.VITE_API_REACT}msgApi/sendMsg`,
  //       {
  //         method: "POST",
  //         credentials: "include",
  //         body: formData,
  //       }
  //     );
  //     const data = await res.json(); // IMPORTANT: Remove temp ID immediately after successful server response

  //     delete sendingMsgIdsRef.current[tempId];

  //     if (res.ok) {
  //       const { savedMsg } = data; // Replace temp message with savedMsg and set status to 'sent'
  //       setMessages((prev) =>
  //         prev.map((m) =>
  //           m._id === tempId ? { ...savedMsg, status: "sent" } : m
  //         )
  //       ); // Emit socket message (server will also emit updates to sender, but now the client can distinguish)

  //       const currentSocket = getSocket() || socket.current;
  //       if (currentSocket) {
  //         // OPTIONAL: Only emit if you *don't* want the server to broadcast back to the sender
  //         // If the server *always* broadcasts to all, the fix is in handleNewMessage
  //         // Let's keep the emit here, but the fix is in the listener.
  //         if (selGroup) {
  //           currentSocket.emit("sendGroupMessage", savedMsg);
  //         } else {
  //           currentSocket.emit("sendMessage", savedMsg);
  //         }
  //       } else {
  //         console.warn("Socket not initialized when sending message");
  //       }
  //     } else {
  //       console.error("Failed to save message:", data); // mark local temp message as failed
  //       setMessages((prev) =>
  //         prev.map((m) => (m._id === tempId ? { ...m, status: "failed" } : m))
  //       );
  //     }
  //   } catch (err) {
  //     console.error("Send error:", err);
  //     setMessages((prev) =>
  //       prev.map((m) => (m._id === tempId ? { ...m, status: "failed" } : m))
  //     );
  //   } finally {
  //     setIsSending(false);
  //     setFile(null);
  //     const fileInput = document.querySelector('input[type="file"]');
  //     if (fileInput) fileInput.value = "";
  //   }
  // };

  const sendMsg = async () => {
    if (!msg.trim() && !file) return;

    setIsSending(true);

    const tempId = Date.now().toString();
    sendingMsgIdsRef.current[tempId] = true;

    // 🔥 Temporary local preview (NO /uploads/)
    const newLocalMsg = {
      _id: tempId,
      senderId: user._id,
      receiverId: selUser || selGroup,
      text: msg,
      media: file ? URL.createObjectURL(file) : null, // ✔ fixed preview
      mediaType: file ? file.type : null,
      recModel: model,
      createdAt: new Date().toISOString(),
      status: "sending",
    };

    setMessages((prev) => [...prev, newLocalMsg]);

    const msgToSend = msg;
    setMsg("");

    try {
      const formData = new FormData();
      formData.append("senderId", user._id);
      formData.append("receiverId", selUser || selGroup);
      formData.append("text", msgToSend);
      formData.append("recModel", model);

      // 🔥 Correct field name for multer (must match backend upload.single("media"))
      if (file) formData.append("media", file);

      const res = await fetch(
        `${import.meta.env.VITE_API_REACT}msgApi/sendMsg`,
        {
          method: "POST",
          credentials: "include",
          body: formData,
        }
      );

      const data = await res.json();
      delete sendingMsgIdsRef.current[tempId];

      if (res.ok) {
        // Backend returns: { message: "Message sent successfully", msg: savedMsg }
        const savedMsg = data.msg;

        // Replace temp message with Cloudinary message
        setMessages((prev) =>
          prev.map((m) =>
            m._id === tempId ? { ...savedMsg, status: "sent" } : m
          )
        );

        const currentSocket = getSocket() || socket.current;

        if (currentSocket) {
          if (selGroup) {
            currentSocket.emit("sendGroupMessage", savedMsg);
          } else {
            currentSocket.emit("sendMessage", savedMsg);
          }
        }
      } else {
        console.error("Failed to send:", data);
        setMessages((prev) =>
          prev.map((m) => (m._id === tempId ? { ...m, status: "failed" } : m))
        );
      }
    } catch (err) {
      console.error("Send error:", err);
      setMessages((prev) =>
        prev.map((m) => (m._id === tempId ? { ...m, status: "failed" } : m))
      );
    } finally {
      setIsSending(false);
      setFile(null);

      const fileInput = document.querySelector('input[type="file"]');
      if (fileInput) fileInput.value = "";
    }
  };

  const delSelMesseges = async () => {
    if (!selMesseges.length) return;
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_REACT}msgApi/deleteManyMsg`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids: selMesseges }),
        }
      );
      const data = await res.json();
      if (res.ok) {
        if (socket.current) {
          socket.current.emit("deleteMessages", { ids: selMesseges });
        }
        setMessages((prev) => prev.filter((m) => !selMesseges.includes(m._id)));
        setSelMesseges([]);
      } else {
        console.error("Delete failed:", data.message);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const clearChat = async () => {
    const chatId = selUser || selGroup;
    if (!chatId) return;

    try {
      const body =
        chatId === selGroup
          ? { groupId: selGroup }
          : { userA: user._id, userB: selUser };

      const res = await fetch(
        `${import.meta.env.VITE_API_REACT}msgApi/clearChatAll`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      );
      const data = await res.json();
      if (res.ok) {
        if (socket.current) {
          socket.current.emit("clearChat", { chatId });
        }
        setMessages([]);
        setSelMesseges([]);
      } else {
        console.error("Clear chat failed:", data.message);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const formatDateHeader = (date) => {
    const msgDate = new Date(date);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (msgDate.toDateString() === today.toDateString()) return "Today";
    if (msgDate.toDateString() === yesterday.toDateString()) return "Yesterday";
    return msgDate.toLocaleDateString();
  };

  const handelMessageSelect = (id) => {
    setSelMesseges((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handelEmoji = (data) => setMsg((prev) => prev + data.emoji);

  useEffect(() => {
    if (socket.current && selGroup) {
      socket.current.emit("joinGroup", selGroup);
    }
  }, [selGroup]); // typing debounce refs

  const typingTimeoutRef = useRef(null);
  const lastTypingEmitRef = useRef(0);

  useEffect(() => {
    if (!user?._id) return;

    const currentSocket = initSocket();
    socket.current = currentSocket;

    currentSocket.emit("userOnline", user._id);

    const handleNewMessage = (newMsg) => {
      if (!newMsg || typeof newMsg !== "object" || !newMsg._id) {
        console.warn("Received invalid message from socket:", newMsg);
        return;
      }

      const activityId =
        newMsg.recModel === "GroupModel"
          ? newMsg.receiverId
          : newMsg.senderId === user._id
            ? newMsg.receiverId
            : newMsg.senderId;

      const currentSelId = selUserRef.current || selGroupRef.current;
      const shouldScroll = isNearBottom();

      setRecentActivity((prev) => [
        activityId,
        ...prev.filter((id) => id !== activityId),
      ]);

      const isOwnMessage = newMsg.senderId === user._id;

      const isForCurrentChat =
        (newMsg.recModel === "UserModel" &&
          (newMsg.senderId === currentSelId ||
            newMsg.receiverId === currentSelId)) ||
        (newMsg.recModel === "GroupModel" &&
          newMsg.receiverId === selGroupRef.current); // ADDED: Check if this is a message we just sent via the optimistic update

      if (!isOwnMessage && !isForCurrentChat) {
        setUnreadCounts((prev) => ({
          ...prev,
          [activityId]: (prev[activityId] || 0) + 1,
        }));
      }
      // add message to current chat if relevant

      if (isForCurrentChat) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === newMsg._id)) return prev;

          if (isOwnMessage) {
            return prev;
          }
          // If not own message, add it.
          return [...prev, { ...newMsg, status: newMsg.status || "delivered" }];
        });
        // When receiving a message for the open chat (and not own message), emit delivered and then mark seen
        if (!isOwnMessage) {
          currentSocket.emit("messageDelivered", {
            messageId: newMsg._id,
            senderId: newMsg.senderId,
          });
          // emit seen as soon as user has the chat open
          currentSocket.emit("messageSeen", {
            messageId: newMsg._id,
            senderId: newMsg.senderId,
          });
          // update local message statuses
          setMessages((prev) =>
            prev.map((m) =>
              m._id === newMsg._id ? { ...m, status: "seen" } : m
            )
          );
        }

        if (shouldScroll) {
          setTimeout(() => scrollToBottom("smooth"), 50);
        }
      }
    };

    const handleDeleteMessages = ({ ids }) => {
      setMessages((prev) => prev.filter((m) => !ids.includes(m._id)));
      setSelMesseges([]);
    };

    const handleClearChat = ({ chatId }) => {
      const currentChatId = selUserRef.current || selGroupRef.current;
      if (chatId === currentChatId) {
        setMessages([]);
        setSelMesseges([]);
      }
    };
    // typing triggered by others
    const handleShowTyping = ({ senderId }) => {
      const currentSelId = selUserRef.current || selGroupRef.current;
      // FIX: For groups, senderId is a userId, currentSelId could be groupId.
      // We need to check if the sender is in the current group or if it's the selected user.
      if (
        currentSelId === senderId ||
        (selGroupRef.current && senderId !== user._id)
      ) {
        // For groups, show typing if any member is typing in the group.
        // Assuming the server sends showTyping for the group context.
        setTyping(true);
      }
    };

    const handleHideTyping = ({ senderId }) => {
      const currentSelId = selUserRef.current || selGroupRef.current;
      if (
        currentSelId === senderId ||
        (selGroupRef.current && senderId !== user._id)
      ) {
        setTyping(false);
      }
    };
    // handle online users
    const handleOnlineUsers = (users) => {
      setOnlineUsers(users || []);
    };
    // message status updates from server
    const handleMessageSentUpdate = ({ messageId }) => {
      setMessages((prev) =>
        prev.map((m) => (m._id === messageId ? { ...m, status: "sent" } : m))
      );
    };
    const handleMessageDeliveredUpdate = ({ messageId }) => {
      setMessages((prev) =>
        prev.map((m) =>
          m._id === messageId ? { ...m, status: "delivered" } : m
        )
      );
    };
    const handleMessageSeenUpdate = ({ messageId }) => {
      setMessages((prev) =>
        prev.map((m) => (m._id === messageId ? { ...m, status: "seen" } : m))
      );
    };

    currentSocket.on("newMessage", handleNewMessage);
    currentSocket.on("newGroupMessage", handleNewMessage);
    currentSocket.on("deleteMessages", handleDeleteMessages);
    currentSocket.on("clearChat", handleClearChat);

    currentSocket.on("showTyping", handleShowTyping);
    currentSocket.on("hideTyping", handleHideTyping);

    currentSocket.on("onlineUsers", handleOnlineUsers);
    currentSocket.on("lastSeenUpdate", ({ userId, lastSeen }) => {
      // Optional: update friend lastSeen locally (if you store it)
      setFriends((prev) =>
        prev.map((f) => (f._id === userId ? { ...f, lastSeen } : f))
      );
    });

    currentSocket.on("messageSentUpdate", handleMessageSentUpdate);
    currentSocket.on("messageDeliveredUpdate", handleMessageDeliveredUpdate);
    currentSocket.on("messageSeenUpdate", handleMessageSeenUpdate);
    // cleanup
    return () => {
      currentSocket.off("newMessage", handleNewMessage);
      currentSocket.off("newGroupMessage", handleNewMessage);
      currentSocket.off("deleteMessages", handleDeleteMessages);
      currentSocket.off("clearChat", handleClearChat);

      currentSocket.off("showTyping", handleShowTyping);
      currentSocket.off("hideTyping", handleHideTyping);

      currentSocket.off("onlineUsers", handleOnlineUsers);
      currentSocket.off("lastSeenUpdate");

      currentSocket.off("messageSentUpdate", handleMessageSentUpdate);
      currentSocket.off("messageDeliveredUpdate", handleMessageDeliveredUpdate);
      currentSocket.off("messageSeenUpdate", handleMessageSeenUpdate);
    };
  }, [user, user?._id]);
  // typing emit helper (debounced)
  const emitTyping = () => {
    if (!socket.current || !user?._id) return;
    const currentChatId = selUserRef.current || selGroupRef.current;
    if (!currentChatId) return;

    const now = Date.now();
    // rate-limit typing emits
    if (now - lastTypingEmitRef.current > 700) {
      socket.current.emit("typing", {
        senderId: user._id,
        receiverId: currentChatId,
      });
      lastTypingEmitRef.current = now;
    }

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      if (socket.current) {
        socket.current.emit("stopTyping", {
          senderId: user._id,
          receiverId: currentChatId,
        });
      }
    }, 1200);
  };
  // when selection changes, mark messages in that chat as seen
  useEffect(() => {
    const markMessagesAsSeen = () => {
      const currentChatId = selUserRef.current || selGroupRef.current;
      if (!currentChatId || !socket.current) return;

      const unseenMessages = messages.filter(
        (m) =>
          m.senderId !== user._id &&
          m.status !== "seen" &&
          ((m.recModel === "UserModel" &&
            (m.senderId === currentChatId || m.receiverId === currentChatId)) ||
            (m.recModel === "GroupModel" && m.receiverId === currentChatId))
      );

      unseenMessages.forEach((msg) => {
        socket.current.emit("messageSeen", {
          messageId: msg._id,
          senderId: msg.senderId,
        });
      });

      if (unseenMessages.length > 0) {
        setMessages((prev) =>
          prev.map((m) =>
            unseenMessages.some((um) => um._id === m._id)
              ? { ...m, status: "seen" }
              : m
          )
        );
      }
    };

    markMessagesAsSeen();
    // also zero unread count for selected chat
    const currentChatId = selUserRef.current || selGroupRef.current;
    if (currentChatId) {
      setUnreadCounts((prev) => ({ ...prev, [currentChatId]: 0 }));
    }
  }, [selUser, selGroup]);
  // when user opens different chat

  return (
    <div className="h-screen w-screen bg-neutral-800 flex overflow-auto">
      <div
        className={`${
          hasSelection ? "hidden" : "w-full"
        } md:block md:flex-shrink-0`}
      >
        <ChatPage
          onUserSelect={handleUserSelect}
          onGroupSelect={handleGroupSelect}
          friends={sortedFriends}
          unreadCounts={unreadCounts}
          selChatId={selUser || selGroup}
          onlineFriends={onlineUsers}
        />
      </div>

      <div
        className={`relative flex-1 flex flex-col text-white overflow-hidden ${
          hasSelection ? "w-full" : "hidden"
        } md:flex`}
      >
        {hasSelection && (
          <div className="bg-neutral-700 h-20 md:h-24 flex items-center justify-between px-4 md:px-6 border-b border-neutral-600 flex-shrink-0">
            <div className="flex items-center gap-2 md:gap-4 overflow-hidden">
              <button
                onClick={() => {
                  if (typeof handleUserSelect === "function")
                    handleUserSelect(null);
                  if (typeof handleGroupSelect === "function")
                    handleGroupSelect(null);
                }}
                className="text-3xl text-gray-300 p-1 rounded-full hover:bg-neutral-600 md:hidden"
                aria-label="Back to chat list"
              >
                &larr;
              </button>
              <img
                src={
                  selectedUserDetails?.avatar || selectedGroupDetails?.avatar
                    ? `${import.meta.env.VITE_API_BASE}${
                        selectedUserDetails?.avatar ||
                        selectedGroupDetails?.avatar
                      }`
                    : `${import.meta.env.VITE_API_BASE}/avatar/user.png`
                }
                alt="Avatar"
                className="rounded-full h-12 w-12 md:h-16 md:w-16 object-cover border"
              />
              <div className="flex flex-col overflow-hidden">
                <h2 className="text-xl md:text-2xl font-semibold truncate">
                  {selectedUserDetails?.username ||
                    selectedGroupDetails?.groupname ||
                    "Loading..."}
                </h2>
                {typing && (
                  <p className="text-sm text-green-400 italic">Typing...</p>
                )}
              </div>
            </div>
            <div className="relative flex-shrink-0">
              <div className="flex items-center gap-1 md:gap-4">
                {selMesseges.length > 0 && (
                  <button
                    className="text-2xl hover:text-amber-500 transition"
                    onClick={delSelMesseges}
                    title="Delete Selected Messages"
                  >
                    <MdDelete />
                  </button>
                )}
                {/* <button
                  className="text-xl md:text-2xl hover:text-amber-500 transition"
                  title="Call"
                >
                  📞
                </button> */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (selUser) {
                      setShowMoreGroup(false);
                      setShowMore((prev) => !prev);
                    } else if (selGroup) {
                      setShowMore(false);
                      setShowMoreGroup((prev) => !prev);
                    }
                  }}
                  className="text-2xl hover:text-amber-500 transition px-2 md:px-4 text-center"
                  title="More Options"
                >
                  ⋮
                </button>
              </div>
              {showMore && (
                <div
                  ref={moreOptionsRef}
                  className="absolute right-0 mt-2 w-48 bg-neutral-800 border border-neutral-600 rounded-md shadow-lg z-50"
                  onClick={() => setShowMore(false)}
                >
                  <MoreOptions
                    onClearChat={clearChat}
                    user={selectedUserDetails}
                    shoPro={() => setPro(true)}
                  />
                </div>
              )}
              {showMoreGroup && (
                <div
                  ref={moreOptionsGroupRef}
                  className="absolute right-0 mt-2 w-48 bg-neutral-800 border border-neutral-600 rounded-md shadow-lg z-50"
                  onClick={() => setShowMoreGroup(false)}
                >
                  <MoreOptionsGroup
                    onGroupSettings={() => {
                      setShowMoreGroup(false);
                      setGrpSettings(true);
                    }}
                    onClearChat={clearChat}
                    group={selectedGroupDetails}
                    showG={() => setShowInfo(true)}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {hasSelection && (
          <div
            ref={chatBoxRef}
            onScroll={handleScroll}
            className="flex-1 overflow-y-auto px-4 md:px-6 py-4 space-y-4 mb-32 md:mb-16" // Updated: Increased bottom margin on mobile to accommodate higher input
          >
            {loadingMore && skip > 0 && (
              <p className="text-gray-400 text-center">
                Loading older messages...
              </p>
            )}
            {isLoading && skip === 0 ? (
              <div className="flex justify-center items-center h-32">
                <p className="text-gray-400">Loading chat details...</p>
              </div>
            ) : messages.length > 0 ? (
              messages.map((m, i) => {
                const isSelected = selMesseges.includes(m._id);
                const msgDateHeader = formatDateHeader(m.createdAt);
                const senderDetails = senderDetailsCache[m.senderId];
                const showHeader =
                  i === 0 ||
                  formatDateHeader(messages[i - 1].createdAt) !== msgDateHeader;
                return (
                  <React.Fragment key={i}>
                    {showHeader && (
                      <div className="flex justify-center my-4">
                        <span className="bg-neutral-700 text-gray-300 px-4 py-1 rounded-full text-sm">
                          {msgDateHeader}
                        </span>
                      </div>
                    )}
                    <div
                      className={`flex ${
                        m.senderId === user._id
                          ? "justify-end"
                          : "justify-start"
                      }`}
                      onDoubleClick={() => handelMessageSelect(m._id)}
                    >
                      {selGroup && m.senderId !== user._id && senderDetails && (
                        <div className="flex flex-col items-center mr-2">
                          <img
                            src={`${import.meta.env.VITE_API_BASE}${senderDetails.avatar || "/avatar/user.png"}`}
                            height={30}
                            width={30}
                            alt="sender avatar"
                            className="rounded-full object-cover w-8 h-8"
                          />
                          <p className="text-xs text-gray-400 max-w-16 truncate">
                            {senderDetails.username}
                          </p>
                        </div>
                      )}
                      <div
                        className={`m-1 p-3 rounded-2xl max-w-[80%] md:max-w-[60%] w-auto break-words transition-colors duration-200 ${
                          m.senderId === user._id
                            ? "bg-blue-500"
                            : "bg-neutral-700"
                        } ${isSelected ? "ring-2 ring-amber-400/70" : ""}`}
                      >
                        {m.text && <p className="mb-1">{m.text}</p>}
                        {m.media && (
                          <div
                            onClick={() => {
                              if (typeof showMedia === "function")
                                showMedia(m.media);
                            }}
                            className="cursor-pointer max-w-full my-1 rounded-lg overflow-hidden"
                          >
                            {/* ... all media types (image, video, audio, etc) ... */}
                            {m.mediaType &&
                              m.mediaType.startsWith("image/") && (
                                <img
                                  src={`${import.meta.env.VITE_API_BASE}${m.media}`}
                                  alt="Media"
                                  className="max-w-full rounded-lg object-contain"
                                />
                              )}
                            {m.mediaType &&
                              m.mediaType.startsWith("video/") && (
                                <video
                                  controls
                                  src={`${import.meta.env.VITE_API_BASE}${m.media}`}
                                  className="max-w-full rounded-lg"
                                  onError={() =>
                                    console.log("Video failed to load")
                                  }
                                />
                              )}
                            {m.mediaType &&
                              m.mediaType.startsWith("audio/") && (
                                <audio
                                  controls
                                  src={`${import.meta.env.VITE_API_BASE}${m.media}`}
                                  className="max-w-full rounded-lg object-contain"
                                  onError={() =>
                                    console.log("Audio failed to load")
                                  }
                                />
                              )}
                            {m.mediaType === "application/pdf" && (
                              <a
                                href={`${import.meta.env.VITE_API_BASE}${m.media}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-white underline p-2 block bg-neutral-600 rounded"
                              >
                                View PDF Document
                              </a>
                            )}
                            {m.mediaType === "text/plain" && (
                              <a
                                href={`${import.meta.env.VITE_API_BASE}${m.media}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-white underline p-2 block bg-neutral-600 rounded"
                              >
                                View Text Document
                              </a>
                            )}
                          </div>
                        )}
                        <p className="text-[10px] text-gray-300/70 text-right mt-1 flex items-center justify-end gap-1">
                          {new Date(m.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                          {m.senderId === user._id && (
                            <>
                              {m.status === "sending" && (
                                <span className="text-gray-200">🕓</span>
                              )}
                              {m.status === "sent" && (
                                <span className="text-gray-200">✓</span>
                              )}
                              {m.status === "delivered" && (
                                <span className="text-gray-200">✓✓</span>
                              )}
                              {m.status === "seen" && (
                                <span className="text-blue-200">✓✓</span>
                              )}
                              {m.status === "failed" && (
                                <span className="text-red-400">!</span>
                              )}
                            </>
                          )}
                        </p>
                      </div>
                    </div>
                  </React.Fragment>
                );
              })
            ) : (
              <p className="text-gray-400 text-center">
                No messages yet. Start a conversation!
              </p>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}

        {!hasSelection && (
          <div className="flex-1 flex justify-center items-center text-3xl md:text-5xl font-mono text-gray-400 text-center p-4">
            Make friends easily with{" "}
            <span className="text-white ml-3 md:ml-6">Chattify</span>
          </div>
        )}

        {hasSelection && (
          <>
            {showPicker && (
              <div
                ref={emojiPickerRef}
                className="absolute bottom-32 left-0 right-0 z-10 w-full md:w-1/3 md:bottom-16" // Updated: Positioned higher on mobile to avoid overlap with input
              >
                <Suspense fallback={<div>loading emojis...</div>}>
                  <EmojiPicker
                    lazyLoadEmojis={true}
                    theme="dark"
                    onEmojiClick={handelEmoji}
                    emojiStyle="native"
                    searchDisabled={false}
                    height={350}
                    width="100%"
                  />
                </Suspense>
              </div>
            )}

            {file && (
              <div className="absolute bottom-32 left-0 w-full bg-neutral-600 px-4 py-2 flex items-center justify-between text-sm z-20 md:bottom-16">
                {" "}
                // Updated: Positioned higher on mobile to avoid overlap with
                input
                <p>
                  File attached:{" "}
                  <span className="font-mono truncate">{file.name}</span>
                </p>
                <button
                  onClick={() => setFile(null)}
                  className="text-red-400 hover:text-red-500"
                >
                  ❌ Clear
                </button>
              </div>
            )}

            <div className="absolute bottom-16 left-0 w-full bg-neutral-800 px-2 md:px-4 py-2 md:py-3 flex items-center gap-1 md:gap-2 border-t border-neutral-700 z-30 md:bottom-0">
              <div className="hover:bg-neutral-700 flex justify-center items-center rounded-md p-2">
                <label className="transition cursor-pointer text-xl font-bold">
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) => setFile(e.target.files[0])}
                    accept="image/*,video/*,audio/*,application/pdf,text/plain"
                  />
                  <span title="Attach File">📎</span>
                </label>
              </div>
              <button
                className="text-xl hover:bg-neutral-700 p-2 rounded-md transition"
                onClick={() => {
                  setShowPicker(!showPicker);
                }}
                title="Open Emoji Picker"
              >
                😊
              </button>
              <input
                type="text"
                placeholder="Say something..."
                value={msg}
                onChange={(e) => {
                  setMsg(e.target.value);
                  emitTyping();
                }}
                onKeyPress={(e) => e.key === "Enter" && sendMsg()}
                className="flex-1 bg-neutral-700 px-4 py-3 rounded-full text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={sendMsg}
                disabled={(!msg.trim() && !file) || isSending}
                className={`text-white px-4 py-3 rounded-full font-semibold transition ${
                  (!msg.trim() && !file) || isSending
                    ? "bg-gray-500 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-500"
                }`}
                title={isSending ? "Sending..." : "Send Message"}
              >
                {isSending ? "Sending..." : "Send"}
              </button>
            </div>
          </>
        )}

        {showInfo && (
          <div
            className="absolute top-16 right-4 p-6 rounded-2xl shadow-2xl backdrop-blur-sm bg-gray-900/95 text-white w-full max-w-xs z-50
                   ring-2 ring-teal-500/70 transition-all duration-300 transform origin-top-right animate-scale-in"
          >
            {/* ... Group Info Content ... */}
            <h2 className="text-xl font-bold mb-4 text-teal-400 border-b border-gray-700 pb-2">
              Group Info
            </h2>
            <div className="flex justify-center mb-5">
              <img
                src={`${import.meta.env.VITE_API_BASE}${selectedGroupDetails?.avatar || "https://placehold.co/96x96/1f2937/ffffff?text=G"}`}
                alt="Group Avatar"
                className="rounded-full w-24 h-24 object-cover ring-4 ring-teal-500/50 border-2 border-gray-800 shadow-xl transition transform hover:scale-105 hover:shadow-teal-500/30 duration-300"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src =
                    "https://placehold.co/96x96/1f2937/ffffff?text=G";
                }}
              />
            </div>
            <div className="space-y-3 mb-6">
              <p className="text-base flex justify-between items-center bg-gray-800 p-3 rounded-xl border border-teal-800/50">
                <span className="font-medium text-gray-400">Group Name:</span>{" "}
                <span className="text-gray-200 font-semibold">
                  {selectedGroupDetails?.groupname || "Unknown"}
                </span>
              </p>
              <p className="text-base flex justify-between items-center bg-gray-800 p-3 rounded-xl border border-teal-800/50">
                <span className="font-medium text-gray-400">Members:</span>{" "}
                <span className="text-teal-300 font-semibold">
                  {selectedGroupDetails.members?.length || 0}
                </span>
              </p>
              <p className="text-base flex justify-between items-center bg-gray-800 p-3 rounded-xl border border-teal-800/50">
                <span className="font-medium text-gray-400">Created By:</span>{" "}
                <span className="text-gray-200 truncate">
                  {selectedGroupDetails.admins || "N/A"}
                </span>
              </p>
            </div>
            <div className="flex justify-center">
              <button
                className="w-full px-4 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition duration-300
                           shadow-md shadow-red-600/50 active:scale-95"
                onClick={() => setShowInfo(false)}
              >
                Close Info
              </button>
            </div>
            <style jsx="true">{`
              @keyframes scaleIn {
                0% {
                  transform: scale(0.9);
                  opacity: 0;
                }
                100% {
                  transform: scale(1);
                  opacity: 1;
                }
              }
              .animate-scale-in {
                animation: scaleIn 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)
                  forwards;
              }
            `}</style>
          </div>
        )}

        {Pro && (
          <div
            className="absolute top-16 right-4 p-6 rounded-2xl shadow-2xl backdrop-blur-sm bg-gray-900/95 text-white w-full max-w-xs z-50
                   ring-2 ring-indigo-500/70 transition-all duration-300"
          >
            {/* ... User Profile Content ... */}
            <h2 className="text-xl font-bold mb-4 text-indigo-400 border-b border-gray-700 pb-2">
              User Profile
            </h2>
            <div className="flex justify-center mb-5">
              <img
                src={
                  selectedUserDetails?.avatar
                    ? `${import.meta.env.VITE_API_BASE}${selectedUserDetails.avatar}`
                    : "https://placehold.co/96x96/1f2937/ffffff?text=U"
                }
                alt="Avatar"
                className="rounded-full w-24 h-24 object-cover ring-4 ring-indigo-500/50 border-2 border-gray-800 shadow-xl"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src =
                    "https://placehold.co/96x96/1f2937/ffffff?text=U";
                }}
              />
            </div>
            <div className="space-y-3 mb-6">
              <p className="text-base flex justify-between items-center bg-gray-800 p-2 rounded-lg">
                <span className="font-medium text-gray-400">Username:</span>{" "}
                <span className="text-gray-200">
                  {selectedUserDetails?.username || "Unknown"}
                </span>
              </p>
              <p className="text-base flex justify-between items-center bg-gray-800 p-2 rounded-lg">
                <span className="font-medium text-gray-400">Email:</span>{" "}
                <span className="text-gray-200 truncate">
                  {selectedUserDetails?.email || "N/A"}
                </span>
              </p>
            </div>
            <div className="flex justify-center">
              <button
                className="w-full px-4 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition duration-300
                           shadow-md shadow-red-600/50 focus:outline-none focus:ring-4 focus:ring-red-500/50"
                onClick={() => setPro(false)}
              >
                Close Profile
              </button>
            </div>
          </div>
        )}

        {grpSettings && selectedGroupDetails && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50"
            onClick={() => setGrpSettings(false)}
          >
            <div
              ref={grpSettingsRef}
              className="bg-neutral-800 rounded-lg shadow-2xl overflow-hidden max-w-lg w-full mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <GroupSettings
                grp={selectedGroupDetails}
                cancel={() => setGrpSettings(false)}
                add={() => {
                  setGrpSettings(false);
                  setAddMembers(true);
                }}
                curr={user}
              />
            </div>
          </div>
        )}

        {addMembers && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50"
            onClick={() => setAddMembers(false)}
          >
            <div
              className="bg-neutral-800 p-6 rounded-lg max-w-md w-full mx-4 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <AddMembers
                friends={friends}
                onClose={() => setAddMembers(false)}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Page;
