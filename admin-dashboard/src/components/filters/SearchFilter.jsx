import { useState } from 'react';
import { HiMagnifyingGlass, HiXMark } from 'react-icons/hi2';

export default function SearchFilter({ onSearch, placeholder = 'بحث...', initialValue = '' }) {
  const [value, setValue] = useState(initialValue);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(value.trim());
  };

  const handleClear = () => {
    setValue('');
    onSearch('');
  };

  return (
    <form onSubmit={handleSubmit} className="relative">
      <div className="relative">
        <HiMagnifyingGlass className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          className="input-field pr-10 pl-8"
        />
        {value && (
          <button type="button" onClick={handleClear} className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
            <HiXMark className="h-4 w-4" />
          </button>
        )}
      </div>
    </form>
  );
}

