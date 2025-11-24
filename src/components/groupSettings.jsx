import React, { useState, useEffect, useCallback } from "react";
import { X } from "lucide-react";

function Modal({ title, children, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
      <div className="bg-zinc-900 rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-auto border border-zinc-700 shadow-2xl">
        <div className="flex justify-between items-center mb-4 pb-2 border-b border-zinc-800">
          <h2 className="text-xl font-bold text-amber-500">{title}</h2>
          <button
            onClick={onClose}
            className="hover:bg-zinc-800 p-2 rounded-full transition text-gray-400 hover:text-white"
          >
            <X size={22} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// Custom Loading Indicator
const LoadingSpinner = () => (
  <div className="flex justify-center items-center py-6">
    <svg
      className="animate-spin -ml-1 mr-3 h-5 w-5 text-amber-500"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      ></circle>
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      ></path>
    </svg>
    <span className="text-gray-400">Loading...</span>
  </div>
);

// --- Main Component ---

function GroupSettings({ grp, cancel, curr }) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAllMembers, setShowAllMembers] = useState(false);
  const [showRequests, setShowRequests] = useState(false);

  const [friends, setFriends] = useState([]);
  const [selectedFriend, setSelectedFriend] = useState([]);

  // States for fetching dynamic lists
  const [members, setMembers] = useState([]);
  const [requestingUsers, setRequestingUsers] = useState([]);
  const [isMembersLoading, setIsMembersLoading] = useState(false);
  const [isRequestsLoading, setIsRequestsLoading] = useState(false);

  // Group profile states
  const [groupname, setGroupName] = useState(grp.groupname || "");
  const [bio, setBio] = useState(grp.bio || "");
  const [avatarFile, setAvatarFile] = useState(null);
  const [preview, setPreview] = useState(
    grp.avatar ||
      "https://res.cloudinary.com/dfdyvc43n/image/upload/v1763911074/3d-simple-group-user-icon-isolated-render-group-profile-photo-symbol-ui-avatar-sign-human-management-hr-business-group-or-team-person-or-people-gui-element-realistic-illustration-vector_ppkpa3.jpg"
  );
  const [loading, setLoading] = useState(false);

  // Check if current user is admin
  const isAdmin = grp.admins?.includes(curr._id);

  // General utility function to fetch user details by ID
  const fetchUserDetails = useCallback(async (userId) => {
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
      return data.user || null;
    } catch (err) {
      console.error("Error fetching user details:", err, userId);
      return null;
    }
  }, []);

  // 📌 Fetch friends on mount
  useEffect(() => {
    const userFriends = async () => {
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
        console.error("Error fetching friends:", err);
      }
    };
    userFriends();
  }, []);

  // 📌 Load full member list when "Show All" modal opens
  const loadAllMembers = useCallback(async () => {
    if (!grp.members || grp.members.length === 0) {
      setMembers([]);
      return;
    }
    setIsMembersLoading(true);
    setMembers([]);
    try {
      const fetchPromises = grp.members.map(async (id) => {
        const user = await fetchUserDetails(id);
        if (user) {
          // Attach admin status
          return { ...user, isAdmin: grp.admins.includes(id) };
        }
        return null;
      });

      const results = await Promise.all(fetchPromises);
      setMembers(results.filter((m) => m !== null));
    } catch (err) {
      console.error("Error loading members:", err);
    } finally {
      setIsMembersLoading(false);
    }
  }, [grp.members, grp.admins, fetchUserDetails]);

  // 📌 Load request list when "Requests" modal opens
  const loadRequests = useCallback(async () => {
    if (!grp.memberRequest || grp.memberRequest.length === 0) {
      setRequestingUsers([]);
      return;
    }
    setIsRequestsLoading(true);
    try {
      const fetchPromises = grp.memberRequest.map(fetchUserDetails);

      const results = await Promise.all(fetchPromises);
      setRequestingUsers(results.filter((u) => u !== null));
    } catch (err) {
      console.error("Error loading requests:", err);
    } finally {
      setIsRequestsLoading(false);
    }
  }, [grp.memberRequest, fetchUserDetails]);

  // Handle member loading on modal open
  useEffect(() => {
    if (showAllMembers) {
      loadAllMembers();
    }
    if (showRequests) {
      loadRequests();
    }
  }, [
    showAllMembers,
    showRequests,
    grp.members,
    grp.memberRequest,
    loadAllMembers,
    loadRequests,
  ]);

  // Handle group profile update
  const handleUpdate = async () => {
    if (!groupname.trim()) return alert("Group name cannot be empty");

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("groupId", grp._id);
      formData.append("groupname", groupname);
      formData.append("bio", bio);
      if (avatarFile) formData.append("avatar", avatarFile);

      const res = await fetch(
        `${import.meta.env.VITE_API_REACT}groupApi/updateProfile`,
        {
          method: "POST",
          credentials: "include",
          body: formData,
        }
      );

      const data = await res.json();
      if (res.ok) {
        alert("Profile updated successfully!");
        // Update the preview immediately
        setPreview(
          data.group.avatar ||
            "https://res.cloudinary.com/dfdyvc43n/image/upload/v1763911074/3d-simple-group-user-icon-isolated-render-group-profile-photo-symbol-ui-avatar-sign-human-management-hr-business-group-or-team-person-or-people-gui-element-realistic-illustration-vector_ppkpa3.jpg"
        );
      } else {
        alert("Update failed: " + data.message);
      }
    } catch (error) {
      console.error("Update error:", error);
      alert("Something went wrong with the update.");
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    if (!selectedFriend.length) return;

    try {
      const data = await fetch(
        `${import.meta.env.VITE_API_REACT}groupApi/addMembers`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            groupId: grp._id,
            senderId: curr._id,
            receiverIds: selectedFriend, // array of user IDs
          }),
        }
      );

      const res = await data.json();
      if (data.ok) {
        alert("Invite(s) sent successfully!");
      } else {
        alert("Failed to send invite(s): " + res.message);
      }
    } catch (error) {
      console.error("Add members error:", error);
      alert("Something went wrong while adding members.");
    }

    setSelectedFriend([]);
    setShowAddModal(false);
  };

  const handleReqAction = async (requesterId, action) => {
    const endpoint =
      action === "accept" ? "acceptMemberRqt" : "rejectMemberRqt";

    try {
      const data = await fetch(
        `${import.meta.env.VITE_API_REACT}groupApi/${endpoint}`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            groupId: grp._id,
            requester: requesterId,
            accepter: curr._id,
          }),
        }
      );
      const res = await data.json();
      if (data.ok) {
        // Optimistically update the UI by removing the user from the requests list
        setRequestingUsers((prev) => prev.filter((u) => u._id !== requesterId));
        alert(`Request ${action}ed successfully!`);
      } else {
        alert(`Failed to ${action} request: ${res.message}`);
      }
    } catch (error) {
      console.error(`${action} request error:`, error);
      alert(`Something went wrong while processing the request.`);
    }
  };

  const acceptReq = (id) => handleReqAction(id, "accept");
  const rejectReq = (id) => handleReqAction(id, "reject");

  // Handle avatar file selection and local preview
  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  return (
    <div className="w-full h-full bg-zinc-900 text-white flex flex-col overflow-y-auto">
      {/* ===== Header ===== */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-zinc-800 sticky top-0 bg-zinc-900 z-10">
        <h2 className="text-lg font-semibold tracking-wide">Group Info</h2>
        <button
          onClick={cancel}
          className="hover:bg-zinc-800 p-2 rounded-full transition"
        >
          <X size={22} />
        </button>
      </div>

      {/* ===== Admin Restriction Message ===== */}
      {!isAdmin && (
        <div className="bg-amber-500/20 text-amber-300 text-center py-2 font-medium border-b border-amber-500/30">
          ⚠ You are not an admin — group settings are read-only.
        </div>
      )}

      {/* ===== Group Profile Section (Scrollable Content) ===== */}
      <div className="flex flex-col items-center p-6 space-y-6 flex-grow">
        <div className="relative group">
          <img
            src={preview}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src =
                "https://res.cloudinary.com/dfdyvc43n/image/upload/v1763911074/3d-simple-group-user-icon-isolated-render-group-profile-photo-symbol-ui-avatar-sign-human-management-hr-business-group-or-team-person-or-people-gui-element-realistic-illustration-vector_ppkpa3.jpg";
            }}
            alt="group avatar"
            className="w-28 h-28 rounded-full object-cover border-4 border-amber-500 transition duration-300"
          />
          {isAdmin && (
            <>
              {/* Overlay for file input indication */}
              <div className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition duration-300 pointer-events-none">
                <span className="text-white text-xs font-semibold">
                  Change Avatar
                </span>
              </div>
              <input
                type="file"
                accept="image/*"
                className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                onChange={handleAvatarChange}
              />
            </>
          )}
        </div>

        <div className="w-full max-w-sm space-y-4">
          <div>
            <label className="text-sm text-gray-400">Group Name</label>
            <input
              type="text"
              value={groupname}
              onChange={(e) => setGroupName(e.target.value)}
              disabled={!isAdmin}
              placeholder="Enter group name"
              className={`bg-zinc-800 mt-1 text-white px-4 py-2 rounded-lg w-full transition duration-200 focus:outline-none ${
                isAdmin
                  ? "focus:ring-2 focus:ring-amber-500"
                  : "opacity-60 cursor-not-allowed border border-zinc-700"
              }`}
            />
          </div>

          <div>
            <label className="text-sm text-gray-400">Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              disabled={!isAdmin}
              placeholder="Group description or motto"
              className={`bg-zinc-800 mt-1 text-white px-4 py-2 rounded-lg w-full h-20 transition duration-200 focus:outline-none resize-none ${
                isAdmin
                  ? "focus:ring-2 focus:ring-amber-500"
                  : "opacity-60 cursor-not-allowed border border-zinc-700"
              }`}
            />
          </div>

          {isAdmin && (
            <button
              onClick={handleUpdate}
              disabled={loading}
              className={`w-full py-2 rounded-lg font-bold text-lg tracking-wider transition duration-300 shadow-lg ${
                loading
                  ? "bg-gray-700 text-gray-400 cursor-not-allowed"
                  : "bg-amber-500 text-zinc-900 hover:bg-amber-400 hover:shadow-amber-500/30"
              }`}
            >
              {loading ? "Updating..." : "Update Profile"}
            </button>
          )}
        </div>
      </div>

      {/* ===== Action Buttons ===== */}
      <div className="px-6 pb-6 pt-2 w-full max-w-sm mx-auto flex flex-wrap justify-center gap-3">
        {isAdmin && (
          <button
            onClick={() => setShowAddModal(true)}
            className="flex-1 min-w-[100px] bg-amber-500 text-zinc-900 px-4 py-2 rounded-lg font-medium hover:bg-amber-400 transition shadow-md"
          >
            Add Members
          </button>
        )}
        <button
          onClick={() => setShowAllMembers(true)}
          className="flex-1 min-w-[100px] bg-zinc-800 px-4 py-2 rounded-lg font-medium hover:bg-zinc-700 transition shadow-md text-gray-300"
        >
          Show All
        </button>
        {isAdmin && (
          <button
            onClick={() => setShowRequests(true)}
            className="flex-1 min-w-[100px] bg-zinc-800 px-4 py-2 rounded-lg font-medium hover:bg-zinc-700 transition shadow-md text-gray-300"
          >
            Requests ({grp.memberRequest.length})
          </button>
        )}
      </div>

      {/* Add Members Modal */}
      {showAddModal && isAdmin && (
        <Modal title="Invite Friends" onClose={() => setShowAddModal(false)}>
          <div className="max-h-60 overflow-y-auto space-y-2 pr-2">
            {friends.length > 0 ? (
              friends.map((friend) => (
                <label
                  key={friend._id}
                  className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition ${
                    grp.members.includes(friend._id)
                      ? "bg-zinc-700 text-gray-500 cursor-not-allowed opacity-70"
                      : "bg-zinc-800 hover:bg-zinc-700"
                  }`}
                >
                  <input
                    type="checkbox"
                    disabled={grp.members.includes(friend._id)}
                    checked={selectedFriend.includes(friend._id)}
                    onChange={() => {
                      if (selectedFriend.includes(friend._id)) {
                        setSelectedFriend(
                          selectedFriend.filter((id) => id !== friend._id)
                        );
                      } else {
                        setSelectedFriend([...selectedFriend, friend._id]);
                      }
                    }}
                    className="form-checkbox h-4 w-4 text-amber-500 bg-zinc-600 border-zinc-500 rounded focus:ring-amber-500"
                  />

                  <img
                    src={
                      friend.avatar ||
                      "https://res.cloudinary.com/dfdyvc43n/image/upload/v1763910887/user-icon-flat-isolated-on-white-background-user-symbol-vector-illustration_uk2pcu.jpg"
                    }
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src =
                        "https://res.cloudinary.com/dfdyvc43n/image/upload/v1763910887/user-icon-flat-isolated-on-white-background-user-symbol-vector-illustration_uk2pcu.jpg";
                    }}
                    alt="friend avatar"
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <span className="flex-1 truncate">{friend.username}</span>
                  {grp.members.includes(friend._id) && (
                    <span className="text-xs text-gray-400">
                      Already a member
                    </span>
                  )}
                </label>
              ))
            ) : (
              <p className="text-gray-400 text-sm text-center py-4">
                No friends available to invite.
              </p>
            )}
          </div>
          <button
            onClick={handleAdd}
            disabled={!selectedFriend.length}
            className="mt-6 bg-amber-500 w-full py-2 rounded-lg font-bold text-lg text-zinc-900 hover:bg-amber-400 disabled:bg-gray-700 disabled:text-gray-400 transition"
          >
            Send Invite ({selectedFriend.length})
          </button>
        </Modal>
      )}

      {/* All Members Modal */}
      {showAllMembers && (
        <Modal
          title={`All Members (${grp.members.length})`}
          onClose={() => {
            setShowAllMembers(false);
            setMembers([]);
          }}
        >
          {isMembersLoading && <LoadingSpinner />}
          {!isMembersLoading && members.length > 0 ? (
            <div className="max-h-72 overflow-y-auto space-y-2 pr-2">
              {members.map((m) => (
                <div
                  key={m._id}
                  className="flex items-center justify-between bg-zinc-800 p-3 rounded-lg transition"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={
                        m.avatar ||
                        "https://res.cloudinary.com/dfdyvc43n/image/upload/v1763910887/user-icon-flat-isolated-on-white-background-user-symbol-vector-illustration_uk2pcu.jpg"
                      }
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src =
                          "https://res.cloudinary.com/dfdyvc43n/image/upload/v1763910887/user-icon-flat-isolated-on-white-background-user-symbol-vector-illustration_uk2pcu.jpg";
                      }}
                      alt="member avatar"
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <span className="font-medium text-white">{m.username}</span>
                  </div>
                  {m.isAdmin && (
                    <span className="text-amber-500 text-xs font-semibold bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/30">
                      Admin
                    </span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            !isMembersLoading && (
              <p className="text-gray-400 text-sm text-center py-4">
                No members yet.
              </p>
            )
          )}
        </Modal>
      )}

      {/* Requests Modal */}
      {showRequests && isAdmin && (
        <Modal
          title={`Member Requests (${grp.memberRequest.length})`}
          onClose={() => {
            setShowRequests(false);
            setRequestingUsers([]);
          }}
        >
          {isRequestsLoading && <LoadingSpinner />}
          {!isRequestsLoading && requestingUsers.length > 0 ? (
            <div className="max-h-72 overflow-y-auto space-y-2 pr-2">
              {requestingUsers.map((m) => (
                <div
                  key={m._id}
                  className="flex items-center justify-between bg-zinc-800 p-3 rounded-lg transition"
                >
                  {/* The Link component is kept for conceptual routing, but should be replaced 
                      with proper context-aware navigation if using a full router. */}
                  <div
                    className="flex items-center gap-3 hover:text-amber-500 transition cursor-pointer"
                    // onClick={() => window.location.href = `/explore/${m._id}`}
                  >
                    <img
                      src={
                        m.avatar ||
                        "https://res.cloudinary.com/dfdyvc43n/image/upload/v1763910887/user-icon-flat-isolated-on-white-background-user-symbol-vector-illustration_uk2pcu.jpg"
                      }
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src =
                          "https://res.cloudinary.com/dfdyvc43n/image/upload/v1763910887/user-icon-flat-isolated-on-white-background-user-symbol-vector-illustration_uk2pcu.jpg";
                      }}
                      alt="requesting user avatar"
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <span className="font-medium text-white">
                      {m.username || m._id}
                    </span>
                  </div>

                  <div className="flex gap-2 text-lg">
                    <button
                      onClick={() => acceptReq(m._id)}
                      className="w-8 h-8 flex items-center justify-center rounded-full bg-green-600 text-white hover:bg-green-500 transition"
                      title="Accept"
                    >
                      ✓
                    </button>
                    <button
                      onClick={() => rejectReq(m._id)}
                      className="w-8 h-8 flex items-center justify-center rounded-full bg-red-600 text-white hover:bg-red-500 transition"
                      title="Reject"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            !isRequestsLoading && (
              <p className="text-gray-400 text-sm text-center py-4">
                No pending member requests.
              </p>
            )
          )}
        </Modal>
      )}
    </div>
  );
}

export default GroupSettings;
