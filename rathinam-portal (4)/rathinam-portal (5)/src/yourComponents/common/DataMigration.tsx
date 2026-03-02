import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { MOCK_BOOKINGS } from '../../constants';
import toast from 'react-hot-toast';

const DataMigration: React.FC = () => {
  const [isMigrating, setIsMigrating] = useState(false);
  const [migrationStats, setMigrationStats] = useState({ bookings: 0, passengers: 0 });

  const addSampleData = () => {
    const sampleBookings = [
      {
        id: 'sample-1',
        bookingDate: '2024-01-15',
        pnr: 'ABC123',
        tripType: 'One Way',
        passengerFirstName: 'John',
        passengerLastName: 'Doe',
        passengerEmail: 'john.doe@example.com',
        passengerPhone: '+1234567890',
        dob: '1990-05-15',
        gender: 'Male',
        passportNumber: 'P123456789',
        nationality: 'United States',
        airline: 'Delta Air Lines',
        flightNumber: 'DL123',
        departureAirport: 'JFK',
        arrivalAirport: 'LAX',
        departureDatetime: '2024-02-15T10:00:00Z',
        arrivalDatetime: '2024-02-15T13:00:00Z',
        travelClass: 'Economy',
        seatPreference: 'Window',
        numBags: 1,
        baggageWeight: 23,
        fareAmount: 450,
        makeMyTripAmount: 420,
        excessPayAmount: 30,
        currency: 'USD',
        paymentStatus: 'Paid',
        paymentMethod: 'Card',
        agent: 'agent@example.com',
        refundable: true,
        addons: ['priority boarding'],
        remarks: 'Test booking',
        purposeOfVisit: 'Business',
        status: 'Confirmed',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        updatedBy: 'system'
      },
      {
        id: 'sample-2',
        bookingDate: '2024-01-16',
        pnr: 'XYZ789',
        tripType: 'Round Trip',
        passengerFirstName: 'Jane',
        passengerLastName: 'Smith',
        passengerEmail: 'jane.smith@example.com',
        passengerPhone: '+1987654321',
        dob: '1985-08-20',
        gender: 'Female',
        passportNumber: 'P987654321',
        nationality: 'Canada',
        airline: 'Air Canada',
        flightNumber: 'AC456',
        departureAirport: 'YYZ',
        arrivalAirport: 'LHR',
        departureDatetime: '2024-03-10T14:00:00Z',
        arrivalDatetime: '2024-03-10T22:00:00Z',
        travelClass: 'Business',
        seatPreference: 'Aisle',
        numBags: 2,
        baggageWeight: 46,
        fareAmount: 2500,
        makeMyTripAmount: 2400,
        excessPayAmount: 100,
        currency: 'CAD',
        paymentStatus: 'Paid',
        paymentMethod: 'Bank Transfer',
        agent: 'agent@example.com',
        refundable: false,
        addons: ['lounge access'],
        remarks: 'Business trip',
        purposeOfVisit: 'Business',
        status: 'Confirmed',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        updatedBy: 'system'
      }
    ];
    
    localStorage.setItem('bookings', JSON.stringify(sampleBookings));
    toast.success('Sample data added to localStorage!');
  };

  const migrateLocalStorageToSupabase = async () => {
    if (!supabase) {
      toast.error('Supabase not configured');
      return;
    }

    setIsMigrating(true);
    let bookingsCount = 0;
    let passengersCount = 0;

    try {
      // Migrate bookings
      const localBookings = localStorage.getItem('bookings');
      if (localBookings) {
        const bookings = JSON.parse(localBookings);
        
        for (const booking of bookings) {
          const transformedBooking = {
            id: booking.id,
            booking_date: booking.bookingDate,
            pnr: booking.pnr,
            trip_type: booking.tripType,
            passenger_first_name: booking.passengerFirstName,
            passenger_last_name: booking.passengerLastName,
            passenger_email: booking.passengerEmail,
            passenger_phone: booking.passengerPhone,
            dob: booking.dob,
            gender: booking.gender,
            passport_number: booking.passportNumber,
            nationality: booking.nationality,
            airline: booking.airline,
            flight_number: booking.flightNumber,
            departure_airport: booking.departureAirport,
            arrival_airport: booking.arrivalAirport,
            departure_datetime: booking.departureDatetime,
            arrival_datetime: booking.arrivalDatetime,
            travel_class: booking.travelClass,
            seat_preference: booking.seatPreference,
            num_bags: booking.numBags || 0,
            baggage_weight: booking.baggageWeight || 0,
            fare_amount: booking.fareAmount || 0,
            'Ticket Fare': booking.fareAmount || 0,
            'Amt in Make My Trip': booking.makeMyTripAmount || 0,
            'Excess pay if any': booking.excessPayAmount || 0,
            'Total Amt': (booking.fareAmount || 0) + (booking.excessPayAmount || 0),
            currency: booking.currency || 'USD',
            payment_status: booking.paymentStatus || 'Pending',
            payment_method: booking.paymentMethod,
            payment_txn_id: booking.paymentTxnId,
            agent: booking.agent,
            ticketing_date: booking.ticketingDate,
            refundable: booking.refundable || false,
            addons: booking.addons || [],
            remarks: booking.remarks || '',
            purpose_of_visit: booking.purposeOfVisit || '',
            status: booking.status || 'Draft',
            cancellation_reason: booking.cancellationReason,
            created_at: booking.createdAt,
            updated_at: booking.updatedAt,
            updated_by: booking.updatedBy
          };

          const { error } = await supabase
            .from('bookings')
            .upsert(transformedBooking, { onConflict: 'id' });

          if (!error) {
            bookingsCount++;
          } else {
            console.error('Booking migration error:', error);
          }
        }
      }

      // Extract and migrate passengers from bookings
      const uniquePassengers = new Map();
      if (localBookings) {
        const bookings = JSON.parse(localBookings);
        bookings.forEach((booking: any) => {
          if (booking.passengerEmail && !uniquePassengers.has(booking.passengerEmail)) {
            uniquePassengers.set(booking.passengerEmail, {
              passenger_first_name: booking.passengerFirstName,
              passenger_last_name: booking.passengerLastName,
              passenger_email: booking.passengerEmail,
              passenger_phone: booking.passengerPhone,
              dob: booking.dob,
              gender: booking.gender,
              passport_number: booking.passportNumber,
              nationality: booking.nationality,
              created_at: booking.createdAt || new Date().toISOString(),
              updated_at: booking.updatedAt || new Date().toISOString()
            });
          }
        });
      }

      // Migrate passengers from localStorage
      const localPassengers = localStorage.getItem('passengers');
      if (localPassengers) {
        const passengers = JSON.parse(localPassengers);
        passengers.forEach((passenger: any) => {
          uniquePassengers.set(passenger.passengerEmail, {
            passenger_first_name: passenger.passengerFirstName,
            passenger_last_name: passenger.passengerLastName,
            passenger_email: passenger.passengerEmail,
            passenger_phone: passenger.passengerPhone,
            dob: passenger.dob,
            gender: passenger.gender,
            passport_number: passenger.passportNumber,
            nationality: passenger.nationality,
            created_at: passenger.createdAt || new Date().toISOString(),
            updated_at: passenger.updatedAt || new Date().toISOString()
          });
        });
      }

      // Insert all unique passengers
      for (const passenger of uniquePassengers.values()) {
        const { error } = await supabase
          .from('passengers')
          .upsert(passenger, { onConflict: 'passenger_email' });

        if (!error) {
          passengersCount++;
        } else {
          console.error('Passenger migration error:', error);
        }
      }

      setMigrationStats({ bookings: bookingsCount, passengers: passengersCount });
      toast.success(`Migration completed! ${bookingsCount} bookings, ${passengersCount} passengers`);
    } catch (error) {
      console.error('Migration failed:', error);
      toast.error('Migration failed');
    } finally {
      setIsMigrating(false);
    }
  };

  return (
    <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6">
      <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
        <span className="text-2xl">🔄</span>
        Data Migration Tool
      </h3>
      
      <div className="space-y-4">
        <p className="text-blue-100/80 text-sm">
          Migrate your local data to the new Supabase database
        </p>
        
        <div className="space-y-3">
          <button
            onClick={() => {
              localStorage.clear();
              toast.success('Storage cleared! Refreshing...');
              setTimeout(() => window.location.reload(), 1000);
            }}
            className="w-full px-4 py-3 bg-gradient-to-r from-red-500 to-pink-600 text-white rounded-xl hover:from-red-600 hover:to-pink-700 transition-all duration-300 font-medium"
          >
            🗑️ Clear Storage & Reload
          </button>
          
          <button
            onClick={addSampleData}
            className="w-full px-4 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-300 font-medium"
          >
            📝 Add Sample Data
          </button>
          
          <button
            onClick={migrateLocalStorageToSupabase}
            disabled={isMigrating || !supabase}
            className="w-full px-4 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-300 font-medium disabled:opacity-50"
          >
            {isMigrating ? '🔄 Migrating...' : '🚀 Migrate to Supabase'}
          </button>
        </div>
        
        {migrationStats.bookings > 0 || migrationStats.passengers > 0 ? (
          <div className="bg-green-500/20 border border-green-500/30 rounded-xl p-4">
            <h4 className="text-green-100 font-semibold mb-2">Migration Results:</h4>
            <p className="text-green-100/80 text-sm">
              ✅ {migrationStats.bookings} bookings migrated<br/>
              ✅ {migrationStats.passengers} passengers migrated
            </p>
          </div>
        ) : null}
        
        {!supabase && (
          <div className="bg-yellow-500/20 border border-yellow-500/30 rounded-xl p-4">
            <p className="text-yellow-100 text-sm">
              ⚠️ Supabase not configured. Check your .env.local file.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DataMigration;