import React, { useEffect, useState } from "react";

export default function MoreOptions({ onClearChat, user, shoPro }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    console.log("show is changed", show);
  }, [show]);
  return (
    <>
      {/* Dropdown Options */}
      <ul className="flex flex-col items-start py-2 text-sm text-white">
        <li className="px-4 py-2 hover:bg-neutral-700 cursor-pointer w-full">
          <button onClick={shoPro} className="h-full w-full text-left">
            View Profile
          </button>
        </li>

        <li className="px-4 py-2 hover:bg-neutral-700 cursor-pointer w-full">
          <button onClick={onClearChat} className="h-full w-full text-left">
            Clear Chat
          </button>
        </li>

        <li className="px-4 py-2 hover:bg-neutral-700 cursor-pointer w-full">
          Search
        </li>

        <li className="px-4 py-2 hover:bg-neutral-700 cursor-pointer w-full">
          Block
        </li>
      </ul>

      {/* Profile Popup */}
      {show && (
        <div
          className="absolute top-16 right-4 p-6 rounded-2xl shadow-2xl backdrop-blur-sm bg-gray-900/95 text-white w-full max-w-xs z-50 
                 ring-2 ring-indigo-500/70 transition-all duration-300"
        >
          {/* Title and close (could add an X icon here too) */}
          <h2 className="text-xl font-bold mb-4 text-indigo-400 border-b border-gray-700 pb-2">
            User Profile
          </h2>

          {/* Avatar Section */}
          <div className="flex justify-center mb-5">
            <img
              // Using a generic placeholder URL for robustness in this environment
              src={
                user?.avatar
                  ? `${user.avatar}`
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

          {/* User Info */}
          <div className="space-y-3 mb-6">
            <p className="text-base flex justify-between items-center bg-gray-800 p-2 rounded-lg">
              <span className="font-medium text-gray-400">Username:</span>{" "}
              <span className="text-gray-200">
                {user?.username || "Unknown"}
              </span>
            </p>
            <p className="text-base flex justify-between items-center bg-gray-800 p-2 rounded-lg">
              <span className="font-medium text-gray-400">Email:</span>{" "}
              <span className="text-gray-200 truncate">
                {user?.email || "N/A"}
              </span>
            </p>
          </div>

          {/* Action Button */}
          <div className="flex justify-center">
            <button
              className="w-full px-4 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition duration-300 
                           shadow-md shadow-red-600/50 focus:outline-none focus:ring-4 focus:ring-red-500/50"
              onClick={() => setShow(false)}
            >
              Close Profile
            </button>
          </div>
        </div>
      )}
    </>
  );
}
