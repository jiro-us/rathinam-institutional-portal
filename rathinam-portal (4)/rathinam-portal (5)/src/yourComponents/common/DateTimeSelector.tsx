import React, { useState, useEffect } from 'react';

interface DateTimeSelectorProps {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  required?: boolean;
}

const DateTimeSelector: React.FC<DateTimeSelectorProps> = ({
  label,
  name,
  value,
  onChange,
  error,
  required = false
}) => {
  const [date, setDate] = useState('');
  const [hour, setHour] = useState('0');
  const [minute, setMinute] = useState('0');
  const [ampm, setAmpm] = useState('AM');

  useEffect(() => {
    if (value && typeof value === 'string') {
      try {
        // Extract date part - handle both ISO strings and regular dates
        let datePart = '';
        if (value.includes('T')) {
          datePart = value.split('T')[0];
        } else if (value.match(/^\d{4}-\d{2}-\d{2}$/)) {
          datePart = value;
        } else {
          const dateObj = new Date(value);
          datePart = dateObj.toISOString().split('T')[0];
        }
        
        // Validate date format (YYYY-MM-DD)
        if (datePart.match(/^\d{4}-\d{2}-\d{2}$/)) {
          setDate(datePart);
        } else {
          setDate('');
        }
        
        const dateObj = new Date(value);
        if (!isNaN(dateObj.getTime())) {
          let hours = dateObj.getHours();
          const mins = dateObj.getMinutes();
          
          setAmpm(hours >= 12 ? 'PM' : 'AM');
          hours = hours % 12;
          if (hours === 0) hours = 12;
          
          setHour(hours.toString());
          setMinute(mins.toString());
        }
      } catch (error) {
        console.warn('Invalid date format:', value);
        setDate('');
        setHour('12');
        setMinute('0');
        setAmpm('AM');
      }
    } else {
      // Reset to empty values if no value
      setDate('');
      setHour('12');
      setMinute('0');
      setAmpm('AM');
    }
  }, [value]);

  const updateDateTime = (newDate: string, newHour: string, newMinute: string, newAmpm: string) => {
    if (newDate && newHour && newMinute && newAmpm) {
      let hour24 = parseInt(newHour);
      if (newAmpm === 'PM' && hour24 !== 12) hour24 += 12;
      if (newAmpm === 'AM' && hour24 === 12) hour24 = 0;
      
      const datetime = `${newDate}T${hour24.toString().padStart(2, '0')}:${newMinute.padStart(2, '0')}`;
      onChange({ target: { name, value: datetime } } as React.ChangeEvent<HTMLInputElement>);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
        {label}{required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <div className="flex items-center gap-1 flex-wrap">
        <input
          type="date"
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
            updateDateTime(e.target.value, hour, minute, ampm);
          }}
          className="flex-shrink-0 px-3 py-3 bg-white/50 dark:bg-slate-700/50 backdrop-blur-sm border border-white/60 dark:border-slate-600/60 rounded-xl text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all text-sm cursor-pointer"
          style={{
            colorScheme: 'light',
            WebkitAppearance: 'none',
            MozAppearance: 'textfield'
          }}
        />
        <span className="text-gray-500 dark:text-gray-400 text-sm">at</span>
        <select
          value={hour}
          onChange={(e) => {
            setHour(e.target.value);
            updateDateTime(date, e.target.value, minute, ampm);
          }}
          className="w-16 px-2 py-3 bg-white/50 dark:bg-slate-700/50 backdrop-blur-sm border border-white/60 dark:border-slate-600/60 rounded-xl text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all text-sm"
        >
          {Array.from({length: 12}, (_, i) => i + 1).map(h => (
            <option key={h} value={h}>{h}</option>
          ))}
        </select>
        <span className="text-gray-500 dark:text-gray-400 text-sm">:</span>
        <select
          value={minute}
          onChange={(e) => {
            setMinute(e.target.value);
            updateDateTime(date, hour, e.target.value, ampm);
          }}
          className="w-16 px-2 py-3 bg-white/50 dark:bg-slate-700/50 backdrop-blur-sm border border-white/60 dark:border-slate-600/60 rounded-xl text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all text-sm"
        >
          {Array.from({length: 60}, (_, i) => i).map(m => (
            <option key={m} value={m}>{m.toString().padStart(2, '0')}</option>
          ))}
        </select>
        <select
          value={ampm}
          onChange={(e) => {
            setAmpm(e.target.value);
            updateDateTime(date, hour, minute, e.target.value);
          }}
          className="w-16 px-2 py-3 bg-white/50 dark:bg-slate-700/50 backdrop-blur-sm border border-white/60 dark:border-slate-600/60 rounded-xl text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all text-sm"
        >
          <option value="AM">AM</option>
          <option value="PM">PM</option>
        </select>
      </div>
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  );
};

export default DateTimeSelector;