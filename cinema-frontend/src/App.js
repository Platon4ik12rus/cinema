import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import SeatsPage from './pages/SeatsPage';
import MoviePage from './pages/MoviePage';
import AdminPage from './pages/AdminPage';
import TicketPage from './pages/TicketPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/movie/:id" element={<MoviePage />} />
        <Route path="/seats/:sessionId" element={<SeatsPage />} />
        <Route path="/ticket/:orderId" element={<TicketPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
