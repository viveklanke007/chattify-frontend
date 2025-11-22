import React from "react";
import { useNavigate } from "react-router-dom";
// Using lucide-react for clean, modern icons
import { MessageSquare, Zap, Smile } from "lucide-react";

// Component for a styled button with hover/click animation
const AnimatedButton = ({ onClick, children, primary = false }) => (
  <button
    onClick={onClick}
    className={`
      px-8 py-3 m-2 font-semibold text-lg rounded-full transition duration-300 ease-in-out transform shadow-lg
      ${
        primary
          ? "bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-[1.03] active:scale-95 shadow-indigo-500/50"
          : "bg-white text-indigo-600 border-2 border-indigo-600 hover:bg-indigo-50 hover:scale-[1.03] active:scale-95"
      }
    `}
  >
    {children}
  </button>
);

// Mock Chat Bubble component for the visualization, with individual slide-in animation
const ChatBubble = ({ text, time, position, icon: Icon, delay }) => (
  <div
    className={`flex ${position === "left" ? "justify-start" : "justify-end"} my-3`}
  >
    <div
      className={`max-w-xs p-3 rounded-xl shadow-md transform transition-all duration-1000 ease-out 
        ${
          position === "left"
            ? "bg-gray-300 text-black rounded-tl-none animate-slide-in-left"
            : "bg-indigo-500 text-white rounded-br-none animate-slide-in-right"
        }
      `}
      // Uses inline style to stagger the bubble animations
      style={{ animationDelay: `${delay}s`, opacity: 0 }}
    >
      <div className="flex items-center space-x-2">
        {Icon && <Icon className="w-5 h-5" />}
        <p className="text-sm">{text}</p>
      </div>
      <span
        className={`block text-xs mt-1 ${position === "left" ? "text-gray-500" : "text-indigo-200"} text-right`}
      >
        {time}
      </span>
    </div>
  </div>
);

// Main Home Component
function Home() {
  // State to trigger the main content fade-in effect after mounting
  const [isMounted, setIsMounted] = React.useState(false);

  React.useEffect(() => {
    // Start the fade-in animation
    setIsMounted(true);
  }, []);

  const navigate = useNavigate();

  const handelReg = () => {
    navigate("/register");
  };

  const handelLogin = () => {
    navigate("/login");
  };

  return (
    // Custom CSS for animations and background
    <>
      <style>{`
      @keyframes wave {
        0% { background-position: 0% 50%; }
        50% { background-position: 100% 50%; }
        100% { background-position: 0% 50%; }
      }
      .animated-bg {
        /* Subtle, flowing gradient background */
        background: linear-gradient(-45deg, #e0f7fa, #e8eaf6, #cfd8dc, #f0f4f8);
        background-size: 400% 400%;
        animation: wave 15s ease infinite;
        font-family: 'Inter', sans-serif;
      }
      /* Main content fade-in */
      .animate-fade-in {
        transition: opacity 1s ease-out, transform 1s ease-out;
        opacity: 0;
        transform: translateY(20px);
      }
      .is-mounted .animate-fade-in {
        opacity: 1;
        transform: translateY(0);
      }
      /* Chat bubble slide-in from left */
      @keyframes slideInLeft {
        from { opacity: 0; transform: translateX(-50px); }
        to { opacity: 1; transform: translateX(0); }
      }
      .animate-slide-in-left {
        animation: slideInLeft 0.5s ease-out forwards;
      }
      /* Chat bubble slide-in from right */
      @keyframes slideInRight {
        from { opacity: 0; transform: translateX(50px); }
        to { opacity: 1; transform: translateX(0); }
      }
      .animate-slide-in-right {
        animation: slideInRight 0.5s ease-out forwards;
      }
    `}</style>

      <div
        className={`min-h-screen p-4 md:p-8 flex flex-col justify-center items-center animated-bg ${isMounted ? "is-mounted" : ""}`}
      >
        {/* Main Container Card */}
        <div className="max-w-6xl w-full flex flex-col md:flex-row items-center justify-between p-8 space-y-12 md:space-y-0 md:space-x-12 bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl overflow-hidden">
          {/* Left Section: Hero Text and CTAs */}
          <div className="flex-1 text-center md:text-left">
            <div
              className="animate-fade-in"
              style={{ transitionDelay: "0.2s" }}
            >
              <Zap className="w-12 h-12 text-indigo-600 mx-auto md:mx-0 mb-4 transform hover:scale-110 transition duration-300" />
              <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 leading-tight mb-4">
                Connect Instantly.{" "}
                <span className="text-indigo-600">Chat Smarter.</span>
              </h1>
            </div>

            <div
              className="animate-fade-in"
              style={{ transitionDelay: "0.4s" }}
            >
              <p className="text-xl text-gray-600 mb-8 max-w-lg mx-auto md:mx-0">
                The fastest, most secure way to connect with friends, family,
                and colleagues around the globe. Real-time messaging at your
                fingertips.
              </p>
            </div>

            {/* Buttons */}
            <div
              className="flex justify-center md:justify-start flex-wrap animate-fade-in"
              style={{ transitionDelay: "0.6s" }}
            >
              <AnimatedButton onClick={handelReg} primary>
                <div className="flex items-center">
                  <MessageSquare className="w-5 h-5 mr-2" /> Register Now
                </div>
              </AnimatedButton>
              <AnimatedButton onClick={handelLogin}>Log In</AnimatedButton>
            </div>
          </div>

          {/* Right Section: Mockup Chat Interface */}
          {/* The mockup slightly rotates to add visual interest and transforms back on hover */}
          <div
            className="flex-1 w-full max-w-md p-6 bg-white border border-gray-200 rounded-2xl shadow-xl transform md:rotate-3 hover:rotate-0 transition-all duration-500 animate-fade-in"
            style={{ transitionDelay: "0.8s" }}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-gray-200 mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <span className="font-medium text-gray-800">
                  Live Conversation
                </span>
              </div>
              <Smile className="w-5 h-5 text-indigo-600" />
            </div>

            {/* Messages Container */}
            <div className="h-64 overflow-y-auto">
              <ChatBubble
                text="Hello, how can I help you get started with the app today?"
                time="11:30 AM"
                position="left"
                icon={MessageSquare}
                delay={0.8}
              />
              <ChatBubble
                text="I love the look of the new landing page! Is it easy to register?"
                time="11:31 AM"
                position="right"
                delay={1.0}
              />
              <ChatBubble
                text="Absolutely! Just hit the 'Register Now' button above and you're good to go."
                time="11:32 AM"
                position="left"
                delay={1.2}
              />
            </div>

            {/* Input Box */}
            <div className="mt-4 flex items-center border border-gray-300 rounded-full p-1 bg-white">
              <input
                type="text"
                placeholder="Type your message..."
                className="flex-1 p-2 focus:outline-none bg-transparent text-sm"
                disabled
              />
              <button className="bg-indigo-600 p-2 rounded-full text-white hover:bg-indigo-700 transition duration-200">
                <Zap className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Home;
