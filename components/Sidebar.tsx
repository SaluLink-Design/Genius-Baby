'use client';

import { useState } from 'react';

interface SidebarProps {
  onViewCases: () => void;
  onNewCase: () => void;
}

export default function Sidebar({ onViewCases, onNewCase }: SidebarProps) {
  return (
    <div className="w-[282px] h-screen bg-gradient-to-b from-[#F2F2F2] flex flex-col border-r border-[#1C1C1C]/10">
      {/* Top Section */}
      <div className="p-5">
        <button
          onClick={onNewCase}
          className="w-full bg-[#1C1C1C] text-white rounded-xl py-2 px-4 text-center text-lg hover:bg-[#1C1C1C]/90 transition-colors mb-4"
        >
          New Case
        </button>
        <button
          onClick={onViewCases}
          className="w-full bg-[#1C1C1C] text-white rounded-xl py-2 px-4 text-center text-lg hover:bg-[#1C1C1C]/90 transition-colors"
        >
          View Cases
        </button>
      </div>

      {/* Bottom Menu */}
      <div className="mt-auto border-t border-[#1C1C1C]/10">
        <div className="p-3">
          <div className="px-3 py-3 rounded-lg hover:bg-gray-100 cursor-pointer mb-1">
            <div className="flex items-center gap-3">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M3 3L21 21M3 21L21 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              <span className="text-sm">Clear conversations</span>
            </div>
          </div>
          <div className="px-3 py-3 rounded-lg hover:bg-gray-100 cursor-pointer mb-1">
            <div className="flex items-center gap-3">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="2"/>
                <path d="M12 1V3M12 21V23M4.22 4.22L5.64 5.64M18.36 18.36L19.78 19.78M1 12H3M21 12H23M4.22 19.78L5.64 18.36M18.36 5.64L19.78 4.22" stroke="currentColor" strokeWidth="2"/>
              </svg>
              <span className="text-sm">Light mode</span>
            </div>
          </div>
          <div className="px-3 py-3 rounded-lg hover:bg-gray-100 cursor-pointer mb-1">
            <div className="flex items-center gap-3">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21M16 7C16 9.20914 14.2091 11 12 11C9.79086 11 8 9.20914 8 7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span className="text-sm">My account</span>
            </div>
          </div>
          <div className="px-3 py-3 rounded-lg hover:bg-gray-100 cursor-pointer mb-1">
            <div className="flex items-center gap-3">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span className="text-sm">Updates & FAQ</span>
            </div>
          </div>
          <div className="px-3 py-3 rounded-lg hover:bg-gray-100 cursor-pointer">
            <div className="flex items-center gap-3">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M9 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H9M16 17L21 12M21 12L16 7M21 12H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span className="text-sm">Log out</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

