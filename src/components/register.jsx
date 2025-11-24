import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserPlus, User, AtSign, Lock, ArrowLeft } from "lucide-react";

function Register() {
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [pass, setPass] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null); // Added state for error handling
  const navigate = useNavigate();

  // Custom CSS for animations and background (repeated for self-contained components)
  const styles = (
    <style>{`
      @keyframes wave {
        0% { background-position: 0% 50%; }
        50% { background-position: 100% 50%; }
        100% { background-position: 0% 50%; }
      }
      .animated-bg {
        background: linear-gradient(-45deg, #e0f7fa, #e8eaf6, #cfd8dc, #f0f4f8);
        background-size: 400% 400%;
        animation: wave 15s ease infinite;
        font-family: 'Inter', sans-serif;
      }
      .animate-fade-in {
        animation: fadeIn 0.8s ease-out forwards;
        opacity: 0;
        transform: translateY(20px);
      }
      @keyframes fadeIn {
        to { opacity: 1; transform: translateY(0); }
      }
    `}</style>
  );

  const handelSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Using a try/catch block for API calls
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_REACT}userApi/register`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: username,
            email: email,
            password: pass,
          }),
        }
      );

      const data = await res.json();
      console.log("this is register", data);

      if (res.ok) {
        setTimeout(() => {
          navigate("/chat");
        }, 200);
      } else {
        // Handle non-200 responses
        setError(
          data.message ||
            "Registration failed. This email or username might be taken."
        );
      }
    } catch (err) {
      console.error("error", err);
      setError("An error occurred during connection. Please try again.");
    }

    setLoading(false);
    setUsername("");
    setEmail("");
    setPass("");
  };

  return (
    <>
      {styles}
      <div className="min-h-screen flex items-center justify-center p-4 animated-bg">
        <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-2xl animate-fade-in">
          {/* Back Button */}
          <button
            onClick={() => navigate("/")}
            className="flex items-center text-gray-600 hover:text-indigo-600 transition mb-6"
          >
            <ArrowLeft className="w-5 h-5 mr-1" />
            <span className="text-sm">Back to Home</span>
          </button>

          <div className="flex items-center justify-center mb-6">
            <UserPlus className="w-8 h-8 text-indigo-600 mr-3" />
            <h1 className="text-3xl font-bold text-gray-900">Join the Chat</h1>
          </div>

          <form onSubmit={handelSubmit} className="space-y-6">
            {/* Username Input */}
            <div>
              <label
                htmlFor="username"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Username
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Choose a unique username"
                  required
                  className="w-full pl-10 pr-4 py-3 border text-gray-700 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition"
                />
              </div>
            </div>

            {/* Email Input */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Email Address
              </label>
              <div className="relative">
                <AtSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                  className="w-full pl-10 pr-4 py-3 border text-gray-700 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition"
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  id="password"
                  type="password"
                  value={pass}
                  onChange={(e) => setPass(e.target.value)}
                  placeholder="Create a secure password"
                  required
                  className="w-full pl-10 pr-4 py-3 border text-gray-700 border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition"
                />
              </div>
            </div>

            {/* Error Message Display */}
            {error && (
              <div className="text-sm p-3 bg-red-100 text-red-700 rounded-lg">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-md text-lg font-medium text-white transition duration-300 transform 
                ${
                  loading
                    ? "bg-indigo-400 cursor-not-allowed"
                    : "bg-indigo-600 hover:bg-indigo-700 hover:scale-[1.01] active:scale-95 shadow-indigo-500/50"
                }`}
            >
              {loading ? "Registering..." : "Register Account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-600">
            Already have an account?{" "}
            <button
              onClick={() => navigate("/login")}
              className="font-semibold text-indigo-600 hover:text-indigo-800 transition"
            >
              Log In
            </button>
          </p>
        </div>
      </div>
    </>
  );
}

export default Register;
