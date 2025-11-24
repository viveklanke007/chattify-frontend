import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  IoMdPersonAdd,
  IoIosNotifications,
  IoIosSearch,
  IoMdChatboxes,
} from "react-icons/io";
import { FaUserCircle, FaUsers } from "react-icons/fa";
import { Link } from "react-router-dom";
import { useGetCurrentUserDetailsQuery } from "../redux/apiSlice";

const base_URL = import.meta.env.VITE_API_REACT;
const URL = import.meta.env.VITE_API_BASE;

// helper: click outside hook
const useClickOutside = (ref, handler) => {
  useEffect(() => {
    const listener = (event) => {
      if (!ref.current || ref.current.contains(event.target)) return;
      handler(event);
    };
    document.addEventListener("mousedown", listener);
    document.addEventListener("touchstart", listener);
    return () => {
      document.removeEventListener("mousedown", listener);
      document.removeEventListener("touchstart", listener);
    };
  }, [ref, handler]);
};

const DropdownContainer = React.forwardRef(({ children, className }, ref) => (
  <div
    ref={ref}
    className={`absolute top-16 right-4 w-72 max-w-xs ${className} rounded-xl p-4 shadow-2xl z-40 transition-all duration-300 transform origin-top-right scale-100 opacity-100`}
    style={{ willChange: "transform, opacity" }}
  >
    {children}
  </div>
));

const NotificationBadge = ({ count }) =>
  count > 0 ? (
    <div className="absolute top-0 right-0 transform translate-x-1/2 -translate-y-1/2 bg-red-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center ring-2 ring-neutral-900 animate-pulse">
      {count}
    </div>
  ) : null;

