import { useEffect, useId, useRef, useState } from 'react';
import { useApiClient } from '@/api/useApiClient';
import useSavedAddressSearch from '@/hooks/useSavedAddressSearch';
import { mergeAddressResults } from './addressResultMerge';

export default function AddressSearchInput({
  value = '',
  onChange,
  onSelect,
  placeholder = 'Location',
  className = 'location-input',
  showEmptyState = true,
  googlePredictions = [],
}) {
  // The hook owns API timing and results; this component owns dropdown
  // visibility and selection behavior.
  const api = useApiClient();
  // Normalize the controlled value so incomplete location data cannot break
  // the input or the two-character search threshold.
  const normalizedValue = typeof value === 'string' ? value : '';
  const { addresses, loading, error } = useSavedAddressSearch(
    api,
    normalizedValue
  );
  // Google predictions are intentionally empty until billing is available;
  // the merge rule is ready so they can be appended without changing UI code.
  const results = mergeAddressResults({
    savedAddresses: addresses,
    googlePredictions,
  });
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef(null);
  const resultsId = useId();

  const hasSearchQuery = normalizedValue.trim().length >= 2;
  const showDropdown =
    open &&
    hasSearchQuery &&
    (loading ||
      results.length > 0 ||
      (showEmptyState && (error || (!loading && !error))));

  useEffect(() => {
    // A new query invalidates the keyboard highlight from the previous list.
    setActiveIndex(-1);
  }, [value]);

  useEffect(() => {
    // Close the private results list when the user clicks elsewhere. Future
    // Google predictions will use this same custom list.
    const handleClickOutside = (event) => {
      if (!containerRef.current?.contains(event.target)) setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (address) => {
    // Return both the visible formatted value and the full saved record so
    // the parent can submit savedAddressId and coordinates.
    if (address.source !== 'saved') return;
    onChange(address.formatted);
    onSelect(address.address);
    setOpen(false);
    setActiveIndex(-1);
  };

  const handleKeyDown = (event) => {
    // Escape closes our list without changing the current address text.
    if (event.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (!open || results.length === 0) return;

    // Keep keyboard navigation bounded to the currently returned saved rows.
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((previous) => (previous + 1) % results.length);
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((previous) =>
        previous <= 0 ? results.length - 1 : previous - 1
      );
    }

    if (event.key === 'Enter' && activeIndex >= 0) {
      event.preventDefault();
      handleSelect(results[activeIndex]);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <input
        type="text"
        placeholder={placeholder}
        className={className}
        value={normalizedValue}
        onChange={(event) => {
          onChange(event.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
        autoComplete="off"
        aria-label={placeholder}
        aria-expanded={showDropdown}
        aria-controls={resultsId}
        aria-activedescendant={
          activeIndex >= 0
            ? `${resultsId}-${results[activeIndex].id}`
            : undefined
        }
      />

      {showDropdown && (
        /* This list intentionally renders formatted addresses only. */
        <ul
          id={resultsId}
          className="absolute left-0 right-0 top-full z-50 mt-1 rounded-md border border-gray-200 bg-white shadow-md"
          role="listbox"
        >
          {loading && (
            <li className="px-4 py-2 text-sm text-gray-500">
              Searching saved addresses…
            </li>
          )}

          {showEmptyState && !loading && error && (
            <li className="px-4 py-2 text-sm text-red-600">
              Unable to load saved addresses.
            </li>
          )}

          {showEmptyState && !loading && !error && results.length === 0 && (
            <li className="px-4 py-2 text-sm text-gray-500">
              No saved addresses found.
            </li>
          )}

          {results.map((result, index) => (
            <li
              key={result.id}
              id={`${resultsId}-${result.id}`}
              role="option"
              aria-selected={index === activeIndex}
              onMouseDown={(event) => {
                event.preventDefault();
                handleSelect(result);
              }}
              className={`cursor-pointer px-4 py-2 text-sm ${
                index === activeIndex ? 'bg-gray-100' : 'hover:bg-gray-50'
              }`}
            >
              {result.formatted}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
