import React, { useState, useEffect, useRef } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
// Assuming component/page imports are correct
import Navbar from "./components/Nav";
import Home from "./pages/home";
import Chat from "./pages/chat";
import Explore from "./pages/explore";
import MyProfile from "./components/myProfile";
import User from "./pages/user";
import Group from "./pages/group";
import Settings from "./components/settings";
import Login from "./components/login";
import Register from "./components/register";

function App() {
  const [showProfile, setShowProfile] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const location = useLocation();
  const modalRef = useRef(null);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        setShowProfile(false);
        setShowSettings(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Check if the navbar should be visible on the current route
  const shouldShowNavbar =
    location.pathname !== "/" &&
    location.pathname !== "/login" &&
    location.pathname !== "/register";

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-neutral-800">
      {/* Navbar - Rendered conditionally */}
      {shouldShowNavbar && (
        <Navbar
          onProfileBtn={() => setShowProfile(!showProfile)}
          onSettingsBtn={() => setShowSettings(!showSettings)}
        />
      )}

      <div
        className={`flex-1 relative overflow-hidden ${
          shouldShowNavbar ? "ml-0" : ""
        }`}
      >
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/explore/:id" element={<User />} />
          <Route path="/explore/group/:id" element={<Group />} />
          <Route path="/chat" element={<Chat />} />
        </Routes>

        {/* Profile / Settings modals */}
        {(showProfile || showSettings) && (
          // ✨ This container is aligned to the bottom-left corner
          <div className="fixed inset-0 z-50 p-0 md:p-6 flex justify-center items-center md:justify-start md:items-end pointer-events-none">
            <div
              ref={modalRef}
              className="
    h-full w-full rounded-none p-0 
    md:relative md:left-16 md:bottom-6 md:h-2/3 md:w-full md:max-w-md md:rounded-md 
    shadow-lg pointer-events-auto bg-neutral-900 text-white overflow-hidden
  "
            >
              {showProfile && !showSettings && (
                <MyProfile onClose={() => setShowProfile(false)} />
              )}
              {!showProfile && showSettings && (
                <Settings onClose={() => setShowSettings(false)} />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
