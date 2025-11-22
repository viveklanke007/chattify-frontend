import React, { useState } from "react";
// ✨ We need an icon for the "Back" button on mobile
import { ArrowLeft, X } from "lucide-react"; // ✨ Added X icon
import General from "../components/section/GenralSettings";
import Chat from "../components/section/ChatSettings";
import Personal from "../components/section/personalSettings";

import Account from "../components/section/AccountSettings";

// --- Mock Components (for demonstration) ---
const GeneralSettings = () => <General />;
const AccountSettings = () => <Account />;
const ChatSettings = () => <Chat />;

const PersonalizationSettings = () => <Personal />;
// --- End Mock Components ---

const sections = [
  { id: "general", label: "General", component: <GeneralSettings /> },
  { id: "account", label: "Account", component: <AccountSettings /> },
  { id: "chats", label: "Chats", component: <ChatSettings /> },

  {
    id: "personalization",
    label: "Personalization",
    component: <PersonalizationSettings />,
  },
];

function Settings({ onClose }) {
  const [activeSection, setActiveSection] = useState(null);

  // Helper variable to find the active component and its details
  const hasSelection = activeSection !== null;
  const activeSectionData = sections.find((s) => s.id === activeSection);

  return (
    <div className="h-full w-full flex font-sans text-white overflow-hidden bg-neutral-900">
      {/* --- Pane 1: Settings List --- */}
      <div
        className={`
          ${hasSelection ? "hidden" : "w-full"}
          md:flex md:flex-col md:w-1/3 lg:w-1/4
          h-full bg-zinc-800 border-r border-zinc-700 overflow-y-auto
        `}
      >
        {/* ✨ 2. Add a close button to the main settings list header (for mobile) */}
        <div className="flex justify-between items-center p-4 mx-2 mt-2">
          <h2 className="text-xl font-bold">Settings</h2>
          <button
            onClick={onClose} // ✨ This button now works!
            className="text-gray-400 p-1 rounded-full hover:bg-zinc-700 md:hidden"
            aria-label="Close settings"
          >
            <X size={24} />
          </button>
        </div>

        {sections.map((section) => (
          <button
            key={section.id}
            onClick={() => setActiveSection(section.id)}
            className={`text-left px-4 py-3 mx-2 my-1 rounded-md transition-colors duration-200 ${
              activeSection === section.id
                ? "bg-zinc-700 text-white font-semibold"
                : "hover:bg-zinc-700 text-zinc-300"
            }`}
          >
            {section.label}
          </button>
        ))}
      </div>

      {/* --- Pane 2: Settings Content --- */}
      <div
        className={`
          ${hasSelection ? "w-full" : "hidden"}
          md:flex md:flex-col flex-1 h-full bg-zinc-700 overflow-hidden
        `}
      >
        {hasSelection ? (
          // ✨ FIX: Replaced fragment <> with a div that has flex properties
          <div className="flex flex-col flex-1 w-full h-full">
            {/* ✨ 3. The mobile header for the content pane */}
            <div className="flex items-center justify-between h-16 flex-shrink-0 px-4 border-b border-zinc-600">
              <div className="flex items-center">
                <button
                  onClick={() => setActiveSection(null)} // ✨ This button goes back to the list
                  className="text-gray-300 p-1 rounded-full hover:bg-zinc-600 md:hidden mr-2"
                  aria-label="Back to settings list"
                >
                  <ArrowLeft size={24} />
                </button>
                <h2 className="text-xl font-bold">
                  {activeSectionData?.label}
                </h2>
              </div>

              {/* ✨ 4. Add a close button here too (for mobile) */}
              <button
                onClick={onClose} // ✨ This button also works now!
                className="text-gray-400 p-1 rounded-full hover:bg-zinc-700 md:hidden"
                aria-label="Close settings"
              >
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 md:p-6">
              {/* ✨ This will now render your mock component content! */}
              {activeSectionData?.component}
            </div>
          </div> // ✨ FIX: Closed the new div
        ) : (
          // This "else" block was already correct
          <div className="hidden md:flex flex-1 items-center justify-center">
            <p className="text-zinc-400 text-lg">
              Select a section to view details.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Settings;
