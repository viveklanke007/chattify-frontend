import React, { useState, useEffect } from "react";
import { useGetCurrentUserDetailsQuery } from "../redux/apiSlice";
import { Link, useLocation } from "react-router-dom";
import { MessageSquare, Users, Settings } from "lucide-react";

const Navbar = ({ onProfileBtn, onSettingsBtn }) => {
  const location = useLocation();

  const { data: currentUserData, isLoading: isCurrentUserLoading } =
    useGetCurrentUserDetailsQuery({
      pollingInterval: 30000,
    });

  const user = currentUserData?.user;

  const avatarSrc =
    user?.avatar ||
    "https://res.cloudinary.com/dfdyvc43n/image/upload/v1763910887/user-icon-flat-isolated-on-white-background-user-symbol-vector-illustration_uk2pcu.jpg";

  const NavItem = ({ to, icon: Icon, label }) => {
    const isActive = location.pathname.startsWith(to);

    return (
      <Link
        to={to}
        title={label}
        className={`
          relative flex items-center justify-center h-12 w-12 rounded-xl transition-all duration-300 ease-in-out
          hover:scale-[1.05] active:scale-[0.98]
          ${
            isActive
              ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/50"
              : "text-gray-500 hover:text-indigo-500"
          }
          dark:text-gray-400 dark:hover:text-indigo-400 dark:hover:bg-neutral-800
        `}
      >
        <Icon className="h-7 w-7" />
        <span
          className="md:hidden absolute -bottom-6 text-xs font-medium 
          text-gray-600 dark:text-gray-400 transition-opacity duration-300"
        >
          {label.split("/")[0]}
        </span>
      </Link>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <nav
        className="
          hidden md:flex flex-col justify-between items-center py-6 fixed left-0 top-0 w-16 h-screen z-50
          transition-colors duration-500
          bg-white shadow-xl border-r border-gray-200 
          dark:bg-neutral-900 dark:shadow-2xl dark:shadow-black/50 dark:border-gray-800
        "
      >
        <div className="flex flex-col items-center">
          <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400 mb-10 border-b-2 border-indigo-600 dark:border-indigo-400 pb-1 px-1 transition-colors duration-300">
            C⚡️
          </div>

          <div className="flex flex-col gap-8 items-center">
            <NavItem to="/chat" icon={MessageSquare} label="Chats" />
            <NavItem to="/explore" icon={Users} label="Friends" />
          </div>
        </div>

        {/* Bottom Icons */}
        <div className="flex flex-col gap-8 items-center">
          <button
            onClick={onSettingsBtn}
            title="Settings"
            className="flex items-center justify-center h-12 w-12 rounded-xl transition-all duration-300 ease-in-out active:scale-95
              text-gray-500 hover:bg-gray-100 hover:text-indigo-500 
              dark:text-gray-400 dark:hover:bg-neutral-800 dark:hover:text-white"
          >
            <Settings className="h-7 w-7" />
          </button>

          {/* Desktop Avatar */}
          <button
            onClick={onProfileBtn}
            title="User Profile"
            className="relative flex items-center justify-center h-10 w-10 rounded-full bg-indigo-500 text-white font-bold text-lg 
              shadow-md hover:shadow-lg hover:shadow-indigo-500/50 transition-all duration-300 ease-in-out active:scale-90
              ring-2 ring-indigo-700 dark:ring-indigo-500 overflow-hidden"
          >
            <img
              src={avatarSrc}
              alt="Avatar"
              className="w-full h-full rounded-full object-cover"
            />
          </button>
        </div>
      </nav>

      {/* Mobile Bottom Navbar */}
      <nav
        className="
          md:hidden fixed bottom-0 left-0 right-0 h-16 z-50 flex justify-around items-center px-2 shadow-2xl
          bg-white border-t border-gray-200 
          dark:bg-neutral-900 dark:border-gray-800
        "
      >
        <NavItem to="/chat" icon={MessageSquare} label="Chats" />
        <NavItem to="/explore" icon={Users} label="Friends" />

        {/* Mobile Settings */}
        <button
          onClick={onSettingsBtn}
          title="Settings"
          className="flex items-center justify-center h-12 w-12 rounded-xl transition-all duration-300 ease-in-out active:scale-95
              text-gray-500 hover:bg-gray-100 hover:text-indigo-500 
              dark:text-gray-400 dark:hover:bg-neutral-800 dark:hover:text-white"
        >
          <Settings className="h-7 w-7" />
          <span className="absolute -bottom-6 text-xs font-medium text-gray-600 dark:text-gray-400">
            Settings
          </span>
        </button>

        {/* Mobile Avatar */}
        <button
          onClick={onProfileBtn}
          title="User Profile"
          className="relative flex items-center justify-center h-10 w-10 rounded-full bg-indigo-500 text-white font-bold text-lg 
              shadow-md hover:shadow-lg hover:shadow-indigo-500/50 transition-all duration-300 ease-in-out active:scale-90
              ring-2 ring-indigo-700 dark:ring-indigo-500 overflow-hidden"
        >
          <img
            src={avatarSrc}
            alt="User Avatar"
            className="w-full h-full rounded-full object-cover"
          />

          <span className="absolute -bottom-6 text-xs font-medium text-gray-600 dark:text-gray-400">
            Profile
          </span>
        </button>
      </nav>
    </>
  );
};

export default Navbar;
