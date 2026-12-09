import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './AuthContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Auth from './pages/Auth';
import Events from './pages/Events';
import Dashboard from './pages/Dashboard';
import CreateEvent from './pages/CreateEvent';
import Bookings from './pages/Bookings';
import './style.css';
function App() { return <AuthProvider><BrowserRouter><Layout><Routes><Route path="/" element={<Home/>}/><Route path="/login" element={<Auth mode="login"/>}/><Route path="/register" element={<Auth mode="register"/>}/><Route path="/events" element={<Events/>}/><Route path="/dashboard" element={<ProtectedRoute><Dashboard/></ProtectedRoute>}/><Route path="/create-event" element={<ProtectedRoute role="organizer"><CreateEvent/></ProtectedRoute>}/><Route path="/bookings" element={<ProtectedRoute role="participant"><Bookings/></ProtectedRoute>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes></Layout></BrowserRouter></AuthProvider>; }
ReactDOM.createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>);
