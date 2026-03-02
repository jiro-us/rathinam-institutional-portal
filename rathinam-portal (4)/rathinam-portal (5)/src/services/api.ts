// Mock API functions for passenger management
export const fetchPassengers = async () => {
  // Return mock passenger data
  return [
    {
      id: '1',
      name: 'John Doe',
      email: 'john@example.com',
      phone: '+1234567890',
      dateOfBirth: '1990-01-01',
      passportNumber: 'A12345678'
    }
  ];
};

export const upsertPassenger = async (passenger: any) => {
  // Mock upsert operation
  return { ...passenger, id: passenger.id || Date.now().toString() };
};

export const deletePassenger = async (id: string) => {
  // Mock delete operation
  return { success: true };
};

export const createBooking = async (booking: any) => {
  // Mock create booking operation
  return { ...booking, id: Date.now().toString(), createdAt: new Date().toISOString() };
};

export const updateBooking = async (booking: any) => {
  // Mock update booking operation
  return { ...booking, updatedAt: new Date().toISOString() };
};

export const fetchBookings = async () => {
  // Mock fetch bookings operation
  return [];
};

export const deleteBooking = async (id: string) => {
  // Mock delete booking operation
  return { success: true };
};