import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useGetCurrentUserDetailsQuery } from "../../redux/apiSlice";

export default function MoreOptionsGroup({
  onGroupSettings,
  onGroupRequests,
  onClearChat,
  group,
  showG,
}) {
  const [showInfo, setShowInfo] = useState(false);
  const { data: currentUserData, isLoading: isCurrentUserLoading } =
    useGetCurrentUserDetailsQuery(undefined, {
      pollingInterval: 30000,
    });

  const user = currentUserData?.user;

  const exitGroup = async () => {
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_REACT}userApi/exitGrp`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ groupId: group._id, userId: user._id }),
        }
      );
      const ans = await res.json();
      console.log("ress", ans);
    } catch (err) {
      console.log("err", err);
    }
  };

  return (
    <>
      <ul className="flex flex-col py-2 text-sm text-white">
        {/* View Group Info */}
        <li
          className="px-4 py-2 hover:bg-neutral-700 cursor-pointer"
          onClick={showG}
        >
          View Group Info
        </li>

        {/* Clear Chat */}
        <li className="px-4 py-2 hover:bg-neutral-700 cursor-pointer">
          <button onClick={onClearChat}>Clear Chat</button>
        </li>

        {/* Group Requests */}
        <li
          onClick={onGroupRequests}
          className="px-4 py-2 hover:bg-neutral-700 cursor-pointer"
        >
          Requests
        </li>

        {/* Group Settings */}
        <li
          onClick={onGroupSettings}
          className="px-4 py-2 hover:bg-neutral-700 cursor-pointer"
        >
          Group Settings
        </li>

        {/* Mute Notifications Toggle */}
        <li
          onClick={exitGroup}
          className="px-4 py-2 hover:bg-neutral-700 cursor-pointer flex justify-between items-center"
        >
          Exit Group
        </li>
      </ul>

      {/* ---- Group Info Popup ---- */}
      {showInfo && (
        <div
          className="absolute top-16 right-4 p-6 rounded-2xl shadow-2xl backdrop-blur-sm bg-gray-900/95 text-white w-80 z-50 
                 ring-2 ring-teal-500/70 transition-all duration-300 transform origin-top-right animate-scale-in"
        >
          {/* Header/Title */}
          <h2 className="text-xl font-bold mb-4 text-teal-400 border-b border-gray-700 pb-2">
            Group Info
          </h2>

          {/* Avatar Section */}
          <div className="flex justify-center mb-5">
            <img
              src={
                group.avatar ||
                "https://res.cloudinary.com/dfdyvc43n/image/upload/v1763911074/3d-simple-group-user-icon-isolated-render-group-profile-photo-symbol-ui-avatar-sign-human-management-hr-business-group-or-team-person-or-people-gui-element-realistic-illustration-vector_ppkpa3.jpg"
              }
              alt="Group Avatar"
              className="rounded-full w-24 h-24 object-cover ring-4 ring-teal-500/50 border-2 border-gray-800 shadow-xl transition transform hover:scale-105 hover:shadow-teal-500/30 duration-300"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src =
                  "https://res.cloudinary.com/dfdyvc43n/image/upload/v1763911074/3d-simple-group-user-icon-isolated-render-group-profile-photo-symbol-ui-avatar-sign-human-management-hr-business-group-or-team-person-or-people-gui-element-realistic-illustration-vector_ppkpa3.jpg";
              }}
            />
          </div>

          {/* Group Details */}
          <div className="space-y-3 mb-6">
            <p className="text-base flex justify-between items-center bg-gray-800 p-3 rounded-xl border border-teal-800/50">
              <span className="font-medium text-gray-400">Group Name:</span>{" "}
              <span className="text-gray-200 font-semibold">
                {group?.groupname || "Unknown"}
              </span>
            </p>
            <p className="text-base flex justify-between items-center bg-gray-800 p-3 rounded-xl border border-teal-800/50">
              <span className="font-medium text-gray-400">Members:</span>{" "}
              <span className="text-teal-300 font-semibold">
                {group.members?.length || 0}
              </span>
            </p>
            <p className="text-base flex justify-between items-center bg-gray-800 p-3 rounded-xl border border-teal-800/50">
              <span className="font-medium text-gray-400">Created By:</span>{" "}
              <span className="text-gray-200 truncate">
                {group.admin || "N/A"}
              </span>
            </p>
          </div>

          {/* Action Button */}
          <div className="flex justify-center">
            <button
              className="w-full px-4 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition duration-300 
                           shadow-md shadow-red-600/50 active:scale-95"
              onClick={() => setShowInfo(false)}
            >
              Close Info
            </button>
          </div>

          {/* Custom CSS for the Animation */}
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
    </>
  );
}
