import React, { forwardRef } from 'react';

const Input = forwardRef(({ className = '', ...props }, ref) => {
 return (
 <input
 ref={ref}
 className={`
 w-full
 bg-bg-raised
 border border-bg-border
 rounded-lg
 px-4
 py-3
 text-sm
 text-white
 placeholder:text-text-3
 focus:outline-none
 focus:ring-2
 focus:ring-brand/50
 focus:border-brand
 transition-all
 ${className}
 `}
 {...props}
 />
 );
});

Input.displayName = 'Input';

export default Input;
