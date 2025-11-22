// import React, { useState, useEffect } from "react";
// import {
//   FaSearch,
//   FaUsers,
//   FaUserFriends,
//   FaRocket,
//   FaChevronDown,
// } from "react-icons/fa";
// import User from "../components/user";
// import Group from "../components/group";
// import { useGetCurrentUserDetailsQuery } from "../redux/apiSlice";

// const { data: currentUserData, isLoading: isCurrentUserLoading } =
//   useGetCurrentUserDetailsQuery({
//     pollingInterval: 30000,
//   });

// const curUser = currentUserData?.user;

// const CustomStyles = () => (
//   <style>{`
//     /* Custom Scrollbar */
//     .custom-scrollbar::-webkit-scrollbar {
//       width: 8px;
//     }
//     .custom-scrollbar::-webkit-scrollbar-thumb {
//       background: linear-gradient(to bottom, #3b82f6, #8b5cf6);
//       border-radius: 10px;
//     }
//     .custom-scrollbar::-webkit-scrollbar-track {
//       background: #1f2937;
//     }
//     /* Hide horizontal scrollbar for tabs */
//     .hide-scrollbar {
//       -ms-overflow-style: none; /* IE and Edge */
//       scrollbar-width: none; /* Firefox */
//     }
//     .hide-scrollbar::-webkit-scrollbar {
//       display: none; /* Chrome, Safari, and Opera */
//     }
//     /* Keyframes for animations */
//     @keyframes fade-in {
//       from { opacity: 0; transform: translateY(20px); }
//       to { opacity: 1; transform: translateY(0); }
//     }
//     @keyframes slide-up {
//       from { opacity: 0; transform: translateY(30px); }
//       to { opacity: 1; transform: translateY(0); }
//     }
//     @keyframes pulse-slow {
//       0%, 100% { opacity: 1; }
//       50% { opacity: 0.7; }
//     }
//     .animate-fade-in {
//       animation: fade-in 0.8s ease-out;
//     }
//     .animate-slide-up {
//       animation: slide-up 0.6s ease-out forwards;
//       opacity: 0;
//     }
//     .animate-pulse-slow {
//       animation: pulse-slow 2s ease-in-out infinite;
//     }
//   `}</style>
// );

// function Explore() {
//   const [users, setUsers] = useState([]);
//   const [groups, setGroups] = useState([]);
//   const [search, setSearch] = useState("");
//   const [activeTab, setActiveTab] = useState("all");

//   // State to track scroll position for the dynamic header effect
//   const [isScrolled, setIsScrolled] = useState(false);

//   // Data Fetching Logic
//   useEffect(() => {
//     const fetchUsers = async () => {
//       try {
//         const res = await fetch(
//           `${import.meta.env.VITE_API_REACT}userApi/allUsers`,
//           {
//             method: "POST",
//             credentials: "include",
//             headers: { "Content-Type": "application/json" },
//             body: JSON.stringify({}),
//           }
//         );
//         const data = await res.json();
//         setUsers(data.users || []);
//       } catch (error) {
//         console.error("Failed to fetch users:", error);
//       }
//     };

//     const fetchGroups = async () => {
//       try {
//         const res = await fetch(
//           `${import.meta.env.VITE_API_REACT}groupApi/getGroups`,
//           {
//             method: "POST",
//             credentials: "include",
//             headers: { "Content-Type": "application/json" },
//             body: JSON.stringify({ userId: curUser }),
//           }
//         );
//         const data = await res.json();
//         setGroups(data.grp || []);
//       } catch (error) {
//         console.error("Failed to fetch groups:", error);
//       }
//     };
//     fetchUsers();
//     fetchGroups();
//   }, []);

//   // Scroll Event Listener for Dynamic Header
//   useEffect(() => {
//     const scrollContainer = document.getElementById("scroll-container");
//     if (!scrollContainer) return;

//     const handleScroll = () => {
//       if (scrollContainer.scrollTop > 50) {
//         setIsScrolled(true);
//       } else {
//         setIsScrolled(false);
//       }
//     };

//     scrollContainer.addEventListener("scroll", handleScroll);

