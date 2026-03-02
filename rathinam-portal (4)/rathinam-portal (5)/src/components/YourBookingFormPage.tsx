import React, { useState, useEffect, useMemo } from 'react';
import { useBookings } from '../contexts/BookingContext';
import { useAuth } from '../contexts/AuthContext';
import { usePassenger } from '../contexts/PassengerContext';
import { Booking, BookingStatus, TravelClass, SeatPreference, PaymentStatus, PaymentMethod, TripType, Gender } from '../types';
import { COUNTRIES, AIRLINES, CURRENCIES } from '../constants';
import AirportSelector from '../yourComponents/common/AirportSelector';
import DateTimeSelector from '../yourComponents/common/DateTimeSelector';
import PriceCalculator from '../yourComponents/common/PriceCalculator';
import InputField from '../yourComponents/common/InputField';
import SelectField from '../yourComponents/common/SelectField';
import { getTravelTime, calculateArrivalTime } from '../utils/travelTime';
// Removed react-hot-toast dependency

interface BookingFormPageProps {
  booking: Booking | null;
  onSave: () => void;
}

interface ExtendedBooking extends Booking {
  returnDepartureDatetime?: string;
  returnArrivalDatetime?: string;
}

const getInitialState = (booking: Booking | null, agentEmail: string, lastPassenger: any): any => {
  if (booking) return { ...booking, returnDepartureDatetime: (booking as any).returnDepartureDatetime || '', returnArrivalDatetime: (booking as any).returnArrivalDatetime || '' };
  return {
    tripType: TripType.OneWay,
    passengerFirstName: lastPassenger?.passengerFirstName || '',
    passengerLastName: lastPassenger?.passengerLastName || '',
    passengerEmail: lastPassenger?.passengerEmail || '',
    passengerPhone: lastPassenger?.passengerPhone || '',
    dob: lastPassenger?.dob || '',
    gender: lastPassenger?.gender || Gender.Male,
    passportNumber: lastPassenger?.passportNumber || '',
    nationality: lastPassenger?.nationality || COUNTRIES[0],
    airline: AIRLINES[0],
    flightNumber: '',
    departureAirport: '',
    arrivalAirport: '',
    departureDatetime: '',
    arrivalDatetime: '',
    returnDepartureDatetime: '',
    returnArrivalDatetime: '',
    returnDepartureAirport: '',
    returnArrivalAirport: '',
    travelClass: TravelClass.Economy,
    seatPreference: SeatPreference.NoPreference,
    numBags: 1,
    baggageWeight: 20,
    fareAmount: 0,
    makeMyTripAmount: 0,
    excessPayAmount: 0,
    currency: 'USD',
    paymentStatus: PaymentStatus.Pending,
    paymentMethod: '',
    paymentTxnId: '',
    agent: agentEmail,
    ticketingDate: '',
    refundable: false,
    addons: [],
    remarks: '',
    purposeOfVisit: '',
    status: BookingStatus.Draft,
    updatedBy: agentEmail,
  };
};

