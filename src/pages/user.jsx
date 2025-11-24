import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

function User() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [curr, setCurr] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [requestSent, setRequestSent] = useState(false);
  const [message, setMessage] = useState(""); // 👈 message from backend

  useEffect(() => {
    const getUser = async () => {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_REACT}userApi/getUserDetails`,
          {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId: id }),
          }
        );
        const data = await res.json();
        setUser(data.user);
      } catch (err) {
        console.error("Error fetching user:", err);
      } finally {
        setLoading(false);
      }
    };

    const fetchCurrentUser = async () => {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_REACT}userApi/getCurrentDetails`,
          {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
          }
        );
        const data = await res.json();
        setCurr(data.user || data.currentUser);
      } catch (error) {
        console.error("Failed to fetch current user:", error);
      }
    };

    getUser();
    fetchCurrentUser();
  }, [id]);

  useEffect(() => {
    if (curr && user) {
      const following = curr.friends?.includes(user._id);
      setIsFollowing(following);
    }
  }, [curr, user]);

  const followRequest = async (receiverId) => {
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_REACT}userApi/friendRqt`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ receiverId }),
        }
      );
      const data = await res.json();
      console.log("Follow request:", data);

      // ✅ Show backend message
      if (data.msg) {
        setMessage(data.msg);
      }

      // ✅ Change states based on backend response
      if (data.message?.toLowerCase().includes("success")) {
        setRequestSent(true);
      } else if (data.message?.toLowerCase().includes("already")) {
        setIsFollowing(true);
      }
    } catch (error) {
      console.error("Failed to send follow request:", error);
      setMessage("Something went wrong. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen text-2xl text-gray-700 animate-pulse">
        Loading profile...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen text-2xl text-red-600">
        User not found.
      </div>
    );
  }

  // Choose button text and style based on state
  let buttonText = "Follow";
  let buttonStyle =
    "bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:scale-105";

  if (isFollowing) {
    buttonText = "Following";
    buttonStyle = "bg-gray-200 text-gray-700 cursor-not-allowed";
  } else if (requestSent) {
    buttonText = "Requested";
    buttonStyle =
      "bg-yellow-400 text-black cursor-not-allowed shadow-md hover:scale-100";
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-orange-100 flex items-center justify-center p-6">
      <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-md text-center border border-gray-200 transition-all hover:shadow-xl">
        <img
          src={
            user.avatar ||
            "https://res.cloudinary.com/dfdyvc43n/image/upload/v1763910887/user-icon-flat-isolated-on-white-background-user-symbol-vector-illustration_uk2pcu.jpg"
          }
          alt="User Avatar"
          className="h-28 w-28 rounded-full mx-auto mb-4 border-4 border-blue-200 shadow-sm object-cover"
        />

        <h2 className="text-3xl font-bold text-gray-800">{user.username}</h2>
        <p className="text-gray-500 mt-1">{user.email}</p>

        <p className="mt-4 text-gray-700 bg-gray-50 p-3 rounded-md">
          <span className="font-semibold text-gray-800">Bio:</span>{" "}
          {user.bio || "No bio available"}
        </p>

        <button
          onClick={() => followRequest(user._id)}
          disabled={isFollowing || requestSent}
          className={`mt-6 py-2 px-5 rounded-md w-1/2 font-medium transition-all duration-200 ${buttonStyle}`}
        >
          {buttonText}
        </button>

        {/* ✅ Display backend response message */}
        {message && (
          <div
            className={`mt-4 text-sm font-medium ${
              message.toLowerCase().includes("success")
                ? "text-green-600"
                : message.toLowerCase().includes("already")
                  ? "text-yellow-600"
                  : "text-red-600"
            }`}
          >
            {message}
          </div>
        )}
      </div>
    </div>
  );
}

export default User;
