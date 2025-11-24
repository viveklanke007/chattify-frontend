import React, { useEffect, useState } from "react";
import { useGetCurrentUserDetailsQuery } from "../../redux/apiSlice";

function AccountSettings() {
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [avatarFile, setAvatarFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);

  // RTK Query: Single source of truth for current user data
  const {
    data: currentUserData,
    isLoading: isCurrentUserLoading,
    refetch: refetchCurrentUser, // Crucial for updating state after a successful POST
  } = useGetCurrentUserDetailsQuery(undefined, {
    // Keep polling interval to refresh connection status, etc.
    pollingInterval: 30000,
  });

  const user = currentUserData?.user;

  useEffect(() => {
    if (user) {
      // Set local states based on RTK Query data
      setUsername(user.username || "");
      setBio(user.bio || "");
      // Set the current avatar as the default preview
      setPreview(
        user.avatar ||
          "https://res.cloudinary.com/dfdyvc43n/image/upload/v1763910887/user-icon-flat-isolated-on-white-background-user-symbol-vector-illustration_uk2pcu.jpg"
      );
      setAvatarFile(null); // Clear any potentially pending file upload
    }
  }, [user]); // Dependency on 'user' ensures this syncs when data arrives/changes

  // 2. Preview new image when uploaded
  useEffect(() => {
    if (avatarFile) {
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(avatarFile);
    }
    // If avatarFile is cleared (e.g., successful upload syncs via 'user' useEffect),
    // the local preview remains the URL set in the 'user' useEffect.
  }, [avatarFile]);

  const handleUpdate = async () => {
    if (!username.trim()) {
      alert("Username cannot be empty");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("username", username);
      formData.append("bio", bio);
      if (avatarFile) {
        formData.append("avatar", avatarFile);
      }

      const res = await fetch(
        `${import.meta.env.VITE_API_REACT}userApi/updateProfile`,
        {
          method: "POST",
          credentials: "include",
          body: formData,
        }
      );

      const data = await res.json();

      if (res.ok) {
        alert("Profile updated!");

        // 🛑 REMOVED: setUser(data.user); - No local user state anymore
        // 🛑 REMOVED: setPreview... (will be handled by the refetch sync)

        // ✅ FIX: Use refetch to update RTK Query state, which then updates the local form state via the first useEffect.
        await refetchCurrentUser();
      } else {
        alert("Update failed: " + data.message);
      }
    } catch (error) {
      console.error("Update error:", error);
      alert("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Account Settings</h2>

      {isCurrentUserLoading ? (
        <p className="text-gray-400">Loading account settings...</p>
      ) : user ? (
        <div className="space-y-6">
          {/* Avatar */}
          <div className="flex flex-col items-center">
            <img
              // Use local 'preview' state, which is initialized from 'user.avatar'
              src={preview}
              alt="Avatar"
              className="w-24 h-24 rounded-full border object-cover mb-2"
            />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setAvatarFile(e.target.files[0])}
              className="text-sm text-gray-300"
            />
          </div>

          {/* Username */}
          <div>
            <label className="block mb-1">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="bg-zinc-800 text-white px-3 py-2 rounded w-full"
            />
          </div>

          {/* Email (read-only) */}
          <div>
            <label className="block mb-1">Email</label>
            <input
              type="text"
              value={user.email} // Directly use the RTK Query data
              disabled
              className="bg-zinc-700 text-gray-400 px-3 py-2 rounded w-full"
            />
          </div>

          {/* bio */}
          <div>
            <label className="block mb-1">Bio</label>
            <textarea
              type="text"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="bg-zinc-800 text-white px-3 py-2 rounded w-full"
            />
          </div>

          {/* Submit Button */}
          <button
            onClick={handleUpdate}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-500 transition px-4 py-2 rounded text-white"
          >
            {loading ? "Updating..." : "Update Profile"}
          </button>
        </div>
      ) : (
        <p className="text-red-400">Failed to load user data.</p>
      )}
    </div>
  );
}

export default AccountSettings;
