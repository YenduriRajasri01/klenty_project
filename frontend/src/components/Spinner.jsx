import React from 'react';

const Spinner = ({ size = 'medium' }) => {
  const sizeClasses = {
    small: 'w-6 h-6 border-2',
    medium: 'w-12 h-12 border-4',
    large: 'w-16 h-16 border-4'
  };

  return (
    <div className="flex justify-center items-center py-12">
      <div className={`animate-spin rounded-full border-t-indigo-600 border-r-indigo-400 border-b-transparent border-l-transparent dark:border-t-indigo-400 dark:border-r-indigo-300 ${sizeClasses[size]}`}></div>
    </div>
  );
};

export default Spinner;
