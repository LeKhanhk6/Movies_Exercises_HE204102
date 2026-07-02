import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MovieListPage from './pages/MovieListPage';
import TicketBookingPage from './pages/TicketBookingPage';
import 'bootstrap/dist/css/bootstrap.min.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/movies" element={<MovieListPage />} />
        <Route path="/tickets/create" element={<TicketBookingPage />} />
        <Route path="*" element={<Navigate to="/movies" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;