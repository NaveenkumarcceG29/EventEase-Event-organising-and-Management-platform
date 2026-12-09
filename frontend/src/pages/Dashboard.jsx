import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { CalendarDays, Plus, Ticket, Users } from 'lucide-react';
import { api, getError } from '../services';
import { useAuth } from '../AuthContext';
import EventCard from '../components/EventCard';

export default function Dashboard() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');
  const [deletingEventId, setDeletingEventId] = useState('');
  const [showingParticipantsFor, setShowingParticipantsFor] = useState('');
  const [participantsByEvent, setParticipantsByEvent] = useState({});
  const [loadingParticipantsFor, setLoadingParticipantsFor] = useState('');

  useEffect(() => {
    const url = user.role === 'organizer' ? '/events/mine' : '/bookings/mine';
    api.get(url)
      .then(response => user.role === 'organizer'
        ? setEvents(response.data.events)
        : setBookings(response.data.bookings))
      .catch(requestError => setError(getError(requestError)));
  }, [user]);

  const deleteEvent = async event => {
    if (!window.confirm(`Delete "${event.eventName}"?`)) return;
    setDeletingEventId(event._id);
    setError('');
    try {
      await api.delete(`/events/${event._id}`);
      setEvents(current => current.filter(item => item._id !== event._id));
    } catch (requestError) {
      setError(getError(requestError));
    } finally {
      setDeletingEventId('');
    }
  };

  const toggleParticipants = async event => {
    if (showingParticipantsFor === event._id) {
      setShowingParticipantsFor('');
      return;
    }

    setShowingParticipantsFor(event._id);
    setError('');
    if (Object.prototype.hasOwnProperty.call(participantsByEvent, event._id)) return;

    setLoadingParticipantsFor(event._id);
    try {
      const response = await api.get(`/bookings/event/${event._id}`);
      setParticipantsByEvent(current => ({ ...current, [event._id]: response.data.bookings }));
    } catch (requestError) {
      setError(getError(requestError));
    } finally {
      setLoadingParticipantsFor('');
    }
  };

  const organizer = user.role === 'organizer';

  return (
    <section className="page-section">
      <div className="dashboard-welcome">
        <div>
          <span className="eyebrow">YOUR DASHBOARD</span>
          <h1>Hello, {user.name.split(' ')[0]}!</h1>
          <p>{organizer ? 'Manage your events and see how many people have booked.' : 'Your next experience is just a booking away.'}</p>
          <span className="id-chip">{organizer ? 'Organizer ID' : 'Participant ID'}: {user.publicId}</span>
        </div>
        {organizer
          ? <Link className="button button-primary" to="/create-event"><Plus size={17} /> Create event</Link>
          : <Link className="button button-primary" to="/events">Explore events</Link>}
      </div>
      {error && <div className="notice error">{error}</div>}
      {organizer ? (
        <>
          <div className="stat-grid">
            <div className="stat-card"><CalendarDays /><span>Total events</span><strong>{events.length}</strong></div>
            <div className="stat-card"><Users /><span>Total seats</span><strong>{events.reduce((total, event) => total + event.totalSeats, 0)}</strong></div>
            <div className="stat-card"><Ticket /><span>Seats booked</span><strong>{events.reduce((total, event) => total + event.bookedSeats, 0)}</strong></div>
          </div>
          <div className="section-heading row-heading">
            <h2>Your events</h2>
            <Link className="text-link" to="/create-event">Add event <Plus size={15} /></Link>
          </div>
          {events.length ? (
            <div className="event-grid">
              {events.map(event => (
                <div className="organizer-event" key={event._id}>
                  <EventCard
                    event={event}
                    action={(
                      <>
                        <button className="button button-outline button-small" onClick={() => toggleParticipants(event)}>
                          {showingParticipantsFor === event._id ? 'Hide participants' : 'View participants'}
                        </button>
                        {event.bookedSeats === 0 && (
                          <button
                            className="button button-outline button-small"
                            disabled={deletingEventId === event._id}
                            onClick={() => deleteEvent(event)}
                          >
                            {deletingEventId === event._id ? 'Deleting...' : 'Delete event'}
                          </button>
                        )}
                      </>
                    )}
                  />
                  {showingParticipantsFor === event._id && (
                    <div className="participant-panel">
                      <h3>Participants and seats</h3>
                      {loadingParticipantsFor === event._id ? (
                        <p className="muted">Loading participants...</p>
                      ) : participantsByEvent[event._id]?.length ? (
                        <div className="participant-list">
                          {participantsByEvent[event._id].map(booking => (
                            <div className="participant-row" key={booking._id}>
                              <div className="booking-info">
                                <strong>{booking.participant.name}</strong>
                                <span>{booking.participant.participantId} · {booking.participant.email}</span>
                              </div>
                              <div className="seat-pill">Seat {booking.seatNumber}</div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="muted">No participants have booked this event yet.</p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <CalendarDays size={28} />
              <h3>No events created yet</h3>
              <p>Create your first event to get started.</p>
              <Link className="button button-primary" to="/create-event">Create event</Link>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="stat-grid">
            <div className="stat-card"><Ticket /><span>Your bookings</span><strong>{bookings.length}</strong></div>
          </div>
          <div className="section-heading"><h2>Recent bookings</h2></div>
          {bookings.length ? (
            <div className="booking-list">
              {bookings.map(booking => (
                <div className="booking-row" key={booking._id}>
                  <div className="booking-icon"><Ticket /></div>
                  <div className="booking-info">
                    <strong>{booking.event?.eventName || 'Event'}</strong>
                    <span>{booking.bookingId} · {booking.event?.venue}</span>
                  </div>
                  <div className="seat-pill">Seat {booking.seatNumber}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <Ticket size={28} />
              <h3>No bookings yet</h3>
              <p>Explore events and book your first seat.</p>
              <Link className="button button-primary" to="/events">Browse events</Link>
            </div>
          )}
        </>
      )}
    </section>
  );
}
