import { createContext, useContext, useMemo, useState } from 'react';

const BookingContext = createContext();

const initialBooking = {
  movie: null,
  location: null,
  theatre: null,
  screen: null,
  show: null,
  seats: [],
};

export function BookingProvider({ children }) {
  const [booking, setBooking] = useState(initialBooking);

  const updateBooking = (payload) => {
    setBooking((current) => ({ ...current, ...payload }));
  };

  const clearBooking = () => setBooking(initialBooking);

  const value = useMemo(() => ({ booking, updateBooking, clearBooking }), [booking]);

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBooking() {
  return useContext(BookingContext);
}