function ChatPage({
  onUserSelect,
  onGroupSelect,
  friends: propFriends = [],
  unreadCounts = {},
  selChatId,
  onlineFriends,
  recentActivity: propRecentActivity = [], // Add this prop
}) {
  const [search, setSearch] = useState("");
  const [friends, setFriends] = useState(propFriends);
  const [groups, setGroups] = useState([]);
  const [friendRequests, setFriendRequests] = useState([]);
  const [grpRequests, setGrpRequests] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [showNoti, setShowNoti] = useState(false);
  const [gpName, setGpName] = useState("");
  const [requestUsernames, setRequestUsernames] = useState({});
  const [recentActivity, setRecentActivity] = useState(propRecentActivity); // Local state for recentActivity

  const addRef = useRef(null);
  const notiRef = useRef(null);

  const {
    data: currentUserData,
    isLoading: isCurrentUserLoading,
    refetch: refetchCurrentUser,
  } = useGetCurrentUserDetailsQuery({ pollingInterval: 30000 });

  const currentUser = currentUserData?.user;
  const currentUserId = currentUser?._id;

  const totalNotifications = friendRequests.length + grpRequests.length;

  const fetchFriends = useCallback(async () => {
    try {
      const res = await fetch(`${base_URL}userApi/getUserFrds`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (res.ok) setFriends(data.user || []);
    } catch (err) {
      console.error("Error fetching friends:", err);
    }
  }, []);

  const fetchGroups = useCallback(async () => {
    if (!currentUserId) return;
    try {
      const res = await fetch(`${base_URL}groupApi/getGroups`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUserId }),
      });
      const data = await res.json();
      if (res.ok) setGroups(data.grp || []);
    } catch (err) {
      console.error("Error fetching groups:", err);
    }
  }, [currentUserId]);

  const fetchRequestUsernames = useCallback(async (ids) => {
    const names = {};
    await Promise.all(
      ids.map(async (id) => {
        try {
          const res = await fetch(`${base_URL}userApi/getUserDetails`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId: id }),
          });
          const data = await res.json();
          names[id] = data.user?.username || id;
        } catch {
          names[id] = id;
        }
      })
    );
    setRequestUsernames((prev) => ({ ...prev, ...names }));
  }, []);

  const handleRequestAction = useCallback(
    async (url, body, isFriend) => {
      try {
        const res = await fetch(url, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        if (res.ok) {
          refetchCurrentUser();
          if (isFriend) fetchFriends();
          else fetchGroups();
        }
      } catch (err) {
        console.error("Error handling request action:", err);
      }
    },
    [fetchFriends, fetchGroups, refetchCurrentUser]
  );

  const createGroup = useCallback(async () => {
    if (!gpName.trim() || !currentUserId) return;
    try {
      const res = await fetch(`${base_URL}groupApi/createGrp`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupname: gpName, createdBy: currentUserId }),
      });
      if (res.ok) {
        setGpName("");
        setShowAdd(false);
        fetchGroups();
      }
    } catch (err) {
      console.error("Error creating group:", err);
    }
  }, [gpName, currentUserId, fetchGroups]);

  // keep local friends in sync when parent prop changes
  useEffect(() => {
    setFriends(propFriends || []);
  }, [propFriends]);

  // Sync recentActivity with prop
  // useEffect(() => {
  //   setRecentActivity(propRecentActivity || []);
  // }, [propRecentActivity]);

  useClickOutside(
    notiRef,
    useCallback(() => setShowNoti(false), [])
  );
  useClickOutside(
    addRef,
    useCallback(() => setShowAdd(false), [])
  );

  useEffect(() => {
    if (currentUser) {
      const friendReqs = currentUser.friendRequest || [];
      setFriendRequests(friendReqs);
      setGrpRequests(currentUser.groupRequest || []);
      if (friendReqs.length) fetchRequestUsernames(friendReqs);
    }
  }, [currentUser, fetchRequestUsernames]);

  useEffect(() => {
    if (!currentUserId) return;
    fetchFriends();
    fetchGroups();
  }, [currentUserId, fetchFriends, fetchGroups]);

  const combinedChats = [
    ...friends.map((f) => ({
      ...f,
      type: "friend",
      id: f._id,
      name: f.username,
      avatar:
        f.avatar ||
        "https://res.cloudinary.com/dfdyvc43n/image/upload/v1763910887/user-icon-flat-isolated-on-white-background-user-symbol-vector-illustration_uk2pcu.jpg",
    })),
    ...groups.map((g) => ({
      ...g,
      type: "group",
      id: g._id,
      name: g.groupname,
      avatar:
        g.avatar ||
        "https://res.cloudinary.com/dfdyvc43n/image/upload/v1763911074/3d-simple-group-user-icon-isolated-render-group-profile-photo-symbol-ui-avatar-sign-human-management-hr-business-group-or-team-person-or-people-gui-element-realistic-illustration-vector_ppkpa3.jpg",
    })),
  ];

  const newFilteredChats = combinedChats
    .filter((c) => c.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      const aUnread = unreadCounts[a.id] || 0;
      const bUnread = unreadCounts[b.id] || 0;
      const aIndex = recentActivity.indexOf(a.id);
      const bIndex = recentActivity.indexOf(b.id);

      // First, prioritize chats with unread messages
      if (aUnread > 0 && bUnread === 0) return -1;
      if (bUnread > 0 && aUnread === 0) return 1;

      // If both have unread or both don't, sort by recentActivity order
      if (aIndex !== -1 && bIndex !== -1) {
        return aIndex - bIndex; // Earlier in recentActivity first
      }
      if (aIndex !== -1) return -1;
      if (bIndex !== -1) return 1;

      // Finally, sort by lastSeen
      const dateA = new Date(a.lastSeen || 0);
      const dateB = new Date(b.lastSeen || 0);
      return dateB - dateA;
    });

  if (isCurrentUserLoading) {
    return (
      <div className="flex flex-col ml-16 w-full max-w-sm md:w-80 h-screen bg-neutral-900 border-r border-gray-800 shadow-2xl relative transition-all duration-300 items-center justify-center text-blue-400">
        <IoMdChatboxes className="text-4xl animate-pulse" />
        <p className="mt-2 text-lg">Loading User Data...</p>
      </div>
    );
  }

  const handleUserSelect = (id) => {
    onUserSelect?.(id);
  };
  const handleGroupSelect = (id) => {
    onGroupSelect?.(id);
  };

  return (
    <div className="flex flex-col w-full md:ml-16 md:w-80 h-screen bg-neutral-900 border-r border-gray-800 shadow-2xl relative transition-all duration-300">
      <header className="flex justify-between items-center px-4 md:px-5 py-4 border-b border-gray-800 bg-neutral-950/70 backdrop-blur-sm sticky top-0 z-20">
        <h1 className="text-2xl md:text-3xl font-extrabold text-blue-400 select-none tracking-tight">
          Chat<span className="text-white">tify</span>
        </h1>
        <div className="flex space-x-2 md:space-x-3">
          <button
            onClick={() => {
              setShowNoti((v) => !v);
              setShowAdd(false);
            }}
            // ✨ REFACTOR: Adjusted icon size to match the new title size.
            className={`text-2xl md:text-3xl p-1 rounded-full relative transition-all duration-300 hover:bg-neutral-700 active:scale-95 ${
              showNoti ? "text-yellow-400 bg-neutral-700" : "text-gray-300"
            }`}
            aria-label="Notifications"
          >
            <IoIosNotifications />
            <NotificationBadge count={totalNotifications} />
          </button>

          <button
            onClick={() => {
              setShowAdd((v) => !v);
              setShowNoti(false);
            }}
            // ✨ REFACTOR: Adjusted icon size to match the new title size.
            className={`text-2xl md:text-3xl p-1 rounded-full transition-all duration-300 hover:bg-neutral-700 active:scale-95 ${
              showAdd ? "text-green-400 bg-neutral-700" : "text-gray-300"
            }`}
            aria-label="Add Friend or Create Group"
          >
            <IoMdPersonAdd />
          </button>
        </div>
      </header>

      <div
        // ✨ REFACTOR: Adjusted padding to match the header.
        className="px-4 md:px-5 py-3 border-b border-gray-800"
      >
        <div className="relative">
          <IoIosSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl" />
          <input
            type="text"
            placeholder="Search chats..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-full bg-neutral-800 text-white pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow duration-200"
          />
        </div>
      </div>

      {/* --- 🔔 Notifications Dropdown --- */}
      {showNoti && (
        <DropdownContainer
          ref={notiRef}
          // ✨ REFACTOR: Added positioning classes to make the dropdown
          // appear correctly. It's now positioned from the top-right,
          // has a max width, and standard padding/rounding.
          className="absolute top-16 right-4 z-30 w-[calc(100%-2rem)] max-w-xs p-4 space-y-3 rounded-lg bg-neutral-800 text-white border border-yellow-500 shadow-lg shadow-yellow-800/50"
        >
          <p className="font-bold text-xl text-yellow-400">🔔 Notifications</p>

          {/* ✨ REFACTOR: Added `custom-scrollbar` and padding fixes for overflow. */}
          <div className="max-h-60 overflow-y-auto space-y-3 -mr-2 pr-2 custom-scrollbar">
            {friendRequests.length > 0 && (
              <p className="text-sm font-semibold text-gray-300 pt-2">
                Friend Requests ({friendRequests.length})
              </p>
            )}
            {friendRequests.map((id) => (
              <div
                key={id}
                className="flex items-center justify-between bg-neutral-700 p-3 rounded-lg shadow-md transition-all duration-200 border-l-4 border-yellow-500"
              >
                <p className="truncate text-sm pr-1">
                  Request from:{" "}
                  <Link
                    to={`/explore/${id}`}
                    className="font-bold text-yellow-300 hover:underline"
                  >
                    {requestUsernames[id] || "Loading..."}
                  </Link>
                </p>
                <div className="flex space-x-2 flex-shrink-0">
                  <button
                    onClick={() =>
                      handleRequestAction(
                        `${base_URL}userApi/acceptRqt`,
                        { senderId: id, receiverId: currentUserId },
                        true
                      )
                    }
                    className="p-1 rounded-full bg-green-600 text-white text-lg hover:bg-green-500 transition-colors active:scale-90"
                    aria-label="Accept Friend Request"
                  >
                    ✓
                  </button>
                  <button
                    onClick={() =>
                      handleRequestAction(
                        `${base_URL}userApi/rejectRqt`,
                        { senderId: id, receiverId: currentUserId },
                        true
                      )
                    }
                    className="p-1 rounded-full bg-red-600 text-white text-lg hover:bg-red-500 transition-colors active:scale-90"
                    aria-label="Reject Friend Request"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}

            {grpRequests.length > 0 && (
              <p className="text-sm font-semibold text-gray-300 pt-3 border-t border-yellow-700">
                Group Invites ({grpRequests.length})
              </p>
            )}
            {grpRequests.map((grp) => (
              <div
                key={grp.group}
                className="flex items-center justify-between bg-neutral-700 p-3 rounded-lg shadow-md transition-all duration-200 border-l-4 border-yellow-500"
              >
                <p className="truncate text-sm pr-1">
                  Group Invite:{" "}
                  <Link
                    to={`/explore/${grp.group}`}
                    className="font-bold text-yellow-300 hover:underline"
                  >
                    {grp.groupname || grp.group}
                  </Link>
                </p>
                <div className="flex space-x-2 flex-shrink-0">
                  <button
                    onClick={() =>
                      handleRequestAction(
                        `${base_URL}userApi/acceptGrpRqt`,
                        { groupId: grp.group, receiverId: currentUserId },
                        false
                      )
                    }
                    className="p-1 rounded-full bg-green-600 text-white text-lg hover:bg-green-500 transition-colors active:scale-90"
                    aria-label="Accept Group Invite"
                  >
                    ✓
                  </button>
                  <button
                    onClick={() =>
                      handleRequestAction(
                        `${base_URL}userApi/rejectGrpRqt`,
                        { groupId: grp.group, receiverId: currentUserId },
                        false
                      )
                    }
                    className="p-1 rounded-full bg-red-600 text-white text-lg hover:bg-red-500 transition-colors active:scale-90"
                    aria-label="Reject Group Invite"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}

            {totalNotifications === 0 && (
              <p className="text-sm italic text-gray-400 text-center py-4">
                No new notifications. All clear! ✨
              </p>
            )}
          </div>
        </DropdownContainer>
      )}

      {/* --- ➕ Add/Create Dropdown --- */}
      {showAdd && (
        <DropdownContainer
          ref={addRef}
          // ✨ REFACTOR: Applied the same responsive positioning
          // as the notification dropdown for consistency.
          className="absolute top-16 right-4 z-30 w-[calc(100%-2rem)] max-w-xs p-4 space-y-3 rounded-lg bg-neutral-800 text-white border border-green-500 shadow-lg shadow-green-800/50"
        >
          <p className="font-bold text-xl text-green-400">➕ Create Group</p>
          <input
            type="text"
            placeholder="Enter Group Name"
            value={gpName}
            onChange={(e) => setGpName(e.target.value)}
            className="w-full p-3 rounded-lg border-2 border-neutral-700 bg-neutral-900 text-white focus:outline-none focus:border-green-400 transition-colors"
          />
          <button
            onClick={createGroup}
            className="w-full bg-green-600 text-white font-semibold py-3 rounded-lg hover:bg-green-500 transition-colors active:scale-95 shadow-md hover:shadow-lg"
          >
            Create New Group
          </button>
          <Link
            to="/explore"
            onClick={() => setShowAdd(false)}
            className="block pt-2 text-center text-sm text-blue-400 hover:text-blue-300 hover:underline transition-colors"
          >
            Find/Add Friends (Explore Page)
          </Link>
        </DropdownContainer>
      )}

      {/* --- 💬 Chat List --- */}
      <div
        // ✨ REFACTOR: Changed `px-2` to `px-4` to align with header/search padding.
        className="flex-1 overflow-y-auto px-4 pt-2 pb-4 space-y-1 custom-scrollbar"
      >
        {newFilteredChats.length > 0 ? (
          newFilteredChats.map((chat) => (
            <div
              key={chat.id}
              onClick={() =>
                chat.type === "friend"
                  ? handleUserSelect(chat.id)
                  : handleGroupSelect(chat.id)
              }
              // ✨ REFACTOR: Removed `mx-2` since the parent `px-4`
              // now handles the horizontal spacing.
              className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 border-l-4 ${
                chat.id === selChatId
                  ? "bg-blue-900/50 border-blue-500 shadow-lg"
                  : "hover:bg-neutral-800 border-transparent hover:border-l-blue-700"
              }`}
            >
              {/* 🔹 Avatar Section */}
              <div className="relative flex-shrink-0">
                <img
                  src={chat.avatar}
                  alt={`${chat.name} avatar`}
                  // ✨ REFACTOR: Reduced avatar size to `w-10 h-10` (40px)
                  // for a slightly denser, cleaner list.
                  className="w-10 h-10 rounded-full object-cover border-2 border-gray-700"
                />

                {/* ✅ Online/Offline status */}
                {chat.type === "friend" && (
                  <div
                    // ✨ REFACTOR: Slightly smaller dot to match smaller avatar.
                    className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-neutral-900 ${
                      onlineFriends.includes(chat.id)
                        ? "bg-green-500"
                        : "bg-gray-600"
                    }`}
                    title={
                      onlineFriends.includes(chat.id) ? "Online" : "Offline"
                    }
                  />
                )}
              </div>

              {/* 🔹 Chat Details */}
              <div className="flex justify-between w-full overflow-hidden">
                <div className="flex flex-col gap-0.5 truncate">
                  <h2
                    // ✨ REFACTOR: Reduced font size to `text-sm`
                    // for a cleaner look on all screen sizes.
                    className="text-white font-semibold truncate text-sm flex items-center"
                  >
                    {chat.name}
                    {chat.type === "friend" ? (
                      <FaUserCircle className="ml-2 text-blue-400 text-sm" />
                    ) : (
                      <FaUsers className="ml-2 text-green-400 text-sm" />
                    )}
                  </h2>
                  <p className="text-gray-400 text-xs truncate italic">
                    {chat.type === "friend" ? chat.email : "Group Chat"}
                  </p>
                </div>

                {/* 🔹 Unread message badge */}
                {(unreadCounts[chat.id] || 0) > 0 && (
                  <div
                    // ✨ REFACTOR: Slightly smaller badge `h-5 w-5`
                    className="flex-shrink-0 bg-red-600 text-white rounded-full h-5 w-5 flex items-center justify-center text-xs font-bold animate-pulse"
                  >
                    {Math.max(1, Math.floor((unreadCounts[chat.id] || 0) / 2))}
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="text-center p-8 text-gray-500">
            <IoMdChatboxes className="text-6xl mx-auto mb-2 text-gray-600" />
            <p className="text-lg font-semibold">No Chats Found</p>
            <p className="text-sm">
              Try adding a friend or creating a new group!
            </p>
          </div>
        )}
      </div>

      {/* --- 👤 Footer --- */}
      {currentUser && (
        // ✨ REFACTOR: This footer is already well-styled.
        // The `flex-1` on the chat list above ensures it's
        // always pushed to the bottom. No changes needed.
        <footer className="px-4 py-3 border-t border-gray-800 bg-neutral-950/70 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <img
              src={
                currentUser.avatar ||
                "https://res.cloudinary.com/dfdyvc43n/image/upload/v1763910887/user-icon-flat-isolated-on-white-background-user-symbol-vector-illustration_uk2pcu.jpg"
              }
              alt={`${currentUser.username} avatar`}
              className="w-8 h-8 rounded-full object-cover border border-blue-500"
            />
            <p className="text-sm font-medium text-gray-300 truncate">
              Logged in as:{" "}
              <span className="text-blue-400">{currentUser.username}</span>
            </p>
          </div>
        </footer>
      )}

      {/* Keep your custom scrollbar styles */}
      <style>{`
    .custom-scrollbar::-webkit-scrollbar { width: 6px; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #3f3f46; border-radius: 10px; }
    .custom-scrollbar::-webkit-scrollbar-track { background-color: #171717; }
  `}</style>
    </div>
  );
}

export default ChatPage;
