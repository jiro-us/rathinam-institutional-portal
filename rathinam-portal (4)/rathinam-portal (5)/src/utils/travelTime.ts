// Airport travel times in hours (approximate)
const AIRPORT_TRAVEL_TIMES: Record<string, Record<string, number>> = {
  'DEL': { 'BOM': 2.5, 'MAA': 2.5, 'BLR': 2.5, 'HYD': 2, 'CCU': 2.5, 'AMD': 1.5, 'COK': 3, 'GOI': 2, 'PNQ': 2, 'JAI': 1.5 },
  'BOM': { 'DEL': 2.5, 'MAA': 2, 'BLR': 1.5, 'HYD': 1.5, 'CCU': 2.5, 'AMD': 1, 'COK': 2, 'GOI': 1, 'PNQ': 0.5, 'JAI': 2 },
  'MAA': { 'DEL': 2.5, 'BOM': 2, 'BLR': 1, 'HYD': 1.5, 'CCU': 2, 'COK': 1.5, 'TRV': 1.5, 'CJB': 1, 'MDU': 1 },
  'BLR': { 'DEL': 2.5, 'BOM': 1.5, 'MAA': 1, 'HYD': 1, 'CCU': 2, 'COK': 1, 'GOI': 1, 'PNQ': 1, 'CJB': 0.5 },
  'HYD': { 'DEL': 2, 'BOM': 1.5, 'MAA': 1.5, 'BLR': 1, 'CCU': 2, 'VTZ': 1, 'NAG': 1, 'PNQ': 1.5 },
  'CCU': { 'DEL': 2.5, 'BOM': 2.5, 'MAA': 2, 'BLR': 2, 'HYD': 2, 'GAU': 2, 'IXB': 1, 'PAT': 1.5 },
  'AMD': { 'DEL': 1.5, 'BOM': 1, 'PNQ': 1, 'JAI': 1, 'UDR': 0.5, 'BHJ': 1 },
  'COK': { 'DEL': 3, 'BOM': 2, 'MAA': 1.5, 'BLR': 1, 'TRV': 0.5, 'CJB': 0.5, 'CCJ': 1 },
  'GOI': { 'DEL': 2.5, 'BOM': 1, 'BLR': 1, 'PNQ': 1, 'HYD': 1.5 },
  'PNQ': { 'DEL': 2, 'BOM': 0.5, 'BLR': 1, 'HYD': 1.5, 'AMD': 1, 'GOI': 1, 'NAG': 1 },
  'JAI': { 'DEL': 1.5, 'BOM': 2, 'AMD': 1, 'UDR': 1, 'JDH': 1 }
};

export const getTravelTime = (departureAirport: string, arrivalAirport: string): string => {
  if (!departureAirport || !arrivalAirport) {
    return 'Select airports';
  }
  
  if (departureAirport === arrivalAirport) {
    return 'Same airport';
  }
  
  // Extract airport codes (first 3 letters if longer)
  const depCode = departureAirport.substring(0, 3).toUpperCase();
  const arrCode = arrivalAirport.substring(0, 3).toUpperCase();
  
  // Check if we have travel time data
  const travelHours = AIRPORT_TRAVEL_TIMES[depCode]?.[arrCode] || AIRPORT_TRAVEL_TIMES[arrCode]?.[depCode];
  
  if (travelHours) {
    const hours = Math.floor(travelHours);
    const minutes = Math.round((travelHours - hours) * 60);
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }
  
  // Default travel time for unknown routes
  return '2h 30m (estimated)';
};

export const calculateArrivalTime = (departureTime: string, departureAirport: string, arrivalAirport: string): string => {
  if (!departureTime || !departureAirport || !arrivalAirport) {
    return '';
  }
  
  const depCode = departureAirport.substring(0, 3).toUpperCase();
  const arrCode = arrivalAirport.substring(0, 3).toUpperCase();
  
  const travelHours = AIRPORT_TRAVEL_TIMES[depCode]?.[arrCode] || AIRPORT_TRAVEL_TIMES[arrCode]?.[depCode] || 2.5;
  const travelMinutes = Math.round(travelHours * 60);
  
  const depTime = new Date(`1970-01-01T${departureTime}`);
  const arrTime = new Date(depTime.getTime() + travelMinutes * 60 * 1000);
  
  return arrTime.toTimeString().slice(0, 5);
};