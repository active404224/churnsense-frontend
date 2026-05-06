"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface TooltipProps {
  text: string;
  children?: React.ReactNode;
}

export function Tooltip({ text }: TooltipProps) {
  const [show, setShow] = useState(false);

  return (
    <span className="relative inline-flex items-center">
      <span
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-gray-200 text-gray-500 text-xs cursor-help hover:bg-gray-300 hover:text-gray-700 transition-colors leading-none"
      >
        ?
      </span>
      {show && (
        <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-3 py-1.5 bg-gray-800 text-white text-xs rounded-lg whitespace-nowrap z-50 shadow-lg">
          {text}
          <span className="absolute top-full left-1/2 -translate-x-1/2 -mt-px border-4 border-transparent border-t-gray-800" />
        </span>
      )}
    </span>
  );
}

interface HelpBadgeProps {
  term: string;
  explanation: string;
  className?: string;
}

export function HelpBadge({ term, explanation, className }: HelpBadgeProps) {
  const [show, setShow] = useState(false);

  return (
    <span className={cn("relative inline-flex items-center gap-1", className)}>
      <span className="text-sm font-medium text-gray-700">{term}</span>
      <span
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-gray-200 text-gray-400 text-[10px] cursor-help hover:bg-gray-300 hover:text-gray-600 transition-colors leading-none"
      >
        ?
      </span>
      {show && (
        <span className="absolute bottom-full left-0 mb-1.5 px-3 py-2 bg-gray-800 text-white text-xs rounded-lg w-48 z-50 shadow-lg leading-relaxed">
          {explanation}
          <span className="absolute top-full left-4 -mt-px border-4 border-transparent border-t-gray-800" />
        </span>
      )}
    </span>
  );
}