'use client';

import React, { useState } from 'react';

interface InputGroupProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  leftIcon?: string;
  rightAction?: React.ReactNode;
}

const InputGroup: React.FC<InputGroupProps> = ({ 
  label, 
  error, 
  className, 
  leftIcon, 
  rightAction,
  type,
  ...props 
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center px-1">
        <label className="text-xs font-bold tracking-wide text-on-surface-variant" htmlFor={props.id}>
          {label}
        </label>
        {rightAction}
      </div>
      <div className="relative group">
        {leftIcon && (
          <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[18px] text-outline group-focus-within:text-secondary transition-colors">
            {leftIcon}
          </span>
        )}
        <input
          className={`w-full ${leftIcon ? 'pl-10' : 'px-3.5'} ${isPassword ? 'pr-10' : 'pr-3.5'} py-2.5 text-sm bg-surface-container-high rounded-xl border-none ring-0 focus:ring-2 focus:ring-secondary/20 focus:bg-surface-container-lowest transition-all duration-300 outline-none placeholder:text-outline ${
            error ? 'ring-2 ring-error' : ''
          } ${className || ''}`}
          type={inputType}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface-variant transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">
              {showPassword ? 'visibility_off' : 'visibility'}
            </span>
          </button>
        )}
      </div>
      {error && <p className="text-xs text-error mt-1 ml-1 font-medium">{error}</p>}
    </div>
  );
};

export default InputGroup;

