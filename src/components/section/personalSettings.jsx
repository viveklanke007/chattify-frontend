import React from "react";

function PersonalizationSettings() {
  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Personalization Settings</h2>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span>Dark Mode</span>
          <input type="checkbox" className="toggle toggle-success" />
        </div>
        <div>
          <label className="block mb-1">Theme Color</label>
          <input type="color" className="w-10 h-6 rounded" />
        </div>
      </div>
    </div>
  );
}

export default PersonalizationSettings;