//     return () => {
//       scrollContainer.removeEventListener("scroll", handleScroll);
//     };
//   }, []);

//   // Filtering Logic
//   const filteredUsers = users.filter((u) =>
//     u.username.toLowerCase().includes(search.toLowerCase())
//   );
//   const filteredGroups = groups.filter((g) =>
//     g.groupname.toLowerCase().includes(search.toLowerCase())
//   );

//   const displayedUsers =
//     activeTab === "all" || activeTab === "users" ? filteredUsers : [];
//   const displayedGroups =
//     activeTab === "all" || activeTab === "groups" ? filteredGroups : [];

//   const totalResults = displayedUsers.length + displayedGroups.length;

//   const tabs = [
//     { key: "all", label: "All", icon: FaRocket, count: totalResults },
//     {
//       key: "users",
//       label: "Users",
//       icon: FaUserFriends,
//       count: filteredUsers.length,
//     },
//     {
//       key: "groups",
//       label: "Groups",
//       icon: FaUsers,
//       count: filteredGroups.length,
//     },
//   ];

//   // Tailwind Class variables for dynamic styling
//   const headerClass = isScrolled
//     ? "transform scale-90 opacity-0 h-0 pointer-events-none m-0 p-0"
//     : "transform scale-100 opacity-100 h-auto mb-4";

//   const searchClass = isScrolled ? "p-3 pl-10 text-sm" : "p-4 pl-12 text-base";

//   const searchIconClass = isScrolled ? "text-lg left-3" : "text-xl left-4";

//   return (
//     <div className="h-[100dvh] w-full bg-neutral-900 flex flex-col items-center overflow-hidden">
//       <CustomStyles />

//       {/* Top Section Wrapper */}
//       <div className="w-full flex flex-col items-center px-4 pt-4 sm:px-6 sm:pt-6 md:px-8 md:pt-8 shrink-0 z-10 bg-neutral-900 shadow-sm">
//         {/* Header with Icon and Animation */}
//         <div
//           className={`text-center transition-all duration-300 ease-in-out overflow-hidden max-w-4xl w-full ${headerClass}`}
//         >
//           <FaRocket className="text-4xl sm:text-5xl md:text-6xl text-blue-500 mx-auto mb-2 sm:mb-4 animate-pulse-slow" />
//           <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-white bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
//             Global Discovery Hub
//           </h1>
//           <p className="text-gray-400 mt-1 sm:mt-2 text-xs sm:text-base md:text-lg">
//             Connect with the world - Users & Communities await!
//           </p>
//         </div>

//         {/* Search Bar */}
//         <div className="relative w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-xl mb-4 transition-all duration-300 ease-in-out">
//           <FaSearch
//             className={`absolute top-1/2 transform -translate-y-1/2 text-gray-400 transition-all duration-300 ${searchIconClass}`}
//           />
//           <input
//             type="text"
//             placeholder={`Search ${activeTab === "users" ? "users" : activeTab === "groups" ? "groups" : "users or groups"}...`}
//             value={search}
//             onChange={(e) => setSearch(e.target.value)}
//             className={`w-full rounded-xl bg-neutral-800 text-white border border-neutral-700 shadow-xl transition-all duration-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/50 outline-none ${searchClass}`}
//           />
//         </div>

//         {/* Tabs for Filtering */}
//         <div className="w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-xl mb-2 transition-all duration-300">
//           <div className="w-full overflow-x-auto whitespace-nowrap hide-scrollbar">
//             <div className="flex justify-center space-x-2 sm:space-x-3 md:space-x-4 bg-neutral-800/90 backdrop-blur-sm p-2 rounded-xl shadow-2xl min-w-max">
//               {tabs.map(({ key, label, icon: Icon, count }) => (
//                 <button
//                   key={key}
//                   onClick={() => setActiveTab(key)}
//                   className={`flex items-center px-3 py-2 sm:px-4 sm:py-2 md:px-6 md:py-3 rounded-lg font-semibold text-xs sm:text-sm md:text-base transition-all duration-300 ${
//                     activeTab === key
//                       ? "bg-blue-600 text-white shadow-lg shadow-blue-500/50 transform scale-[1.02]"
//                       : "text-gray-300 hover:bg-neutral-700 hover:text-white"
//                   }`}
//                 >
//                   <Icon className="mr-1 sm:mr-2 text-sm sm:text-base md:text-lg" />
//                   {label}
//                   <span
//                     className={`ml-1 sm:ml-2 text-xs font-bold px-1 py-0.5 sm:px-2 sm:py-0.5 rounded-full ${activeTab === key ? "bg-white/20" : "bg-neutral-700 text-gray-400"}`}
//                   >
//                     {count}
//                   </span>
//                 </button>
//               ))}
//             </div>
//           </div>
//         </div>

