"use client";

import { Button } from "@/components/ui/button";

type MenuToggleButtonProps = {
  open: boolean;
  onToggle: () => void;
};

function MenuToggleButton({ open, onToggle }: MenuToggleButtonProps) {
  return (
    <Button
      className="group rounded-2xl border-white/70 bg-white/88 text-slate-700 backdrop-blur-md hover:bg-white"
      variant="outline"
      size="icon"
      onClick={onToggle}
      aria-expanded={open}
      aria-label={open ? "Close side panel" : "Open side panel"}
    >
      <svg
        className="pointer-events-none"
        width={16}
        height={16}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M4 12L20 12"
          className="origin-center -translate-y-[7px] transition-all duration-300 [transition-timing-function:cubic-bezier(.5,.85,.25,1.1)] group-aria-expanded:translate-x-0 group-aria-expanded:translate-y-0 group-aria-expanded:rotate-[315deg]"
        />
        <path
          d="M4 12H20"
          className="origin-center transition-all duration-300 [transition-timing-function:cubic-bezier(.5,.85,.25,1.8)] group-aria-expanded:rotate-45"
        />
        <path
          d="M4 12H20"
          className="origin-center translate-y-[7px] transition-all duration-300 [transition-timing-function:cubic-bezier(.5,.85,.25,1.1)] group-aria-expanded:translate-y-0 group-aria-expanded:rotate-[135deg]"
        />
      </svg>
    </Button>
  );
}

export { MenuToggleButton };
