import { Link, NavLink, useNavigate } from 'react-router-dom';
import { CalendarDays, LogOut, Menu, Ticket, UserRound } from 'lucide-react';
import { useAuth } from '../AuthContext';
export default function Layout({ children }) {
  const { user, logout } = useAuth(); const navigate = useNavigate();
  const signOut = async () => { await logout(); navigate('/'); };
  return <div className="app-shell"><header className="topbar"><Link className="brand" to="/"><span className="brand-icon"><CalendarDays size={21}/></span>Event_Ease</Link><nav className="nav-links"><NavLink to="/events">Explore events</NavLink>{user && <NavLink to="/dashboard">Dashboard</NavLink>}{user?.role === 'participant' && <NavLink to="/bookings">My bookings</NavLink>}{user?.role === 'organizer' && <NavLink to="/create-event">Create event</NavLink>}</nav><div className="nav-right">{user ? <><span className="user-chip"><UserRound size={15}/>{user.name}</span><button className="button button-light button-small" onClick={signOut}><LogOut size={15}/> Logout</button></> : <><Link className="login-link" to="/login">Login</Link><Link className="button button-primary button-small" to="/register">Get started</Link></>}</div></header><main>{children}</main><footer className="footer"><span>© 2026 Event_Ease</span><span>Discover · Register · Participate</span></footer></div>;
}
