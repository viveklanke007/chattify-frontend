import React from "react";

function StorageSettings() {
  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Storage Settings</h2>
      <div className="space-y-4">
        <div>
          <span>Used Storage: 1.5 GB / 5 GB</span>
          <div className="w-full bg-zinc-600 h-3 rounded mt-1">
            <div className="bg-green-500 h-3 rounded w-1/5"></div>
          </div>
        </div>
        <button className="bg-red-600 px-4 py-2 rounded hover:bg-red-500">
          Clear Cache
        </button>
      </div>
    </div>
  );
}

export default StorageSettings;
