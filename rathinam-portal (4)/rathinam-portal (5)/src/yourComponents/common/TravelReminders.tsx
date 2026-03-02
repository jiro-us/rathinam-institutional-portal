import React, { useMemo } from 'react';
import { Booking } from '../../types';
import { getTravelTime, calculateArrivalTime } from '../../utils/travelTime';

interface TravelRemindersProps {
  bookings: Booking[];
  onClose: () => void;
}

const TravelReminders: React.FC<TravelRemindersProps> = ({ bookings, onClose }) => {
  const { departureReminders, arrivalReminders } = useMemo(() => {
    const now = new Date();
    const departures: any[] = [];
    const arrivals: any[] = [];
    
    bookings.forEach(booking => {
      const departureDate = new Date(booking.departureDatetime);
      const calculatedArrival = calculateArrivalTime(booking.departureDatetime, booking.departureAirport, booking.arrivalAirport);
      const arrivalDate = new Date(calculatedArrival || booking.arrivalDatetime);
      const minutesUntilArrival = Math.ceil((arrivalDate.getTime() - now.getTime()) / (1000 * 60));
      const hoursUntilArrival = Math.ceil(minutesUntilArrival / 60);
      const hoursUntilDeparture = Math.ceil((departureDate.getTime() - now.getTime()) / (1000 * 60 * 60));
      const hasDeparted = now.getTime() > departureDate.getTime();
      const hasArrived = now.getTime() > arrivalDate.getTime();
      
      const bookingData = {
        ...booking,
        departureDate,
        arrivalDate,
        hoursUntilDeparture,
        hoursUntilArrival,
        hasDeparted,
        hasArrived
      };
      
      // Departure reminders (flights not yet departed)
      if (hoursUntilDeparture > 0) {
        let reminderType, urgencyLevel;
        if (hoursUntilDeparture <= 2) {
          reminderType = 'Urgent';
          urgencyLevel = 'critical';
        } else if (hoursUntilDeparture <= 6) {
          reminderType = 'Soon';
          urgencyLevel = 'high';
        } else if (hoursUntilDeparture <= 24) {
          reminderType = 'Today';
          urgencyLevel = 'medium';
        } else {
          reminderType = 'Scheduled';
          urgencyLevel = 'low';
        }
        
        departures.push({
          ...bookingData,
          reminderType,
          urgencyLevel
        });
      }
      
      // Arrival reminders
      if (hasDeparted && !hasArrived) {
        arrivals.push({
          ...bookingData,
          reminderType: 'In Transit',
          urgencyLevel: 'medium'
        });
      } else if (hasArrived) {
        arrivals.push({
          ...bookingData,
          reminderType: 'Arrived',
          urgencyLevel: 'completed'
        });
      }
    });
    
    return {
      departureReminders: departures.sort((a, b) => a.hoursUntilDeparture - b.hoursUntilDeparture),
      arrivalReminders: arrivals.sort((a, b) => a.hoursUntilArrival - b.hoursUntilArrival)
    };
  }, [bookings]);

  const getUrgencyColor = (level: string) => {
    switch (level) {
      case 'critical': return 'from-red-500/20 to-pink-500/20 border-red-500/30';
      case 'high': return 'from-orange-500/20 to-yellow-500/20 border-orange-500/30';
      case 'medium': return 'from-blue-500/20 to-cyan-500/20 border-blue-500/30';
      case 'completed': return 'from-gray-500/20 to-slate-500/20 border-gray-500/30';
      default: return 'from-green-500/20 to-emerald-500/20 border-green-500/30';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
        <div className="bg-gradient-to-r from-yellow-600/20 to-orange-600/20 p-6 border-b border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-yellow-400/20 to-orange-400/20 rounded-2xl flex items-center justify-center">
                <span className="text-2xl">🔔</span>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white">Travel Reminders</h3>
                <p className="text-yellow-100/70">Departure & Arrival Information with Smart Reminders</p>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-all"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
        
        <div className="p-6 overflow-y-auto max-h-[70vh]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Departure Section */}
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-2xl">🛫</span>
                <h4 className="text-xl font-bold text-white">Departures</h4>
                <span className="bg-blue-500/20 text-blue-300 px-2 py-1 rounded-full text-sm">{departureReminders.length}</span>
              </div>
              {departureReminders.length > 0 ? (
                <div className="space-y-3">
                  {departureReminders.map((booking) => (
                    <div key={booking.id} className={`bg-gradient-to-r ${getUrgencyColor(booking.urgencyLevel)} border rounded-xl p-4`}>
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h5 className="text-white font-semibold">{booking.passengerFirstName} {booking.passengerLastName}</h5>
                          <p className="text-white/70 text-sm">{booking.flightNumber} | {booking.departureAirport} → {booking.arrivalAirport}</p>
                        </div>
                        <div className={`px-2 py-1 rounded-lg text-xs ${booking.urgencyLevel === 'critical' ? 'bg-red-500/30 text-red-300' : 
                          booking.urgencyLevel === 'high' ? 'bg-orange-500/30 text-orange-300' :
                          'bg-blue-500/30 text-blue-300'}`}>
                          {booking.reminderType}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <p className="text-white/60">Departure</p>
                          <p className="text-white">{booking.departureDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                        </div>
                        <div>
                          <p className="text-white/60">Status</p>
                          <p className="text-white">{booking.hoursUntilDeparture <= 24 ? `In ${booking.hoursUntilDeparture}h` : `In ${Math.ceil(booking.hoursUntilDeparture/24)} days`}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <span className="text-4xl mb-2 block">✈️</span>
                  <p className="text-white/70">No upcoming departures</p>
                </div>
              )}
            </div>
            
            {/* Arrival Section */}
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-2xl">🛬</span>
                <h4 className="text-xl font-bold text-white">Arrivals</h4>
                <span className="bg-green-500/20 text-green-300 px-2 py-1 rounded-full text-sm">{arrivalReminders.length}</span>
              </div>
              {arrivalReminders.length > 0 ? (
                <div className="space-y-3">
                  {arrivalReminders.map((booking) => (
                    <div key={booking.id} className={`bg-gradient-to-r ${getUrgencyColor(booking.urgencyLevel)} border rounded-xl p-4`}>
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h5 className="text-white font-semibold">{booking.passengerFirstName} {booking.passengerLastName}</h5>
                          <p className="text-white/70 text-sm">{booking.flightNumber} | {booking.departureAirport} → {booking.arrivalAirport}</p>
                        </div>
                        <div className={`px-2 py-1 rounded-lg text-xs ${booking.urgencyLevel === 'completed' ? 'bg-green-500/30 text-green-300' : 'bg-blue-500/30 text-blue-300'}`}>
                          {booking.reminderType}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <p className="text-white/60">Arrival Time</p>
                          <p className="text-white">{booking.arrivalDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                        </div>
                        <div>
                          <p className="text-white/60">Status</p>
                          <p className="text-white">{!booking.hasArrived ? `Landing in ${getTravelTime(booking.departureAirport, booking.arrivalAirport)}` : 'Landed'}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <span className="text-4xl mb-2 block">🛬</span>
                  <p className="text-white/70">No arrivals to track</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TravelReminders;