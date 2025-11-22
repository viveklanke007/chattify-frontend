import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogIn, AtSign, Lock, ArrowLeft } from "lucide-react";

function Login() {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Custom CSS for animations and background
  const styles = (
    <style>{`
      /* Custom Shadow for a floating, stylish look */
      .shadow-3xl {
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.1);
      }

      /* Background Wave Animation */
      @keyframes wave {
        0% { background-position: 0% 50%; }
        50% { background-position: 100% 50%; }
        100% { background-position: 0% 50%; }
      }

      .animated-bg {
        /* Deeper, more saturated gradient for a rich backdrop */
        background: linear-gradient(-45deg, #c7d2fe, #e0e7ff, #f0f4ff, #c7d2fe); 
        background-size: 400% 400%;
        animation: wave 18s ease infinite; 
        font-family: 'Inter', sans-serif;
      }

      /* Blob Animations for Graphics */
      @keyframes float1 {
        0%, 100% { transform: translate(0, 0) rotate(0deg); }
        50% { transform: translate(80px, -70px) rotate(20deg) scale(1.1); } /* Slightly larger movement */
      }
      @keyframes float2 {
        0%, 100% { transform: translate(0, 0) rotate(0deg); }
        50% { transform: translate(-90px, 60px) rotate(-25deg) scale(1.1); }
      }

      /* Main content wrapper and pseudo-elements for blobs */
      .form-wrapper {
        position: relative;
        z-index: 10;
      }
      /* Enhanced Muted blue/indigo blobs */
      .form-wrapper::before {
        content: '';
        position: absolute;
        top: -150px; /* Adjusted for smaller form context */
        left: -150px;
        width: 400px; /* Smaller blobs for form */
        height: 400px;
        background: radial-gradient(circle, rgba(99, 102, 241, 0.5), transparent 70%); 
        border-radius: 50%;
        animation: float1 18s infinite ease-in-out;
        z-index: -1;
      }
      .form-wrapper::after {
        content: '';
        position: absolute;
        bottom: -180px;
        right: -180px;
        width: 500px;
        height: 500px;
        background: radial-gradient(circle, rgba(129, 140, 248, 0.4), transparent 60%);
        border-radius: 50%;
        animation: float2 22s infinite ease-in-out reverse;
        z-index: -1;
      }
      
      /* Main content fade-in */
      .animate-fade-in {
        animation: fadeIn 0.8s ease-out forwards;
        opacity: 0;
        transform: translateY(30px); /* Deeper drop shadow */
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

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_REACT}userApi/login`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email, password: pass }),
        }
      );

      const data = await res.json();
      console.log("this is login", data);

      if (res.ok) {
        setTimeout(() => {
          navigate("/chat");
        }, 200);
      } else {
        setError(
          data.message || "Login failed. Please check your credentials."
        );
      }
    } catch (err) {
      console.error("error", err);
      setError("An error occurred during connection. Please try again.");
    }

    setLoading(false);
    // setEmail(""); // Keep values for easier re-submission on error
    // setPass("");
  };

  return (
    <>
      {styles}
      <div className="min-h-screen flex items-center justify-center p-4 animated-bg overflow-x-hidden">
        <div className="form-wrapper w-full max-w-md bg-white/30 backdrop-blur-3xl p-8 rounded-[2.5rem] shadow-3xl border border-white/50 animate-fade-in">
          {/* Back Button */}
          <button
            onClick={() => navigate("/")}
            className="flex items-center text-gray-700 hover:text-indigo-600 transition mb-8 font-semibold"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            <span className="text-sm">Back to Home</span>
          </button>

          <div className="flex items-center justify-center mb-8">
            <LogIn className="w-9 h-9 text-indigo-700 mr-4 p-1 bg-white/70 rounded-full shadow-md" />
            <h1 className="text-4xl font-extrabold text-gray-900">Sign In</h1>
          </div>

          <form onSubmit={handelSubmit} className="space-y-7">
            {/* Email Input */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Email Address
              </label>
              <div className="relative">
                <AtSign className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                  className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl shadow-inner focus:ring-indigo-500 focus:border-indigo-500 transition duration-300 bg-white/80 text-gray-800 placeholder-gray-500"
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  id="password"
                  type="password"
                  value={pass}
                  onChange={(e) => setPass(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl shadow-inner focus:ring-indigo-500 focus:border-indigo-500 transition duration-300 bg-white/80 text-gray-800 placeholder-gray-500"
                />
              </div>
            </div>

            {/* Error Message Display */}
            {error && (
              <div className="text-sm p-4 bg-red-100 text-red-700 rounded-lg shadow-md animate-fade-in">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-lg text-lg font-bold text-white transition duration-300 transform 
                ${
                  loading
                    ? "bg-indigo-400 cursor-not-allowed"
                    : "bg-indigo-600 hover:bg-indigo-700 hover:scale-[1.01] active:scale-95 shadow-indigo-500/50"
                }`}
            >
              {loading ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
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
                  Signing In...
                </>
              ) : (
                "Log In"
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-gray-600 font-medium">
            Don't have an account?{" "}
            <button
              onClick={() => navigate("/register")}
              className="font-bold text-indigo-600 hover:text-indigo-800 transition"
            >
              Register here
            </button>
          </p>
        </div>
      </div>
    </>
  );
}

export default Login;
