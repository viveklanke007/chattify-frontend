import React from "react";

function GeneralSettings() {
  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">General Settings</h2>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span>Enable Notifications</span>
          <input type="checkbox" className="toggle toggle-success" />
        </div>
        <div className="flex items-center justify-between">
          <span>Language</span>
          <select className="bg-zinc-800 text-white px-2 py-1 rounded">
            <option>English</option>
          </select>
        </div>
      </div>
    </div>
  );
}

export default GeneralSettings;
