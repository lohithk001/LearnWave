'use client'

import React, { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

interface AuthInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string
  icon?: React.ReactNode
  error?: string
  isPassword?: boolean
}

export function AuthInput({
  label,
  icon,
  error,
  isPassword = false,
  id,
  className = '',
  ...props
}: AuthInputProps) {
  const [visible, setVisible] = useState(false)
  const inputType = isPassword ? (visible ? 'text' : 'password') : props.type

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-xs font-semibold text-[#0B1220] tracking-tight"
      >
        {label}
      </label>
      <div className="relative">
        {icon && (
          <span
            aria-hidden="true"
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          >
            {icon}
          </span>
        )}
        <input
          id={id}
          type={inputType}
          className={`w-full h-11 rounded-xl bg-[#F4F4F5] text-sm text-[#0B1220] placeholder:text-slate-400 border transition-all focus:outline-none focus:bg-white focus:border-[#0052CC] focus:ring-2 focus:ring-[#0052CC]/15 ${
            icon ? 'pl-10' : 'pl-3.5'
          } ${isPassword ? 'pr-10' : 'pr-3.5'} ${
            error ? 'border-red-400 bg-red-50/40' : 'border-transparent'
          } ${className}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible(!visible)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0B1220] transition-colors p-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]"
          >
            {visible ? (
              <EyeOff className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Eye className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="text-xs text-red-600 font-medium">
          {error}
        </p>
      )}
    </div>
  )
}