//         {/* Dynamic Results Header */}
//         <div className="w-full max-w-6xl flex justify-start items-center mb-2 px-2">
//           <h2 className="text-sm sm:text-lg md:text-2xl font-bold text-white/90">
//             Showing <span className="text-blue-400">{totalResults}</span>{" "}
//             {activeTab === "all"
//               ? "Results"
//               : activeTab === "users"
//                 ? "Users"
//                 : "Groups"}
//           </h2>
//         </div>
//       </div>

//       {/* SCROLLABLE CONTAINER */}
//       <div
//         id="scroll-container"
//         className="flex-1 w-full max-w-6xl overflow-y-auto custom-scrollbar p-2 sm:p-3 md:p-4 rounded-t-xl bg-neutral-800/50 shadow-inner"
//       >
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-6 pb-24">
//           {/* Users Cards */}
//           {displayedUsers.map((u, index) => (
//             <div
//               key={u._id}
//               // ADDED: flex flex-col h-full to outer container
//               className="bg-neutral-800 rounded-xl shadow-xl border border-neutral-700 p-3 sm:p-4 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-blue-500/40 hover:scale-[1.01] animate-slide-up flex flex-col h-full"
//               style={{ animationDelay: `${index * 0.05}s` }}
//             >
//               <div className="flex items-center mb-2 sm:mb-3 flex-none">
//                 <FaUserFriends className="text-blue-400 text-lg sm:text-xl mr-2" />
//                 <h3 className="text-base sm:text-lg font-bold text-white/90">
//                   User Profile
//                 </h3>
//               </div>

//               {/* MODIFIED: Centered Flex Column for Mobile, Block/Left for Desktop */}
//               <div className="flex-1 flex flex-col items-center justify-center sm:block sm:text-left w-full overflow-hidden">
//                 <User Id={u._id} />
//               </div>
//             </div>
//           ))}

//           {/* Groups Cards */}
//           {displayedGroups.map((g, index) => (
//             <div
//               key={g._id}
//               // ADDED: flex flex-col h-full to outer container
//               className="bg-neutral-800 rounded-xl shadow-xl border border-neutral-700 p-3 sm:p-4 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-purple-500/40 hover:scale-[1.01] animate-slide-up flex flex-col h-full"
//               style={{
//                 animationDelay: `${(displayedUsers.length + index) * 0.05}s`,
//               }}
//             >
//               <div className="flex items-center mb-2 sm:mb-3 flex-none">
//                 <FaUsers className="text-purple-400 text-lg sm:text-xl mr-2" />
//                 <h3 className="text-base sm:text-lg font-bold text-white/90">
//                   Group Community
//                 </h3>
//               </div>

//               {/* MODIFIED: Centered Flex Column for Mobile, Block/Left for Desktop */}
//               <div className="flex-1 flex flex-col items-center justify-center sm:block sm:text-left w-full overflow-hidden">
//                 <Group Id={g._id} />
//               </div>
//             </div>
//           ))}

//           {/* Empty State */}
//           {totalResults === 0 && (
//             <div className="col-span-full text-center py-8 sm:py-12 md:py-16 animate-fade-in w-full px-4">
//               <FaSearch className="text-5xl sm:text-6xl md:text-7xl text-gray-600 mx-auto mb-4 sm:mb-6" />
//               <p className="text-gray-300 text-lg sm:text-xl md:text-2xl font-extrabold">
//                 Nothing Found in this Category
//               </p>
//               <p className="text-gray-400 mt-2 sm:mt-3 text-sm sm:text-base md:text-lg max-w-md mx-auto">
//                 Check your spelling, or try the{" "}
//                 <span className="font-bold text-white">"All"</span> tab to
//                 broaden your search!
//               </p>
//               <button
//                 onClick={() => setActiveTab("all")}
//                 className="mt-4 sm:mt-6 flex items-center mx-auto px-4 py-2 sm:px-6 sm:py-3 bg-blue-600 text-white rounded-full font-bold shadow-lg hover:bg-blue-700 transition duration-300 text-sm sm:text-base"
//               >
//                 <FaChevronDown className="mr-2" /> Show All Results
//               </button>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }

