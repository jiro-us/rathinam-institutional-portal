import React, { useState } from 'react';

type InputFieldProps = {
  label: string;
  name?: string;
  id?: string;
  value: string | number;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
  type?: string;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
  as?: 'input' | 'select' | 'textarea';
  children?: React.ReactNode;
  helpText?: string;
  className?: string;
};

export const InputField: React.FC<InputFieldProps> = ({
  label,
  name,
  id,
  value,
  onChange,
  type = 'text',
  required = false,
  placeholder = '',
  disabled = false,
  as = 'input',
  children,
  helpText,
  className = ''
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  const commonProps = {
    id: id || name,
    name: name,
    value: value,
    onChange: onChange,
    required: required,
    placeholder: placeholder,
    disabled: disabled,
    className: `w-full px-3 py-2 ${isPassword ? 'pr-10' : ''} border rounded-lg bg-gray-50 dark:bg-gray-700 dark:border-gray-600 focus:ring-indigo-500 focus:border-indigo-500 transition disabled:opacity-70 disabled:cursor-not-allowed ${className}`
  };

  return (
    <div>
      <label htmlFor={commonProps.id} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
        {label}{required && ' *'}
      </label>
      <div className="relative">
        {as === 'input' && <input {...commonProps} type={inputType} />}
        {as === 'select' && <select {...commonProps}>{children}</select>}
        {as === 'textarea' && <textarea {...commonProps} rows={3} />}
        {isPassword && as === 'input' && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            {showPassword ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            )}
          </button>
        )}
      </div>
      {helpText && <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">{helpText}</p>}
    </div>
  );
};
