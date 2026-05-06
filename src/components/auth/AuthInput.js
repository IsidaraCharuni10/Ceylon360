"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export default function AuthInput({
  label,
  type = "text",
  placeholder,
  icon,
  value,
  onChange,
}) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-[#3b2f2a]">
        {label}
      </label>

      <div className="relative">
        {icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9c8f84]">
            {icon}
          </div>
        )}

        <input
          type={isPassword ? (show ? "text" : "password") : type}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          className={cn(
            "w-full h-14 rounded-xl border border-[#e5ddd5] bg-white px-4 text-sm outline-none transition",
            icon && "pl-12",
            isPassword && "pr-12",
            "focus:border-[#8b2942]"
          )}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShow(!show)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9c8f84]"
          >
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
    </div>
  );
}