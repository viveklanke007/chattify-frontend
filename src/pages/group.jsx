import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

function Group() {
  const { id } = useParams();
  const [group, setGroup] = useState(null);
  const [currUser, setCurrUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isMember, setIsMember] = useState(false);
  const [requestSent, setRequestSent] = useState(false);
  const [message, setMessage] = useState(""); // 👈 message from backend

  // Fetch group and user details
  useEffect(() => {
    const getGroup = async () => {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_REACT}groupApi/getGrpDetails`,
          {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ groupId: id }),
          }
        );
        const data = await res.json();
        setGroup(data.grp);
      } catch (err) {
        console.error("Error fetching group:", err);
      } finally {
        setLoading(false);
      }
    };

    const getCurrentUser = async () => {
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
        setCurrUser(data.user || data.currentUser);
      } catch (error) {
        console.error("Error fetching current user:", error);
      }
    };

    getGroup();
    getCurrentUser();
  }, [id]);

  // Check membership or request status
  useEffect(() => {
    if (group && currUser) {
      const member = group.members?.includes(currUser._id);
      const requested = group.joinRequests?.includes(currUser._id);
      setIsMember(member);
      setRequestSent(requested);
    }
  }, [group, currUser]);

  // Send join (follow) request
  const sendJoinRequest = async () => {
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_REACT}userApi/joinGrpRqt`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ groupId: group._id }),
        }
      );
      const data = await res.json();
      console.log("Join request:", data);

      // ✅ show backend message on frontend
      if (data.message) {
        setMessage(data.message);
      }

      // ✅ handle states based on backend response
      if (data.message?.toLowerCase().includes("success")) {
        setRequestSent(true);
      }
      if (data.message?.toLowerCase().includes("already")) {
        setIsMember(true);
      }
    } catch (error) {
      console.error("Failed to send join request:", error);
      setMessage("Something went wrong. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen text-2xl text-gray-700 animate-pulse">
        Loading group details...
      </div>
    );
  }

  if (!group) {
    return (
      <div className="flex items-center justify-center h-screen text-2xl text-red-600">
        Group not found.
      </div>
    );
  }

  // Button text and style
  let buttonText = "Join";
  let buttonStyle =
    "bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:scale-105";

  if (isMember) {
    buttonText = "Member";
    buttonStyle = "bg-gray-300 text-gray-700 cursor-not-allowed";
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
            group.avatar ||
            "https://res.cloudinary.com/dfdyvc43n/image/upload/v1763911074/3d-simple-group-user-icon-isolated-render-group-profile-photo-symbol-ui-avatar-sign-human-management-hr-business-group-or-team-person-or-people-gui-element-realistic-illustration-vector_ppkpa3.jpg"
          }
          alt="Group Avatar"
          className="h-28 w-28 rounded-full mx-auto mb-4 border-4 border-blue-200 shadow-sm object-cover"
        />

        <h2 className="text-3xl font-bold text-gray-800 mb-2">
          {group.groupname}
        </h2>
        <p className="text-gray-600 mb-4">
          {group.description || "No description"}
        </p>

        <p className="text-gray-700 bg-gray-50 p-3 rounded-md">
          <span className="font-semibold text-gray-800">Members:</span>{" "}
          {group.members?.length || 0}
        </p>

        <button
          onClick={sendJoinRequest}
          disabled={isMember || requestSent}
          className={`mt-6 py-2 px-5 rounded-md w-1/2 font-medium transition-all duration-200 ${buttonStyle}`}
        >
          {buttonText}
        </button>

        {/* ✅ Show backend message below the button */}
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

export default Group;
