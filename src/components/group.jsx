import React from "react";
import { useEffect } from "react";
import { useState } from "react";
import { Link } from "react-router-dom";

function user({ Id }) {
  const [user, setuser] = useState(null);
  const [loading, setLoading] = useState(false);

  const details = async () => {
    const res = await fetch(
      `${import.meta.env.VITE_API_REACT}groupApi/getGrpDetails`,
      {
        method: "POST",
        credentials: "include",
        headers: { "COntent-Type": "application/json" },
        body: JSON.stringify({ groupId: Id }),
      }
    );
    const data = await res.json();
    setuser(data.grp);
    setLoading(true);
  };
  useEffect(() => {
    details();
  }, []);
  useEffect(() => {}, [user, loading]);

  return (
    <div className="flex flex-col justify-center items-center gap-4 h-60 w-56 ">
      {loading && (
        <Link to={`/explore/group/${Id}`}>
          <div className="flex justify-center items-center flex-col gap-1">
            <img
              src={
                user.avatar ||
                "https://res.cloudinary.com/dfdyvc43n/image/upload/v1763911074/3d-simple-group-user-icon-isolated-render-group-profile-photo-symbol-ui-avatar-sign-human-management-hr-business-group-or-team-person-or-people-gui-element-realistic-illustration-vector_ppkpa3.jpg"
              }
              className="h-20 w-20 rounded-full outline-1 outline-white"
            ></img>

            <h2
              className="text-center text-white"
              href={`/explore/group/${Id}`}
            >
              {user.groupname}
            </h2>
            <button className="p-2 text-white bg-blue-600 rounded-md">
              View
            </button>
          </div>
        </Link>
      )}
    </div>
  );
}

export default user;
