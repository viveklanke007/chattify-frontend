import React from "react";

function ChatSettings() {
  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Chat Settings</h2>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span>Auto-save Messages</span>
          <input type="checkbox" className="toggle toggle-success" />
        </div>
        <div className="flex items-center justify-between">
          <span>Message Font Size</span>
          <input
            type="range"
            min="12"
            max="24"
            className="w-1/2"
            defaultValue="16"
          />
        </div>
      </div>
    </div>
  );
}

export default ChatSettings;
