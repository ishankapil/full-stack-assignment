import React, { useState, useEffect, useRef } from 'react';
import { 
  Tv, 
  Clock, 
  Armchair, 
  Lock, 
  ShieldCheck, 
  Ticket, 
  Calendar, 
  ArrowLeft, 
  CreditCard, 
  Hourglass,
  Sparkles,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Show, Seat, Booking } from './types';

export default function App() {
  // Navigation & Step State
  const [shows, setShows] = useState<Show[]>([]);
  const [selectedShow, setSelectedShow] = useState<Show | null>(null);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  
  const [activeBooking, setActiveBooking] = useState<Booking | null>(null);
  const [checkoutStep, setCheckoutStep] = useState<'show-selection' | 'seat-selection' | 'checkout' | 'ticket'>('show-selection');
  
  // Real-time Global Notifications State
  const [globalNotifications, setGlobalNotifications] = useState<any[]>([]);
  const [toastNotification, setToastNotification] = useState<any | null>(null);
  
  // Loading & Error States
  const [loading, setLoading] = useState<boolean>(true);
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  // Timer State
  const [timeLeft, setTimeLeft] = useState<number>(0); // In seconds
  const timerIntervalRef = useRef<any>(null);

  // Payment Form State
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  // Fetch all shows on mount
  useEffect(() => {
    fetchShows();
    return () => {
      clearTimer();
    };
  }, []);

  // Connect to Notification Service WebSocket for Real-time alerts
  useEffect(() => {
    let ws: WebSocket;
    let reconnectTimeout: any;

    const connectWS = () => {
      const host = window.location.hostname || 'localhost';
      console.log(`[Notification Client] Connecting to ws://${host}:5001...`);
      
      ws = new WebSocket(`ws://${host}:5001`);
      
      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          if (message.type === 'HISTORY') {
            setGlobalNotifications(message.data);
          } else if (message.type === 'EVENT') {
            const newEvent = message.data;
            setGlobalNotifications(prev => [newEvent, ...prev].slice(0, 15));
            
            // Show toast
            setToastNotification(newEvent);
          }
        } catch (err) {
          console.error('Error parsing WebSocket message:', err);
        }
      };

      ws.onclose = () => {
        console.warn('Notification WebSocket closed. Reconnecting in 5s...');
        reconnectTimeout = setTimeout(connectWS, 5000);
      };

      ws.onerror = (err) => {
        console.error('Notification WebSocket error:', err);
      };
    };

    connectWS();
    return () => {
      if (ws) ws.close();
      if (reconnectTimeout) clearTimeout(reconnectTimeout);
    };
  }, []);

  // Handle auto-closing toast notification
  useEffect(() => {
    if (toastNotification) {
      const timer = setTimeout(() => {
        setToastNotification(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [toastNotification]);

  // Fetch seats periodically if we are in seat selection step (to catch concurrent locks)
  useEffect(() => {
    let interval: any;
    if (checkoutStep === 'seat-selection' && selectedShow) {
      interval = setInterval(() => {
        fetchSeats(selectedShow.id, false); // Fetch quietly
      }, 5000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [checkoutStep, selectedShow]);

  // Handle countdown timer for lock expiration
  useEffect(() => {
    if (activeBooking && checkoutStep === 'checkout') {
      const calculateTimeLeft = () => {
        const expiresAt = new Date(activeBooking.expiresAt).getTime();
        const now = new Date().getTime();
        const difference = Math.max(0, Math.floor((expiresAt - now) / 1000));
        setTimeLeft(difference);

        if (difference <= 0) {
          clearTimer();
          handleLockExpired();
        }
      };

      calculateTimeLeft(); // Initial run
      timerIntervalRef.current = setInterval(calculateTimeLeft, 1000);
    }

    return () => clearTimer();
  }, [activeBooking, checkoutStep]);

  const clearTimer = () => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
  };

  const handleLockExpired = () => {
    setActiveBooking(null);
    setSelectedSeats([]);
    setCheckoutStep('seat-selection');
    setError('Your reservation lock has expired. The seats have been released.');
    if (selectedShow) {
      fetchSeats(selectedShow.id, true);
    }
  };

  const fetchShows = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/shows');
      if (!res.ok) throw new Error('Failed to load shows.');
      const data = await res.json();
      setShows(data);
    } catch (err: any) {
      setError(err.message || 'Something went wrong fetching shows.');
    } finally {
      setLoading(false);
    }
  };

  const fetchSeats = async (showId: string, showSpinner = true) => {
    if (showSpinner) setLoading(true);
    try {
      const res = await fetch(`/api/shows/${showId}/seats`);
      if (!res.ok) throw new Error('Failed to load seats for this show.');
      const data = await res.json();
      setSeats(data);
    } catch (err: any) {
      setError(err.message || 'Something went wrong loading seat layout.');
    } finally {
      if (showSpinner) setLoading(false);
    }
  };

  const handleSelectShow = (show: Show) => {
    setSelectedShow(show);
    setSelectedSeats([]);
    setError(null);
    setCheckoutStep('seat-selection');
    fetchSeats(show.id);
  };

  const handleSeatClick = (seat: Seat) => {
    if (seat.state !== 'AVAILABLE') return; // Cannot select locked or booked

    setSelectedSeats(prev => {
      if (prev.includes(seat.id)) {
        return prev.filter(id => id !== seat.id);
      } else {
        return [...prev, seat.id];
      }
    });
  };

  // 1. Create Reservation / Lock Seats
  const handleReserveSeats = async () => {
    if (selectedSeats.length === 0 || !selectedShow) return;
    
    setActionLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          showId: selectedShow.id,
          seatIds: selectedSeats,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to lock seats.');

      setActiveBooking(data);
      // Reset payment form fields
      setCardName('');
      setCardNumber('');
      setCardExpiry('');
      setCardCvv('');
      setCheckoutStep('checkout');
    } catch (err: any) {
      setError(err.message || 'Seat lock failed.');
      // Refresh seat layout as someone else might have locked them
      if (selectedShow) {
        fetchSeats(selectedShow.id, false);
      }
    } finally {
      setActionLoading(false);
    }
  };

  // 2. Confirm Booking (Payment simulation)
  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBooking) return;

    setActionLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/bookings/${activeBooking.id}/confirm`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to confirm booking.');

      setActiveBooking(data);
      setCheckoutStep('ticket');
    } catch (err: any) {
      setError(err.message || 'Failed to confirm booking.');
    } finally {
      setActionLoading(false);
    }
  };

  // 3. Cancel Booking / Release Lock
  const handleCancelBooking = async () => {
    if (!activeBooking) return;

    setActionLoading(true);
    try {
      await fetch(`/api/bookings/${activeBooking.id}/cancel`, {
        method: 'POST',
      });
      setActiveBooking(null);
      setSelectedSeats([]);
      setCheckoutStep('seat-selection');
      setError('Reservation cancelled successfully. Your seats are now available.');
      if (selectedShow) {
        fetchSeats(selectedShow.id, true);
      }
    } catch (err: any) {
      console.error('Cancellation error:', err);
      // Force return back anyway
      setActiveBooking(null);
      setSelectedSeats([]);
      setCheckoutStep('seat-selection');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReturnToShows = () => {
    setSelectedShow(null);
    setSelectedSeats([]);
    setSeats([]);
    setError(null);
    setCheckoutStep('show-selection');
  };

  // Group seats by row (A, B, C...) for rendering
  const getSeatsByRow = () => {
    const rows: Record<string, Seat[]> = {};
    seats.forEach(seat => {
      if (!rows[seat.row]) {
        rows[seat.row] = [];
      }
      rows[seat.row].push(seat);
    });
    
    // Sort seats in each row by number ascending
    Object.keys(rows).forEach(rowKey => {
      rows[rowKey].sort((a, b) => a.number - b.number);
    });
    
    return rows;
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length > 0) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px 16px', position: 'relative' }}>
      
      {/* Real-time Toast Alert Overlay */}
      {toastNotification && (
        <div 
          className="glass-panel" 
          style={{
            position: 'fixed',
            top: '24px',
            right: '24px',
            zIndex: 1000,
            width: '320px',
            borderLeft: `4px solid ${
              toastNotification.routingKey === 'booking.confirmed' 
                ? 'var(--success)' 
                : toastNotification.routingKey === 'booking.created' 
                  ? 'var(--warning)' 
                  : 'var(--error)'
            }`,
            boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
            animation: 'slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
            padding: '16px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '12px',
            background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(9, 15, 30, 0.98) 100%)',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            borderRight: '1px solid rgba(255, 255, 255, 0.04)',
            borderBottom: '1px solid rgba(255, 255, 255, 0.04)'
          }}
        >
          <div style={{ flexGrow: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <span style={{ 
                fontSize: '11px', 
                fontWeight: '800', 
                color: toastNotification.routingKey === 'booking.confirmed' ? 'var(--success)' : toastNotification.routingKey === 'booking.created' ? 'var(--warning)' : 'var(--error)', 
                textTransform: 'uppercase', 
                letterSpacing: '0.05em',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}>
                {toastNotification.routingKey === 'booking.confirmed' && <CheckCircle2 size={12} />}
                {toastNotification.routingKey === 'booking.created' && <Lock size={12} />}
                {toastNotification.routingKey === 'booking.cancelled' && <AlertCircle size={12} />}
                <span>
                  {toastNotification.routingKey === 'booking.confirmed' ? 'Booking Confirmed' : toastNotification.routingKey === 'booking.created' ? 'Seats Reserved' : 'Seats Released'}
                </span>
              </span>
              <button 
                style={{ background: 'none', border: 'none', color: 'var(--text-dark)', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold', padding: '0 4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }} 
                onClick={() => setToastNotification(null)}
              >
                &times;
              </button>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-primary)', margin: 0, fontWeight: '500', lineHeight: '1.4' }}>
              {toastNotification.routingKey === 'booking.confirmed' && `Successfully booked ${toastNotification.seatIds.join(', ')} for ${toastNotification.movieTitle}.`}
              {toastNotification.routingKey === 'booking.created' && `Seats ${toastNotification.seatIds.join(', ')} locked for ${toastNotification.movieTitle}.`}
              {toastNotification.routingKey === 'booking.cancelled' && `Seats ${toastNotification.seatIds.join(', ')} released for ${toastNotification.movieTitle}.`}
            </p>
            <span style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '8px', display: 'block' }}>
              Just now • CinePass MQ
            </span>
          </div>
        </div>
      )}
      
      {/* Header Bar */}
      <header className="glass-panel" style={{ padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }} onClick={handleReturnToShows}>
          <div style={{ background: 'var(--primary)', padding: '10px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Ticket size={24} color="#fff" />
          </div>
          <div>
            <h1 style={{ fontSize: '20px', fontWeight: '800', lineHeight: 1 }}>CINE<span style={{ color: 'var(--secondary)' }}>PASS</span></h1>
            <span style={{ fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Ticket Booking</span>
          </div>
        </div>
        
        {/* Navigation Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-muted)' }}>
          <span style={{ color: checkoutStep === 'show-selection' ? 'var(--secondary)' : 'inherit', fontWeight: checkoutStep === 'show-selection' ? '600' : 'normal' }}>Shows</span>
          <span>&gt;</span>
          <span style={{ color: checkoutStep === 'seat-selection' ? 'var(--secondary)' : 'inherit', fontWeight: checkoutStep === 'seat-selection' ? '600' : 'normal' }}>Seats</span>
          <span>&gt;</span>
          <span style={{ color: checkoutStep === 'checkout' ? 'var(--secondary)' : 'inherit', fontWeight: checkoutStep === 'checkout' ? '600' : 'normal' }}>Checkout</span>
        </div>
      </header>

      {/* Dynamic Error Alert Banner */}
      {error && (
        <div className="glass-panel" style={{ borderLeft: '4px solid var(--error)', padding: '16px 20px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(239, 68, 68, 0.08)' }}>
          <AlertCircle color="var(--error)" size={20} style={{ flexShrink: 0 }} />
          <span style={{ fontSize: '14px', fontWeight: '500' }}>{error}</span>
          <button style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '13px' }} onClick={() => setError(null)}>Dismiss</button>
        </div>
      )}

      {/* Main Layout Content */}
      <main>
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '300px', gap: '16px' }}>
            <div className="spinner"></div>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Synchronizing seating database...</p>
          </div>
        ) : (
          <>
            {/* STEP 1: SHOW SELECTION */}
            {checkoutStep === 'show-selection' && (
              <div style={{ display: 'grid', gridTemplateColumns: globalNotifications.length > 0 ? '1fr 320px' : '1fr', gap: '32px', alignItems: 'start' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <div>
                      <h2 style={{ fontSize: '24px', fontWeight: '800' }}>NOW SHOWING</h2>
                      <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Select a movie to pick your premium seats</p>
                    </div>
                    <button onClick={fetchShows} className="glass-panel-interactive" style={{ background: 'transparent', border: '1px solid var(--border-glass)', color: '#fff', padding: '8px 16px', borderRadius: '10px', fontSize: '13px', cursor: 'pointer' }}>
                      Refresh List
                    </button>
                  </div>

                  <div className="shows-grid">
                    {shows.map((show) => (
                      <div 
                        key={show.id} 
                        className="glass-panel glass-panel-interactive" 
                        style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
                      >
                        {/* Movie Image Header */}
                        <div style={{ position: 'relative', height: '180px', width: '100%', overflow: 'hidden' }}>
                          <img 
                            src={show.moviePosterUrl || 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?q=80&w=300&auto=format&fit=crop'} 
                            alt={show.movieTitle}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '70px', background: 'linear-gradient(to top, var(--bg-dark), transparent)' }}></div>
                        </div>

                        {/* Movie Info */}
                        <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flexGrow: 1, gap: '12px' }}>
                          <div>
                            <h3 style={{ fontSize: '18px', fontWeight: '700', lineHeight: 1.2 }}>{show.movieTitle}</h3>
                          </div>
                          
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: 'var(--text-muted)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <Tv size={14} color="var(--secondary)" />
                              <span>{show.screen}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <Clock size={14} color="var(--primary)" />
                              <span>Timing: <strong style={{ color: '#fff' }}>{show.time}</strong></span>
                            </div>
                          </div>

                          <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                            <div>
                              <span style={{ fontSize: '10px', textTransform: 'uppercase', color: 'var(--text-dark)', display: 'block' }}>Tickets from</span>
                              <span style={{ fontSize: '16px', fontWeight: '700', color: 'var(--secondary)' }}>${show.priceMatrix.STANDARD.toFixed(2)}</span>
                            </div>
                            <button 
                              onClick={() => handleSelectShow(show)}
                              style={{ 
                                background: 'linear-gradient(135deg, var(--primary) 0%, #a78bfa 100%)', 
                                border: 'none', 
                                color: '#fff', 
                                padding: '10px 16px', 
                                borderRadius: '10px', 
                                fontSize: '13px', 
                                fontWeight: '600', 
                                cursor: 'pointer',
                                boxShadow: '0 4px 15px rgba(139, 92, 246, 0.3)'
                              }}
                            >
                              Book Seats
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Live Activity Feed Column */}
                {globalNotifications.length > 0 && (
                  <aside className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', height: 'fit-content' }}>
                    <div>
                      <h3 style={{ fontSize: '14px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px', color: '#fff', letterSpacing: '0.05em' }}>
                        <Sparkles size={14} color="var(--secondary)" />
                        <span>LIVE BOOKING FEED</span>
                      </h3>
                      <p style={{ color: 'var(--text-muted)', fontSize: '11px', marginTop: '2px' }}>Real-time updates via CinePass MQ</p>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '420px', overflowY: 'auto', paddingRight: '4px' }}>
                      {globalNotifications.map((notif, idx) => (
                        <div 
                          key={idx} 
                          style={{ 
                            padding: '10px 12px', 
                            borderRadius: '10px', 
                            background: 'rgba(255, 255, 255, 0.02)', 
                            borderLeft: `3px solid ${
                              notif.routingKey === 'booking.confirmed' 
                                ? 'var(--success)' 
                                : notif.routingKey === 'booking.created' 
                                  ? 'var(--warning)' 
                                  : 'var(--error)'
                            }`, 
                            fontSize: '12px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '4px',
                            borderTop: '1px solid rgba(255,255,255,0.02)',
                            borderRight: '1px solid rgba(255,255,255,0.01)'
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ 
                              fontSize: '9px', 
                              fontWeight: '800', 
                              color: notif.routingKey === 'booking.confirmed' ? 'var(--success)' : notif.routingKey === 'booking.created' ? 'var(--warning)' : 'var(--error)',
                              textTransform: 'uppercase'
                            }}>
                              {notif.routingKey === 'booking.confirmed' ? 'Booked' : notif.routingKey === 'booking.created' ? 'Locked' : 'Released'}
                            </span>
                            <span style={{ fontSize: '9px', color: 'var(--text-dark)' }}>
                              {new Date(notif.confirmedAt || notif.createdAt || notif.cancelledAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                            </span>
                          </div>
                          <p style={{ margin: 0, fontWeight: '600', color: '#fff' }}>{notif.movieTitle}</p>
                          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '11px' }}>
                            Seats: <span style={{ color: 'var(--text-primary)', fontWeight: '500' }}>{notif.seatIds.join(', ')}</span>
                          </p>
                        </div>
                      ))}
                    </div>
                  </aside>
                )}
              </div>
            )}

            {/* STEP 2: SEAT SELECTION */}
            {checkoutStep === 'seat-selection' && selectedShow && (
              <div>
                {/* Back Button */}
                <button 
                  onClick={handleReturnToShows} 
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '14px', marginBottom: '20px', padding: '4px 0' }}
                >
                  <ArrowLeft size={16} />
                  <span>Back to Movies</span>
                </button>

                {/* Show Details Banner */}
                <div className="glass-panel" style={{ padding: '20px', marginBottom: '32px', display: 'flex', flexWrap: 'wrap', gap: '24px', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '50px', height: '50px', borderRadius: '8px', overflow: 'hidden', flexShrink: 0 }}>
                      <img src={selectedShow.moviePosterUrl} alt={selectedShow.movieTitle} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                    <div>
                      <h2 style={{ fontSize: '18px', fontWeight: '700' }}>{selectedShow.movieTitle}</h2>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{selectedShow.screen}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '20px', flexGrow: 1, justifyContent: 'flex-start', borderLeft: '1px solid rgba(255,255,255,0.08)', paddingLeft: '24px' }}>
                    <div>
                      <span style={{ display: 'block', fontSize: '10px', textTransform: 'uppercase', color: 'var(--text-dark)' }}>Show Time</span>
                      <strong style={{ fontSize: '14px', color: 'var(--text-primary)' }}>{selectedShow.time}</strong>
                    </div>
                    <div>
                      <span style={{ display: 'block', fontSize: '10px', textTransform: 'uppercase', color: 'var(--text-dark)' }}>Pricing Categories</span>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        Std: <span style={{ color: 'var(--secondary)' }}>${selectedShow.priceMatrix.STANDARD}</span> | 
                        Prem: <span style={{ color: 'var(--primary)' }}>${selectedShow.priceMatrix.PREMIUM}</span> | 
                        VIP: <span style={{ color: '#fff' }}>${selectedShow.priceMatrix.VIP}</span>
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '32px', alignItems: 'start' }}>
                  
                  {/* Seat Grid Layout Column */}
                  <div className="glass-panel" style={{ padding: '40px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    
                    {/* Screen Curve */}
                    <div className="cinema-screen-container">
                      <div className="cinema-screen"></div>
                      <span className="screen-text">Cinema Screen</span>
                    </div>

                    {/* Seat Map */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%', maxWidth: '500px' }}>
                      {Object.entries(getSeatsByRow()).map(([rowKey, rowSeats]) => (
                        <div key={rowKey} style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
                          
                          {/* Row Letter Left */}
                          <span style={{ width: '20px', textAlign: 'center', fontSize: '12px', fontWeight: 'bold', color: 'var(--text-dark)' }}>
                            {rowKey}
                          </span>
                          
                          {/* Seat row list */}
                          <div style={{ display: 'flex', gap: '6px' }}>
                            {rowSeats.map(seat => {
                              const isSelected = selectedSeats.includes(seat.id);
                              
                              let seatClass = '';
                              if (isSelected) seatClass = 'state-selected';
                              else if (seat.state === 'LOCKED') seatClass = 'state-locked';
                              else if (seat.state === 'BOOKED') seatClass = 'state-booked';

                              return (
                                <button
                                  key={seat.id}
                                  className={`seat-btn ${seatClass}`}
                                  disabled={seat.state !== 'AVAILABLE'}
                                  onClick={() => handleSeatClick(seat)}
                                  title={`${seat.id} (${seat.category}): $${seat.price}`}
                                >
                                  {seat.state === 'LOCKED' ? <Lock size={10} /> : seat.number}
                                </button>
                              );
                            })}
                          </div>

                          {/* Row Letter Right */}
                          <span style={{ width: '20px', textAlign: 'center', fontSize: '12px', fontWeight: 'bold', color: 'var(--text-dark)' }}>
                            {rowKey}
                          </span>

                        </div>
                      ))}
                    </div>

                    {/* Separator / Spacer */}
                    <div style={{ width: '100%', height: '1px', background: 'rgba(255,255,255,0.06)', margin: '30px 0 20px 0' }}></div>

                    {/* Legend Panels */}
                    <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', justifyContent: 'center', fontSize: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{ width: '16px', height: '16px', borderRadius: '4px', border: '1px solid var(--color-available-border)' }}></div>
                        <span style={{ color: 'var(--text-muted)' }}>Available</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{ width: '16px', height: '16px', borderRadius: '4px', background: 'var(--secondary)' }}></div>
                        <span style={{ color: 'var(--text-muted)' }}>Selected</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{ width: '16px', height: '16px', borderRadius: '4px', border: '1.5px solid var(--color-locked)', background: 'rgba(245, 158, 11, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Lock size={8} color="var(--color-locked)" />
                        </div>
                        <span style={{ color: 'var(--text-muted)' }}>Locked (Temp Hold)</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{ width: '16px', height: '16px', borderRadius: '4px', border: '1px solid rgba(51, 65, 85, 0.8)', background: 'rgba(51, 65, 85, 0.4)' }}></div>
                        <span style={{ color: 'var(--text-muted)' }}>Booked</span>
                      </div>
                    </div>

                  </div>

                  {/* Booking Drawer Sidebar */}
                  <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <h3 style={{ fontSize: '18px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Armchair size={18} color="var(--secondary)" />
                      <span>Reservation Detail</span>
                    </h3>

                    <div>
                      <span style={{ fontSize: '12px', color: 'var(--text-dark)', textTransform: 'uppercase', display: 'block' }}>Selected Seats</span>
                      {selectedSeats.length > 0 ? (
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '6px' }}>
                          {selectedSeats.map(seatId => {
                            const seatObj = seats.find(s => s.id === seatId);
                            const categoryColor = seatObj?.category === 'VIP' ? 'var(--primary)' : (seatObj?.category === 'PREMIUM' ? 'var(--secondary)' : '#fff');
                            return (
                              <span 
                                key={seatId} 
                                style={{ 
                                  background: 'rgba(255,255,255,0.05)', 
                                  border: `1px solid ${categoryColor}`, 
                                  padding: '4px 10px', 
                                  borderRadius: '6px', 
                                  fontSize: '13px', 
                                  fontWeight: '600'
                                }}
                              >
                                {seatId}
                              </span>
                            );
                          })}
                        </div>
                      ) : (
                        <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontStyle: 'italic', display: 'block', marginTop: '4px' }}>No seats selected. Click on the map.</span>
                      )}
                    </div>

                    <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '12px', padding: '16px', border: '1px solid rgba(255,255,255,0.03)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px', color: 'var(--text-muted)' }}>
                        <span>Seats Reserved:</span>
                        <span>{selectedSeats.length}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '8px', fontWeight: '700' }}>
                        <span>Total Price:</span>
                        <span style={{ color: 'var(--secondary)', fontSize: '18px' }}>
                          ${selectedSeats.reduce((sum, seatId) => sum + (seats.find(s => s.id === seatId)?.price || 0), 0).toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <button
                      disabled={selectedSeats.length === 0 || actionLoading}
                      onClick={handleReserveSeats}
                      style={{
                        background: 'linear-gradient(135deg, var(--secondary) 0%, var(--primary) 100%)',
                        border: 'none',
                        color: '#fff',
                        padding: '14px',
                        borderRadius: '12px',
                        fontSize: '14px',
                        fontWeight: '700',
                        cursor: selectedSeats.length === 0 ? 'not-allowed' : 'pointer',
                        opacity: selectedSeats.length === 0 ? 0.5 : 1,
                        boxShadow: selectedSeats.length > 0 ? '0 6px 20px rgba(6, 182, 212, 0.3)' : 'none',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        transition: 'transform 0.2s'
                      }}
                      className={selectedSeats.length > 0 ? 'glow-on-hover' : ''}
                    >
                      {actionLoading ? (
                        <>
                          <div className="spinner" style={{ width: '16px', height: '16px', borderTopColor: '#fff', borderWidth: '2px' }}></div>
                          <span>Acquiring Lock...</span>
                        </>
                      ) : (
                        <>
                          <Lock size={16} />
                          <span>Reserve & Lock Seats</span>
                        </>
                      )}
                    </button>
                    <span style={{ fontSize: '11px', color: 'var(--text-dark)', textAlign: 'center', display: 'block' }}>
                      Reserving holds your seats for 5 minutes.
                    </span>
                  </div>

                </div>
              </div>
            )}

            {/* STEP 3: CHECKOUT & LOCK countdown */}
            {checkoutStep === 'checkout' && activeBooking && selectedShow && (
              <div style={{ maxWidth: '650px', margin: '0 auto' }}>
                <div className="glass-panel" style={{ padding: '32px' }}>
                  
                  {/* Timer Display */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', marginBottom: '24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-locked)' }}>
                      <Hourglass size={18} className={timeLeft < 60 ? 'timer-pulse-red' : ''} />
                      <span style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: '600' }}>Lock Expiration Timer</span>
                    </div>
                    <div 
                      className={`glow-text-primary ${timeLeft < 60 ? 'timer-pulse-red' : ''}`}
                      style={{ fontSize: '48px', fontWeight: '800', fontFamily: 'monospace', color: timeLeft < 60 ? 'var(--error)' : 'var(--text-primary)' }}
                    >
                      {formatTimer(timeLeft)}
                    </div>
                    <p style={{ fontSize: '13px', color: 'var(--text-dark)', textAlign: 'center' }}>
                      Do not refresh this page. Your selected seats are securely locked from double-booking.
                    </p>
                  </div>

                  {/* Summary Block */}
                  <div style={{ background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.04)', borderRadius: '12px', padding: '20px', marginBottom: '28px' }}>
                    <h4 style={{ fontSize: '14px', color: 'var(--text-dark)', textTransform: 'uppercase', marginBottom: '10px' }}>Booking Summary</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: 'var(--text-muted)' }}>Movie:</span>
                        <span style={{ fontWeight: '600' }}>{selectedShow.movieTitle}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: 'var(--text-muted)' }}>Screen & Time:</span>
                        <span>{selectedShow.screen} @ {selectedShow.time}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: 'var(--text-muted)' }}>Locked Seats:</span>
                        <span style={{ fontWeight: '600', color: 'var(--secondary)' }}>{activeBooking.seatIds.join(', ')}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '10px', marginTop: '4px', fontSize: '16px', fontWeight: '700' }}>
                        <span>Total Due:</span>
                        <span style={{ color: 'var(--secondary)' }}>${activeBooking.totalAmount.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Credit Card Simulation Form */}
                  <form onSubmit={handleConfirmBooking} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <h4 style={{ fontSize: '14px', color: 'var(--text-muted)', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <CreditCard size={16} />
                      <span>Simulated Secure Payment</span>
                    </h4>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Cardholder Name</label>
                      <input 
                        type="text" 
                        required
                        placeholder="John Doe" 
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value)}
                        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-glass)', borderRadius: '8px', padding: '12px', color: '#fff', fontSize: '14px', outline: 'none' }}
                      />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Card Number</label>
                      <input 
                        type="text" 
                        required
                        maxLength={19}
                        placeholder="4111 2222 3333 4444" 
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-glass)', borderRadius: '8px', padding: '12px', color: '#fff', fontSize: '14px', outline: 'none', fontFamily: 'monospace' }}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Expiration Date</label>
                        <input 
                          type="text" 
                          required
                          maxLength={5}
                          placeholder="MM/YY" 
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-glass)', borderRadius: '8px', padding: '12px', color: '#fff', fontSize: '14px', outline: 'none', textAlign: 'center' }}
                        />
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>CVV Code</label>
                        <input 
                          type="password" 
                          required
                          maxLength={3}
                          placeholder="***" 
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-glass)', borderRadius: '8px', padding: '12px', color: '#fff', fontSize: '14px', outline: 'none', textAlign: 'center' }}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '12px' }}>
                      <button
                        type="submit"
                        disabled={actionLoading}
                        style={{
                          background: 'linear-gradient(135deg, var(--success) 0%, #34d399 100%)',
                          border: 'none',
                          color: '#000',
                          padding: '14px',
                          borderRadius: '12px',
                          fontSize: '14px',
                          fontWeight: '800',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '8px',
                          boxShadow: '0 6px 20px rgba(16, 185, 129, 0.3)'
                        }}
                      >
                        {actionLoading ? (
                          <>
                            <div className="spinner" style={{ width: '16px', height: '16px', borderTopColor: '#000', borderWidth: '2px' }}></div>
                            <span>Processing Payment...</span>
                          </>
                        ) : (
                          <>
                            <ShieldCheck size={18} />
                            <span>Simulate Secure Payment</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleCancelBooking}
                        disabled={actionLoading}
                        style={{
                          background: 'transparent',
                          border: '1px solid var(--border-glass)',
                          color: 'var(--error)',
                          padding: '12px',
                          borderRadius: '12px',
                          fontSize: '13px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          textAlign: 'center'
                        }}
                      >
                        Cancel Reservation & Release Seats
                      </button>
                    </div>

                  </form>
                </div>
              </div>
            )}

            {/* STEP 4: DIGITAL TICKET / SUCCESS SCREEN */}
            {checkoutStep === 'ticket' && activeBooking && selectedShow && (
              <div style={{ maxWidth: '500px', margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px' }}>
                
                {/* Success Indicator */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                  <div className="success-checkmark-glow">
                    <CheckCircle2 size={32} color="#000" />
                  </div>
                  <h2 style={{ fontSize: '24px', fontWeight: '800', textAlign: 'center' }}>BOOKING CONFIRMED!</h2>
                  <p style={{ color: 'var(--text-muted)', fontSize: '14px', textAlign: 'center' }}>Enjoy your movie experience at CinePass</p>
                </div>

                {/* Physical Ticket Simulation Card */}
                <div 
                  className="glass-panel ticket-glow" 
                  style={{ 
                    width: '100%', 
                    borderRadius: '24px', 
                    overflow: 'hidden', 
                    border: '1.5px dashed rgba(139, 92, 246, 0.4)',
                    background: 'linear-gradient(180deg, rgba(20, 26, 51, 0.8) 0%, rgba(10, 12, 26, 0.9) 100%)' 
                  }}
                >
                  {/* Movie Banner Header */}
                  <div style={{ position: 'relative', height: '120px', width: '100%', overflow: 'hidden' }}>
                    <img src={selectedShow.moviePosterUrl} alt={selectedShow.movieTitle} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(180deg, transparent, rgba(10, 12, 26, 0.9))' }}></div>
                  </div>

                  {/* Ticket Information */}
                  <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div>
                      <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#fff' }}>{selectedShow.movieTitle}</h3>
                      <span style={{ fontSize: '13px', color: 'var(--secondary)', fontWeight: '600' }}>{selectedShow.screen}</span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', borderTop: '1px dashed rgba(255,255,255,0.08)', borderBottom: '1px dashed rgba(255,255,255,0.08)', padding: '16px 0' }}>
                      <div>
                        <span style={{ display: 'block', fontSize: '10px', textTransform: 'uppercase', color: 'var(--text-dark)' }}>Date</span>
                        <span style={{ fontSize: '13px', fontWeight: '600', color: '#fff', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Calendar size={12} color="var(--primary)" />
                          <span>June 16, 2026</span>
                        </span>
                      </div>
                      <div>
                        <span style={{ display: 'block', fontSize: '10px', textTransform: 'uppercase', color: 'var(--text-dark)' }}>Show Time</span>
                        <span style={{ fontSize: '13px', fontWeight: '600', color: '#fff', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Clock size={12} color="var(--primary)" />
                          <span>{selectedShow.time}</span>
                        </span>
                      </div>
                      <div>
                        <span style={{ display: 'block', fontSize: '10px', textTransform: 'uppercase', color: 'var(--text-dark)' }}>Seating</span>
                        <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--secondary)' }}>{activeBooking.seatIds.join(', ')}</span>
                      </div>
                      <div>
                        <span style={{ display: 'block', fontSize: '10px', textTransform: 'uppercase', color: 'var(--text-dark)' }}>Reference ID</span>
                        <span style={{ fontSize: '12px', fontWeight: '500', color: '#fff', fontFamily: 'monospace' }}>
                          {activeBooking.id.substring(0, 8).toUpperCase()}
                        </span>
                      </div>
                    </div>

                    {/* Barcode & Download Ticket Mocks */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', marginTop: '8px' }}>
                      {/* Barcode CSS implementation */}
                      <div 
                        style={{ 
                          width: '100%', 
                          height: '50px', 
                          background: '#fff', 
                          borderRadius: '6px', 
                          padding: '6px 12px', 
                          display: 'flex', 
                          justifyContent: 'center', 
                          alignItems: 'center' 
                        }}
                      >
                        {/* CSS Barcode Generator */}
                        <div style={{ display: 'flex', width: '100%', height: '100%', background: '#000', opacity: 0.85, maskImage: 'repeating-linear-gradient(to right, black 0px, black 1px, transparent 1px, transparent 3px, black 3px, black 5px, transparent 5px, transparent 7px)' }}></div>
                      </div>
                      <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'monospace', letterSpacing: '0.3em' }}>
                        *{activeBooking.id.substring(0, 13).toUpperCase()}*
                      </span>
                    </div>

                  </div>
                </div>

                {/* Return Dashboard Button */}
                <button
                  onClick={handleReturnToShows}
                  style={{
                    background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
                    border: 'none',
                    color: '#fff',
                    padding: '14px 28px',
                    borderRadius: '12px',
                    fontSize: '14px',
                    fontWeight: '700',
                    cursor: 'pointer',
                    boxShadow: '0 6px 20px rgba(139, 92, 246, 0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginTop: '8px'
                  }}
                >
                  <Sparkles size={16} />
                  <span>Book Another Movie</span>
                </button>

              </div>
            )}
          </>
        )}
      </main>

      {/* Decorative footer */}
      <footer style={{ marginTop: '60px', borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: '20px', textAlign: 'center', color: 'var(--text-dark)', fontSize: '12px' }}>
        <p>&copy; 2026 CinePass Inc. All rights reserved. Powered by Mutex transactional storage.</p>
      </footer>

    </div>
  );
}
