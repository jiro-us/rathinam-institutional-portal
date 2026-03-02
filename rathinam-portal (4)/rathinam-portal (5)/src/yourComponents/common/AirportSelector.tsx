import React, { useState, useRef, useEffect } from 'react';
import { AIRPORTS, searchAirports, getAirportDisplay, Airport, DOMESTIC_AIRPORTS, INTERNATIONAL_AIRPORTS_LIST } from '../../data/airports';

interface AirportSelectorProps {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  required?: boolean;
  type?: 'domestic' | 'international' | 'all';
}

const AirportSelector: React.FC<AirportSelectorProps> = (props) => {
  const {
    label,
    name,
    value,
    onChange,
    error,
    required = false,
    type = 'all'
  } = props;
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredAirports, setFilteredAirports] = useState<Airport[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let airports = AIRPORTS;
    if (props.type === 'domestic') {
      airports = DOMESTIC_AIRPORTS;
    } else if (props.type === 'international') {
      airports = INTERNATIONAL_AIRPORTS_LIST;
    }
    
    if (searchTerm) {
      const filtered = airports.filter(airport => 
        airport.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
        airport.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        airport.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        airport.country.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredAirports(filtered.slice(0, 10));
    } else {
      setFilteredAirports(airports.slice(0, 10));
    }
  }, [searchTerm, props.type]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    setSearchTerm(inputValue);
    setIsOpen(true);
    
    onChange({
      target: {
        name,
        value: inputValue
      }
    } as React.ChangeEvent<HTMLInputElement>);
  };

  const handleAirportSelect = (airport: Airport) => {
    const displayValue = getAirportDisplay(airport);
    setSearchTerm(displayValue);
    setIsOpen(false);
    
    onChange({
      target: {
        name,
        value: airport.code
      }
    } as React.ChangeEvent<HTMLInputElement>);
  };

  const displayValue = searchTerm || (value ? 
    AIRPORTS.find(a => a.code === value) ? 
      getAirportDisplay(AIRPORTS.find(a => a.code === value)!) : 
      value 
    : '');

  return (
    <div className="space-y-2" ref={dropdownRef}>
      <label htmlFor={name} className="block text-sm font-semibold text-gray-700">
        {label}{required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          name={name}
          id={name}
          value={displayValue}
          onChange={handleInputChange}
          onFocus={() => setIsOpen(true)}
          className={`w-full px-4 py-3 bg-white/50 backdrop-blur-sm border border-white/60 rounded-xl text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all ${error ? 'border-red-400 focus:ring-red-500/50' : ''}`}
          placeholder="Search airports..."
          autoComplete="off"
        />
        
        {isOpen && (
          <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
            {filteredAirports.length > 0 ? (
              filteredAirports.map((airport) => (
                <div
                  key={airport.code}
                  className="px-4 py-3 hover:bg-purple-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                  onClick={() => handleAirportSelect(airport)}
                >
                  <div className="font-medium text-gray-900">
                    {getAirportDisplay(airport)}
                  </div>
                  <div className="text-sm text-gray-500 truncate">
                    {airport.name}, {airport.country}
                  </div>
                </div>
              ))
            ) : (
              <div className="px-4 py-3 text-gray-500 text-center">
                No airports found
              </div>
            )}
          </div>
        )}
      </div>
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  );
};

export default AirportSelector;