// export default Explore;

import React, { useState, useEffect } from "react";
import {
  FaSearch,
  FaUsers,
  FaUserFriends,
  FaRocket,
  FaChevronDown,
} from "react-icons/fa";
import User from "../components/user";
import Group from "../components/group";
import { useGetCurrentUserDetailsQuery } from "../redux/apiSlice";

const CustomStyles = () => (
  <style>{`
    .custom-scrollbar::-webkit-scrollbar {
      width: 8px;
    }
    .custom-scrollbar::-webkit-scrollbar-thumb {
      background: linear-gradient(to bottom, #3b82f6, #8b5cf6);
      border-radius: 10px;
    }
    .custom-scrollbar::-webkit-scrollbar-track {
      background: #1f2937;
    }
    .hide-scrollbar {
      -ms-overflow-style: none;
      scrollbar-width: none;
    }
    .hide-scrollbar::-webkit-scrollbar {
      display: none;
    }

    @keyframes fade-in {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes slide-up {
      from { opacity: 0; transform: translateY(30px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes pulse-slow {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.7; }
    }
    .animate-fade-in {
      animation: fade-in 0.8s ease-out;
    }
    .animate-slide-up {
      animation: slide-up 0.6s ease-out forwards;
      opacity: 0;
    }
    .animate-pulse-slow {
      animation: pulse-slow 2s ease-in-out infinite;
    }
  `}</style>
);