const BookingFormPage: React.FC<BookingFormPageProps> = ({ booking, onSave }) => {
  const { addBooking, updateBooking, bookings } = useBookings();
  const { user } = useAuth();
  const { savedPassengers } = usePassenger();
  const [formData, setFormData] = useState(getInitialState(booking, user?.email || '', null));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showFlightSuggestions, setShowFlightSuggestions] = useState(false);
  const [flightSuggestions, setFlightSuggestions] = useState<string[]>([]);
  const [showAirlineSuggestions, setShowAirlineSuggestions] = useState(false);
  const [airlineSuggestions, setAirlineSuggestions] = useState<string[]>([]);

  const allPassengers = useMemo(() => {
    const passengerMap = new Map();

    // Add passengers from bookings
    bookings.forEach(b => {
      const key = b.passengerEmail;
      if (!passengerMap.has(key)) {
        passengerMap.set(key, {
          passengerFirstName: b.passengerFirstName,
          passengerLastName: b.passengerLastName,
          passengerEmail: b.passengerEmail,
          passengerPhone: b.passengerPhone,
          dob: b.dob,
          gender: b.gender,
          passportNumber: b.passportNumber,
          nationality: b.nationality
        });
      }
    });

    // Add passengers from Supabase
    savedPassengers.forEach(passenger => {
      const key = passenger.passengerEmail;
      if (!passengerMap.has(key)) {
        passengerMap.set(key, passenger);
      }
    });

    return Array.from(passengerMap.values());
  }, [bookings, savedPassengers]);

  // Get unique flight numbers from existing bookings
  const uniqueFlightNumbers = useMemo(() => {
    const flightNumbers = bookings
      .map(b => b.flightNumber)
      .filter(fn => fn && fn.trim() !== '');
    return Array.from(new Set(flightNumbers)).sort();
  }, [bookings]);



  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.passengerFirstName) newErrors.passengerFirstName = 'First name is required.';
    if (!formData.passengerLastName) newErrors.passengerLastName = 'Last name is required.';
    if (!formData.passengerEmail || !/\S+@\S+\.\S+/.test(formData.passengerEmail)) newErrors.passengerEmail = 'Valid email is required.';
    if (!formData.departureAirport) newErrors.departureAirport = 'Departure airport is required.';
    if (!formData.arrivalAirport) newErrors.arrivalAirport = 'Arrival airport is required.';
    if (formData.departureDatetime && formData.arrivalDatetime && formData.departureDatetime >= formData.arrivalDatetime) {
      newErrors.arrivalDatetime = 'Arrival must be after departure.';
    }
    if (formData.paymentStatus === PaymentStatus.Paid && !formData.paymentMethod) {
      newErrors.paymentMethod = 'Payment method is required for paid bookings.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const isCheckbox = type === 'checkbox';
    const isNumber = type === 'number';

    // Handle airline autocomplete
    if (name === 'airline') {
      const filtered = AIRLINES.filter(airline =>
        airline.toLowerCase().includes(value.toLowerCase())
      );
      setAirlineSuggestions(filtered);
      setShowAirlineSuggestions(value.length > 0 && filtered.length > 0);
    }

    // Handle flight number autocomplete
    if (name === 'flightNumber') {
      const filtered = uniqueFlightNumbers.filter(fn =>
        fn.toLowerCase().includes(value.toLowerCase())
      );
      setFlightSuggestions(filtered);
      setShowFlightSuggestions(value.length > 0 && filtered.length > 0);
    }

    setFormData(prev => {
      const newData = {
        ...prev,
        [name]: isCheckbox ? (e.target as HTMLInputElement).checked : (isNumber ? parseFloat((e.target as HTMLInputElement).value) || 0 : value),
      };

      // Auto-calculate arrival time when departure time or airports change
      if (name === 'departureDatetime' || name === 'departureAirport' || name === 'arrivalAirport') {
        const departureTime = name === 'departureDatetime' ? value : newData.departureDatetime;
        const depAirport = name === 'departureAirport' ? value : newData.departureAirport;
        const arrAirport = name === 'arrivalAirport' ? value : newData.arrivalAirport;

        if (departureTime && depAirport && arrAirport) {
          const calculatedArrival = calculateArrivalTime(departureTime, depAirport, arrAirport);
          if (calculatedArrival) {
            newData.arrivalDatetime = calculatedArrival;
          }
        }
      }

      // Auto-calculate return arrival time when return departure time is set
      if (name === 'returnDepartureDatetime' && newData.arrivalAirport && newData.departureAirport) {
        const calculatedReturnArrival = calculateArrivalTime(value, newData.arrivalAirport, newData.departureAirport);
        if (calculatedReturnArrival) {
          newData.returnArrivalDatetime = calculatedReturnArrival;
        }
      }

      return newData;
    });
  };



  const handleAddonChange = (addon: string) => {
    setFormData(prev => ({
      ...prev,
      addons: prev.addons.includes(addon) ? prev.addons.filter(a => a !== addon) : [...prev.addons, addon]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      console.error('Please fix the errors before submitting.');
      return;
    }
    setIsSubmitting(true);
    try {
      if (booking?.id) {
        await updateBooking({ ...formData, id: booking.id, bookingDate: booking.bookingDate, createdAt: booking.createdAt, pnr: booking.pnr });
      } else {
        await addBooking(formData);
      }
      onSave();
    } catch (err: any) {
      console.error(err?.message || 'Failed to save booking');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 p-6">
      <form onSubmit={handleSubmit} className="max-w-6xl mx-auto space-y-8 bg-white/20 dark:bg-slate-800/20 backdrop-blur-lg border border-white/30 dark:border-slate-700/30 p-8 rounded-3xl shadow-2xl">
        <div className="text-center mb-8">
          <h2 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-2">
            {booking ? 'Edit Booking' : 'Create New Booking'}
          </h2>
          <p className="text-gray-600 dark:text-gray-300">Fill in the details below to create a new flight booking</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Passenger Info */}
          <div className="lg:col-span-3 bg-white/30 dark:bg-slate-700/30 backdrop-blur-sm border border-white/40 dark:border-slate-600/40 p-6 rounded-2xl shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-800 dark:text-white flex items-center">
                <span className="w-8 h-8 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold mr-3">1</span>
                Passenger Information
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <InputField label="First Name" name="passengerFirstName" value={formData.passengerFirstName} onChange={handleChange} error={errors.passengerFirstName} required />
              <InputField label="Last Name" name="passengerLastName" value={formData.passengerLastName} onChange={handleChange} error={errors.passengerLastName} required />
              <InputField label="Email" name="passengerEmail" type="email" value={formData.passengerEmail} onChange={handleChange} error={errors.passengerEmail} required />
              <InputField label="Phone" name="passengerPhone" type="tel" value={formData.passengerPhone} onChange={handleChange} />
              <InputField label="Date of Birth" name="dob" type="date" value={formData.dob} onChange={handleChange} />
              <SelectField label="Gender" name="gender" value={formData.gender || Gender.Male} onChange={handleChange} options={Object.values(Gender)} />
              <InputField label="Passport Number" name="passportNumber" value={formData.passportNumber} onChange={handleChange} />
              <SelectField label="Nationality" name="nationality" value={formData.nationality} onChange={handleChange} options={COUNTRIES} />
            </div>
          </div>

          {/* Quick Select Passengers */}
          <div className="bg-white/30 dark:bg-slate-700/30 backdrop-blur-sm border border-white/40 dark:border-slate-600/40 p-6 rounded-2xl shadow-lg">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center">
              <span className="text-xl mr-2">👥</span>
              Quick Select
            </h3>
            {allPassengers.length > 0 ? (
              <div className="space-y-3">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Select from existing passengers:</p>
                <select
                  onChange={(e) => {
                    const selectedPassenger = allPassengers.find(p => p.passengerEmail === e.target.value);
                    if (selectedPassenger) {
                      setFormData(prev => ({ ...prev, ...selectedPassenger }));
                      console.log(`Filled details for ${selectedPassenger.passengerFirstName} ${selectedPassenger.passengerLastName}`);
                    }
                  }}
                  className="w-full px-4 py-3 bg-white/50 dark:bg-slate-700/50 backdrop-blur-sm border border-white/60 dark:border-slate-600/60 rounded-xl text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all"
                >
                  <option value="">Choose a passenger...</option>
                  {allPassengers.map((passenger, index) => (
                    <option key={index} value={passenger.passengerEmail}>
                      {passenger.passengerFirstName} {passenger.passengerLastName} - {passenger.passengerEmail}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-400/20 to-blue-400/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-2xl">👥</span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">No passengers yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Flight Details */}
        <div className="bg-white/30 dark:bg-slate-700/30 backdrop-blur-sm border border-white/40 dark:border-slate-600/40 p-6 rounded-2xl shadow-lg">
          <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-6 flex items-center">
            <span className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white text-sm font-bold mr-3">2</span>
            Flight Details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <SelectField label="Trip Type" name="tripType" value={formData.tripType} onChange={handleChange} options={Object.values(TripType)} />

            {/* Airline with Autocomplete */}
            <div className="relative space-y-2">
              <label htmlFor="airline" className="block text-base font-semibold text-gray-700 dark:text-gray-300">
                Airline
              </label>
              <div className="relative">
                <input
                  id="airline"
                  name="airline"
                  type="text"
                  value={formData.airline}
                  onChange={handleChange}
                  onFocus={() => {
                    if (formData.airline && airlineSuggestions.length > 0) {
                      setShowAirlineSuggestions(true);
                    }
                  }}
                  onBlur={() => {
                    // Delay to allow click on suggestion
                    setTimeout(() => setShowAirlineSuggestions(false), 200);
                  }}
                  className="w-full px-4 py-3 text-base bg-white/50 dark:bg-slate-700/50 backdrop-blur-sm border border-white/60 dark:border-slate-600/60 rounded-xl text-gray-800 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all"
                  placeholder="e.g., Air India, British Airways"
                />

                {/* Autocomplete Dropdown */}
                {showAirlineSuggestions && airlineSuggestions.length > 0 && (
                  <div className="absolute z-50 w-full mt-1 bg-white dark:bg-slate-800 border-2 border-gray-200 dark:border-gray-700 rounded-xl shadow-xl max-h-60 overflow-y-auto">
                    <div className="p-2">
                      <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 px-3 py-2">
                        Available Airlines ({airlineSuggestions.length})
                      </div>
                      {airlineSuggestions.map((airline, index) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => {
                            setFormData(prev => ({ ...prev, airline: airline }));
                            setShowAirlineSuggestions(false);
                            console.log(`Selected ${airline}`);
                          }}
                          className="w-full text-left px-4 py-3 text-base hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors flex items-center justify-between group"
                        >
                          <span className="font-semibold text-gray-800 dark:text-white">{airline}</span>
                          <svg className="w-5 h-5 text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Start typing to see airline suggestions
              </p>
            </div>

            {/* Flight Number with Autocomplete */}
            <div className="relative space-y-2">
              <label htmlFor="flightNumber" className="block text-base font-semibold text-gray-700 dark:text-gray-300">
                Flight Number
              </label>
              <div className="relative">
                <input
                  id="flightNumber"
                  name="flightNumber"
                  type="text"
                  value={formData.flightNumber}
                  onChange={handleChange}
                  onFocus={() => {
                    if (formData.flightNumber && flightSuggestions.length > 0) {
                      setShowFlightSuggestions(true);
                    }
                  }}
                  onBlur={() => {
                    // Delay to allow click on suggestion
                    setTimeout(() => setShowFlightSuggestions(false), 200);
                  }}
                  className="w-full px-4 py-3 text-base bg-white/50 dark:bg-slate-700/50 backdrop-blur-sm border border-white/60 dark:border-slate-600/60 rounded-xl text-gray-800 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all"
                  placeholder="e.g., AI101, BA202"
                />

                {/* Autocomplete Dropdown */}
                {showFlightSuggestions && flightSuggestions.length > 0 && (
                  <div className="absolute z-50 w-full mt-1 bg-white dark:bg-slate-800 border-2 border-gray-200 dark:border-gray-700 rounded-xl shadow-xl max-h-60 overflow-y-auto">
                    <div className="p-2">
                      <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 px-3 py-2">
                        Suggested Flights ({flightSuggestions.length})
                      </div>
                      {flightSuggestions.map((flightNum, index) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => {
                            setFormData(prev => ({ ...prev, flightNumber: flightNum }));
                            setShowFlightSuggestions(false);
                            console.log(`Selected flight ${flightNum}`);
                          }}
                          className="w-full text-left px-4 py-3 text-base hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors flex items-center justify-between group"
                        >
                          <span className="font-semibold text-gray-800 dark:text-white">{flightNum}</span>
                          <svg className="w-5 h-5 text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Start typing to see suggestions from previous bookings
              </p>
            </div>
            {formData.tripType === TripType.OneWay ? (
              <>
                <AirportSelector
                  label="Departure Airport"
                  name="departureAirport"
                  value={formData.departureAirport}
                  onChange={handleChange}
                  error={errors.departureAirport}
                  required
                  type="all"
                />
                <AirportSelector
                  label="Arrival Airport"
                  name="arrivalAirport"
                  value={formData.arrivalAirport}
                  onChange={handleChange}
                  error={errors.arrivalAirport}
                  required
                  type="all"
                />
              </>
            ) : (
              <>
                <AirportSelector
                  label="Departure Airport (Outbound)"
                  name="departureAirport"
                  value={formData.departureAirport}
                  onChange={handleChange}
                  error={errors.departureAirport}
                  required
                  type="all"
                />
                <AirportSelector
                  label="Arrival Airport (Outbound)"
                  name="arrivalAirport"
                  value={formData.arrivalAirport}
                  onChange={handleChange}
                  error={errors.arrivalAirport}
                  required
                  type="all"
                />
                <AirportSelector
                  label="Return Departure Airport"
                  name="returnDepartureAirport"
                  value={formData.returnDepartureAirport || formData.arrivalAirport}
                  onChange={handleChange}
                  type="all"
                />
                <AirportSelector
                  label="Return Arrival Airport"
                  name="returnArrivalAirport"
                  value={formData.returnArrivalAirport || formData.departureAirport}
                  onChange={handleChange}
                  type="all"
                />
              </>
            )}
            {formData.tripType === TripType.OneWay ? (
              <>
                <DateTimeSelector label="Departure Date & Time" name="departureDatetime" value={formData.departureDatetime} onChange={handleChange} error={errors.departureDatetime} required />
                <DateTimeSelector label="Arrival Date & Time" name="arrivalDatetime" value={formData.arrivalDatetime} onChange={handleChange} error={errors.arrivalDatetime} required />
              </>
            ) : (
              <>
                <DateTimeSelector label="Outbound Departure" name="departureDatetime" value={formData.departureDatetime} onChange={handleChange} error={errors.departureDatetime} required />
                <DateTimeSelector label="Outbound Arrival" name="arrivalDatetime" value={formData.arrivalDatetime} onChange={handleChange} error={errors.arrivalDatetime} required />
                <DateTimeSelector label="Return Departure" name="returnDepartureDatetime" value={formData.returnDepartureDatetime || ''} onChange={handleChange} required />
                <DateTimeSelector label="Return Arrival" name="returnArrivalDatetime" value={formData.returnArrivalDatetime || ''} onChange={handleChange} required />
              </>
            )}
            <div className="space-y-2">
              <label htmlFor="travelClass" className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Class</label>
              <select
                name="travelClass"
                id="travelClass"
                value={formData.travelClass}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-white/50 dark:bg-slate-700/50 backdrop-blur-sm border border-white/60 dark:border-slate-600/60 rounded-xl text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all"
              >
                {Object.values(TravelClass).map(cls => (
                  <option key={cls} value={cls}>{cls}</option>
                ))}
              </select>
            </div>
            <SelectField label="Seat Preference" name="seatPreference" value={formData.seatPreference} onChange={handleChange} options={Object.values(SeatPreference)} />
            {formData.departureAirport && formData.arrivalAirport && (
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Outbound Travel Time</label>
                <div className="px-4 py-3 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700 rounded-xl">
                  <span className="text-blue-800 dark:text-blue-200 font-medium">
                    ✈️ {getTravelTime(formData.departureAirport, formData.arrivalAirport)}
                  </span>
                </div>
              </div>
            )}
            {formData.tripType === TripType.RoundTrip && (formData.returnDepartureAirport || formData.arrivalAirport) && (formData.returnArrivalAirport || formData.departureAirport) && (
              <div className="space-y-2" key={`${formData.returnDepartureAirport || formData.arrivalAirport}-${formData.returnArrivalAirport || formData.departureAirport}`}>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Return Travel Time</label>
                <div className="px-4 py-3 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-700 rounded-xl">
                  <span className="text-green-800 dark:text-green-200 font-medium">
                    ✈️ {getTravelTime(formData.returnDepartureAirport || formData.arrivalAirport, formData.returnArrivalAirport || formData.departureAirport)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Payment and Baggage */}
        <div className="bg-white/30 dark:bg-slate-700/30 backdrop-blur-sm border border-white/40 dark:border-slate-600/40 p-6 rounded-2xl shadow-lg">
          <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-6 flex items-center">
            <span className="w-8 h-8 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-bold mr-3">3</span>
            Payment & Baggage
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <InputField label="Fare Amount" name="fareAmount" type="number" value={String(formData.fareAmount)} onChange={handleChange} />
            <InputField label="Make My Trip Amount" name="makeMyTripAmount" type="number" value={String(formData.makeMyTripAmount)} onChange={handleChange} />
            <InputField label="Excess Pay Amount" name="excessPayAmount" type="number" value={String(formData.excessPayAmount)} onChange={handleChange} />
            <SelectField label="Currency" name="currency" value={formData.currency} onChange={handleChange} options={CURRENCIES} />
            <SelectField label="Payment Status" name="paymentStatus" value={formData.paymentStatus} onChange={handleChange} options={Object.values(PaymentStatus)} />
            <div className="space-y-2">
              <label htmlFor="paymentMethod" className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Payment Method</label>
              <select
                name="paymentMethod"
                id="paymentMethod"
                value={formData.paymentMethod}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-white/50 dark:bg-slate-700/50 backdrop-blur-sm border border-white/60 dark:border-slate-600/60 rounded-xl text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all"
              >
                <option value="">Select Payment Method</option>
                {Object.values(PaymentMethod).map(method => (
                  <option key={method} value={method}>{method}</option>
                ))}
              </select>
              {errors.paymentMethod && <p className="text-xs text-red-600 mt-1">{errors.paymentMethod}</p>}
            </div>
            <InputField label="Payment Transaction ID" name="paymentTxnId" value={formData.paymentTxnId || ''} onChange={handleChange} />
            <InputField label="Ticketing Date" name="ticketingDate" type="date" value={formData.ticketingDate || ''} onChange={handleChange} />
            <InputField label="Number of Bags" name="numBags" type="number" value={String(formData.numBags)} onChange={handleChange} />
            <InputField label="Baggage Weight (kg)" name="baggageWeight" type="number" value={String(formData.baggageWeight)} onChange={handleChange} />
          </div>
          <PriceCalculator
            makeMyTripAmount={formData.makeMyTripAmount}
            excessPayAmount={formData.excessPayAmount}
            fareAmount={formData.fareAmount}
            onFareAmountChange={() => { }}
          />
        </div>

        {/* Extras */}
        <div className="bg-white/30 dark:bg-slate-700/30 backdrop-blur-sm border border-white/40 dark:border-slate-600/40 p-6 rounded-2xl shadow-lg">
          <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-6 flex items-center">
            <span className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-sm font-bold mr-3">4</span>
            Extras & Remarks
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Add-ons</label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {['Extra Legroom', 'Priority Boarding', 'Lounge Access'].map(addon => (
                  <label key={addon} className="flex items-center space-x-3 p-3 bg-white/40 dark:bg-slate-600/40 backdrop-blur-sm border border-white/50 dark:border-slate-500/50 rounded-xl hover:bg-white/50 dark:hover:bg-slate-600/50 transition-all cursor-pointer">
                    <input type="checkbox" checked={formData.addons.includes(addon)} onChange={() => handleAddonChange(addon)} className="h-5 w-5 text-purple-600 border-gray-300 dark:border-gray-600 rounded focus:ring-purple-500" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{addon}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="md:col-span-2">
              <label htmlFor="remarks" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Remarks / Special Requests</label>
              <TextareaField id="remarks" name="remarks" value={formData.remarks} onChange={handleChange} rows={4} />
            </div>
            <InputField label="Purpose of Visit" name="purposeOfVisit" value={formData.purposeOfVisit} onChange={handleChange} />
            <SelectField label="Booking Status" name="status" value={formData.status} onChange={handleChange} options={[...Object.values(BookingStatus), 'Requested']} />
          </div>
        </div>

        <div className="flex justify-center space-x-6 pt-8">
          <button type="button" onClick={() => setFormData(getInitialState(null, user?.email || '', null))} className="px-8 py-3 bg-white/40 dark:bg-slate-600/40 backdrop-blur-sm border border-white/50 dark:border-slate-500/50 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-white/60 dark:hover:bg-slate-600/60 transition-all disabled:opacity-60 font-medium">
            Reset Form
          </button>
          <button type="submit" disabled={isSubmitting} className="px-8 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700 transition-all disabled:opacity-60 font-medium shadow-lg">
            {isSubmitting ? (booking ? 'Updating...' : 'Creating...') : (booking ? 'Update Booking' : 'Create Booking')}
          </button>
        </div>
      </form>
    </div>
  );
};



const TextareaField: React.FC<{ id?: string, name: string, value: string, onChange: (e: any) => void, rows?: number }> = ({ id, name, value, onChange, rows = 3 }) => (
  <div className="relative">
    <textarea
      id={id}
      name={name}
      rows={rows}
      value={value}
      onChange={onChange}
      className="w-full px-4 py-3 bg-white/50 dark:bg-slate-700/50 backdrop-blur-sm border border-white/60 dark:border-slate-600/60 rounded-xl text-gray-800 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all resize-none"
      placeholder="Enter any special requests or remarks..."
    />
  </div>
);



export default BookingFormPage;