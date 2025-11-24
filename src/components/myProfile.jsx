import React from "react";
import { useNavigate } from "react-router-dom"; // ⬅️ Import for navigation
import { useGetCurrentUserDetailsQuery } from "../redux/apiSlice";
import { X } from "lucide-react"; // ✨ Added X icon

// ✨ 1. Accept the onClose prop
function MyProfile({ onClose }) {
  const navigate = useNavigate(); // ⬅️ Initialize useNavigate for redirect

  const {
    data: currentUserData,
    isLoading: isCurrentUserLoading,
    // ... (rest of your query)
  } = useGetCurrentUserDetailsQuery(undefined, {
    pollingInterval: 30000,
  });

  const user = currentUserData?.user;

  const logout = async () => {
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_REACT}userApi/logout`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        }
      );

      const data = await res.json();
      console.log("Logout:", data);

      if (res.ok) {
        // Redirect to login or home
        navigate("/"); // 🔁 Redirect to homepage (change as needed)
        if (onClose) onClose(); // ✨ Close the modal on logout
      } else {
        console.error("Logout failed:", data.message);
      }
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  return (
    // ✨ 2. Make the root div a full-height flex column
    <div className="h-full w-full flex flex-col font-sans text-white overflow-hidden bg-neutral-900">
      {/* ✨ 3. Add a header, just like Settings.jsx */}
      <div className="flex items-center justify-between h-16 flex-shrink-0 px-4 border-b border-zinc-700">
        <h2 className="text-xl font-bold">Profile</h2>
        <button
          onClick={onClose} // ✨ This button closes the whole modal
          className="text-gray-400 p-1 rounded-full hover:bg-zinc-700 md:hidden"
          aria-label="Close profile"
        >
          <X size={24} />
        </button>
      </div>

      {/* ✨ 4. Make the content area scrollable */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-gradient-to-br from-neutral-800 to-neutral-900">
        {user ? (
          <div className="flex flex-col items-center gap-6">
            <img
              src={
                user.avatar ||
                "https://res.cloudinary.com/dfdyvc43n/image/upload/v1763910887/user-icon-flat-isolated-on-white-background-user-symbol-vector-illustration_uk2pcu.jpg"
              }
              alt="User Avatar"
              className="w-28 h-28 rounded-full border-4 border-white shadow-md object-cover"
            />
            <div className="text-center">
              <h2 className="text-3xl font-extrabold">{user.username}</h2>
              <p className="text-gray-400 text-sm">{user.email}</p>
            </div>
            <button
              onClick={logout}
              className="bg-red-500 hover:bg-red-600 transition-colors text-white font-medium py-2 px-6 rounded-full shadow-md mt-4"
            >
              Log Out
            </button>
          </div>
        ) : (
          <p className="text-center text-gray-400 animate-pulse">
            Loading profile...
          </p>
        )}
      </div>
    </div>
  );
}

export default MyProfile;