function Explore() {
  const [users, setUsers] = useState([]);
  const [groups, setGroups] = useState([]);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [isScrolled, setIsScrolled] = useState(false);

  const { data: currentUserData } = useGetCurrentUserDetailsQuery({
    pollingInterval: 30000,
  });
  const curUser = currentUserData?.user;
  console.log("Current User in Explore:", curUser);

  // Fetch Users + Groups
  useEffect(() => {
    console.log("tyr", import.meta.env.VITE_API_REACT);
    const fetchUsers = async () => {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_REACT}userApi/allUsers`,
          {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );
        const data = await res.json();
        setUsers(data.users || []);
      } catch (error) {
        console.error("Failed to fetch users:", error);
      }
    };

    const fetchGroups = async () => {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_REACT}groupApi/getGroups`,
          {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ userId: curUser?._id }),
          }
        );
        const data = await res.json();
        setGroups(data.grp || []);
      } catch (error) {
        console.error("Failed to fetch groups:", error);
      }
    };

    fetchUsers();
    fetchGroups();
  }, [curUser]);

  // Scroll listener
  useEffect(() => {
    const scrollContainer = document.getElementById("scroll-container");

    if (!scrollContainer) return;

    const handleScroll = () => {
      setIsScrolled(scrollContainer.scrollTop > 50);
    };

    scrollContainer.addEventListener("scroll", handleScroll);

    return () => scrollContainer.removeEventListener("scroll", handleScroll);
  }, []);

  // Search Filters
  const filteredUsers = users.filter((u) =>
    u.username.toLowerCase().includes(search.toLowerCase())
  );

  const filteredGroups = groups.filter((g) =>
    g.groupname.toLowerCase().includes(search.toLowerCase())
  );

  const displayedUsers =
    activeTab === "all" || activeTab === "users" ? filteredUsers : [];
  const displayedGroups =
    activeTab === "all" || activeTab === "groups" ? filteredGroups : [];

  const totalResults = displayedUsers.length + displayedGroups.length;

  const tabs = [
    { key: "all", label: "All", icon: FaRocket, count: totalResults },
    {
      key: "users",
      label: "Users",
      icon: FaUserFriends,
      count: filteredUsers.length,
    },
    {
      key: "groups",
      label: "Groups",
      icon: FaUsers,
      count: filteredGroups.length,
    },
  ];

  const headerClass = isScrolled
    ? "scale-90 opacity-0 h-0 pointer-events-none"
    : "scale-100 opacity-100 h-auto mb-4";

  const searchClass = isScrolled ? "p-3 pl-10 text-sm" : "p-4 pl-12 text-base";
  const searchIconClass = isScrolled ? "text-lg left-3" : "text-xl left-4";

  return (
    <div className="h-[100dvh] w-full bg-neutral-900 flex flex-col items-center overflow-hidden">
      <CustomStyles />

      {/* HEADER */}
      <div className="w-full flex flex-col items-center px-4 pt-4 sm:px-6 sm:pt-6 md:px-8 md:pt-8 z-10 bg-neutral-900 shadow-sm">
        <div
          className={`text-center transition-all duration-300 ${headerClass}`}
        >
          <FaRocket className="text-5xl text-blue-500 mx-auto mb-4 animate-pulse-slow" />

          <h1 className="text-3xl font-extrabold text-white bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            Global Discovery Hub
          </h1>

          <p className="text-gray-400 mt-2">
            Connect with Users & Groups Worldwide
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full max-w-lg mb-4 transition-all duration-300">
          <FaSearch
            className={`absolute top-1/2 transform -translate-y-1/2 text-gray-400 ${searchIconClass}`}
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${activeTab}`}
            className={`w-full rounded-xl bg-neutral-800 text-white border border-neutral-700 shadow-xl focus:border-blue-500 focus:ring-blue-500/50 outline-none transition-all ${searchClass}`}
          />
        </div>

        {/* Tabs */}
        <div className="w-full max-w-lg mb-2">
          <div className="flex space-x-2 bg-neutral-800 p-2 rounded-xl">
            {tabs.map(({ key, label, icon: Icon, count }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`flex items-center px-4 py-2 rounded-lg font-semibold transition-all ${
                  activeTab === key
                    ? "bg-blue-600 text-white shadow-lg"
                    : "text-gray-300 hover:bg-neutral-700"
                }`}
              >
                <Icon className="mr-2" />
                {label}
                <span className="ml-2 text-xs bg-neutral-700 px-2 py-1 rounded-full">
                  {count}
                </span>
              </button>
            ))}
          </div>
        </div>

        <h2 className="text-white mt-2">
          Showing <span className="text-blue-400">{totalResults}</span> results
        </h2>
      </div>

      {/* RESULTS */}
      <div
        id="scroll-container"
        className="flex-1 w-full max-w-6xl overflow-y-auto custom-scrollbar p-4 rounded-t-xl bg-neutral-800/50"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pb-20">
          {/* USERS */}
          {displayedUsers.map((u, i) => (
            <div
              key={u._id}
              className="bg-neutral-800 border border-neutral-700 p-4 rounded-xl shadow-xl animate-slide-up"
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              <h3 className="text-white mb-2 flex items-center">
                <FaUserFriends className="text-blue-400 mr-2" /> User
              </h3>
              <User Id={u._id} />
            </div>
          ))}

          {/* GROUPS */}
          {displayedGroups.map((g, i) => (
            <div
              key={g._id}
              className="bg-neutral-800 border border-neutral-700 p-4 rounded-xl shadow-xl animate-slide-up"
              style={{
                animationDelay: `${(displayedUsers.length + i) * 0.05}s`,
              }}
            >
              <h3 className="text-white mb-2 flex items-center">
                <FaUsers className="text-purple-400 mr-2" /> Group
              </h3>
              <Group Id={g._id} />
            </div>
          ))}

          {/* EMPTY STATE */}
          {totalResults === 0 && (
            <div className="col-span-full text-center py-20">
              <FaSearch className="text-6xl text-gray-600 mx-auto" />
              <h2 className="text-white text-2xl mt-4">Nothing Found</h2>
              <button
                onClick={() => setActiveTab("all")}
                className="mt-4 px-6 py-3 bg-blue-600 text-white rounded-xl"
              >
                Show All
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Explore;
