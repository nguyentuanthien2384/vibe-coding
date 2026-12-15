import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  isLoading?: boolean;
}

const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  isLoading, 
  className, 
  ...props 
}) => {
  const baseStyles = "w-full py-2.5 px-5 font-bold text-sm rounded-xl transform active:scale-95 transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-[#ff8c42] hover:bg-[#c04400] text-white shadow-lg shadow-orange-200/50",
    secondary: "bg-secondary text-on-secondary hover:bg-secondary-container",
    outline: "bg-surface-container-lowest border border-outline-variant/30 text-on-surface-variant hover:bg-surface-container-low",
    ghost: "bg-transparent hover:bg-surface-container-low text-on-surface-variant",
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${className || ''}`}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading ? (
        <span className="material-symbols-outlined animate-spin">progress_activity</span>
      ) : children}
    </button>
  );
};

export default Button;
