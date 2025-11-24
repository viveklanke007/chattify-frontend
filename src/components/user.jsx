import React from "react";
import { useEffect } from "react";
import { useState } from "react";
import { Link } from "react-router-dom";

function user({ Id }) {
  const [user, setuser] = useState(null);
  const [loading, setLoading] = useState(false);

  const details = async () => {
    const res = await fetch(
      `${import.meta.env.VITE_API_REACT}userApi/getUserDetails`,
      {
        method: "POST",
        credentials: "include",
        headers: { "COntent-Type": "application/json" },
        body: JSON.stringify({ userId: Id }),
      }
    );
    const data = await res.json();
    setuser(data.user);
    setLoading(true);
  };
  useEffect(() => {
    details();
  }, []);
  useEffect(() => {}, [user, loading]);

  return (
    <div className="flex flex-col justify-center items-center gap-4 h-60 w-56 ">
      {loading && (
        <Link to={`/explore/${Id}`}>
          <div className="flex justify-center items-center flex-col gap-1">
            <img
              src={
                user.avatar ||
                "https://res.cloudinary.com/dfdyvc43n/image/upload/v1763910887/user-icon-flat-isolated-on-white-background-user-symbol-vector-illustration_uk2pcu.jpg"
              }
              className="h-20 w-20 rounded-full outline-1 outline-white"
            ></img>

            <h2 className="text-center text-white" href={`/${Id}`}>
              {user.username}
            </h2>
            <h2 className="text-center text-white">{user.email}</h2>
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
