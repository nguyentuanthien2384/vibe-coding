import React from 'react';

export interface SidebarToggleButtonProps {
  isOpen: boolean;
  onToggle: () => void;
}

export const SidebarToggleButton = ({ isOpen, onToggle }: SidebarToggleButtonProps) => {
  return (
    <button
      onClick={onToggle}
      className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-surface-container-highest text-on-surface hover:bg-surface-container-highest/80 rounded-lg transition-colors font-semibold"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.5}
        stroke="currentColor"
        className="w-4 h-4"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75"
        />
      </svg>
      {isOpen ? 'Ẩn bộ lọc' : 'Hiện bộ lọc'}
    </button>
  );
};
