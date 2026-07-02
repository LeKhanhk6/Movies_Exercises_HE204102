import React, { useState, useEffect } from 'react';
import { Container, Form, Button } from 'react-bootstrap';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:9999';

export default function TicketBookingPage() {
  const [searchParams] = useSearchParams();
  const movieId = searchParams.get('movie_id');

  const [showtimes, setShowtimes] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [users, setUsers] = useState([]);

  const [selectedUser, setSelectedUser] = useState('');
  const [selectedShowtimeId, setSelectedShowtimeId] = useState('');
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (movieId) {

      Promise.all([
        axios.get(`${API_URL}/showtimes?movieId=${movieId}`),
        axios.get(`${API_URL}/rooms`),
        axios.get(`${API_URL}/tickets`),
        axios.get(`${API_URL}/users`)
      ]).then(([resShowtimes, resRooms, resTickets, resUsers]) => {

        const sortedShowtimes = resShowtimes.data.sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
        setShowtimes(sortedShowtimes);
        setRooms(resRooms.data);
        setTickets(resTickets.data);
        setUsers(resUsers.data);
      });
    }
  }, [movieId]);

  const formatShowtime = (st) => {
    const d = new Date(st.startTime);
    const dateStr = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
    const timeStr = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    const roomName = rooms.find(r => r.id === st.roomId)?.roomName || 'Unknown Room';
    return `${dateStr} - ${timeStr} | ${roomName} | ${st.price.toLocaleString()} VND`;
  };

  const activeShowtime = showtimes.find(s => s.id === selectedShowtimeId);
  const activeRoom = activeShowtime ? rooms.find(r => r.id === activeShowtime.roomId) : null;

  const handleSeatClick = (seatId) => {
    setSelectedSeats(prev =>
      prev.includes(seatId) ? prev.filter(id => id !== seatId) : [...prev, seatId]
    );
  };

  const calculateTotalPrice = () => {
    if (!activeRoom || !activeShowtime) return 0;
    return selectedSeats.reduce((sum, seatId) => {
      const seat = activeRoom.seats.find(s => s.id === seatId);
      const price = seat?.type === 'VIP' ? activeShowtime.price * 1.2 : activeShowtime.price;
      return sum + price;
    }, 0);
  };

  const handleCreateTicket = async () => {
    if (!selectedUser || !selectedShowtimeId || selectedSeats.length === 0) {
      alert("Vui lòng chọn User, Showtime và ít nhất 1 Seat để tiếp tục!");
      return;
    }

    setIsCreating(true);
    try {
      const promises = selectedSeats.map(seatId => {
        const seat = activeRoom.seats.find(s => s.id === seatId);
        const price = seat?.type === 'VIP' ? activeShowtime.price * 1.2 : activeShowtime.price;

        return axios.post(`${API_URL}/tickets`, {
          showTimeId: activeShowtime.id,
          seatId: seatId,
          userId: selectedUser,
          price: price,
          status: "booked",
          bookedAt: new Date().toISOString(),
          paymentMethod: "cash"
        });
      });

      await Promise.all(promises);
      alert("Đặt vé thành công!");

      setSelectedSeats([]);
      const updatedTickets = await axios.get(`${API_URL}/tickets`);
      setTickets(updatedTickets.data);

    } catch (error) {
      console.error(error);
      alert("Có lỗi xảy ra khi tạo vé.");
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Container className="mt-4" style={{ maxWidth: '800px' }}>
      <h2>Create Ticket</h2>

      <Form.Group className="mb-4 d-flex align-items-center">
        <Form.Label className="me-3 mb-0 fw-bold">Select User:</Form.Label>
        <Form.Select 
          style={{ width: '250px' }} 
          value={selectedUser} 
          onChange={(e) => setSelectedUser(e.target.value)}
        >
          <option value="">-- Select User --</option>
          {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
        </Form.Select>
      </Form.Group>

      <h5 className="fw-bold">Select Showtime</h5>
      <div className="mb-4">
        {showtimes.map(st => {
          const isSelected = selectedShowtimeId === st.id;
          return (
            <div
              key={st.id}
              className={`p-3 mb-2 border rounded ${isSelected ? 'bg-danger text-white border-danger bg-opacity-25 text-dark' : 'bg-white'}`}
              style={{ cursor: 'pointer', transition: '0.2s' }}
              onClick={() => {
                setSelectedShowtimeId(st.id);
                setSelectedSeats([]); 
              }}
            >
              <Form.Check 
                type="radio"
                label={formatShowtime(st)}
                checked={isSelected}
                readOnly
                className={isSelected ? 'fw-bold' : ''}
              />
            </div>
          );
        })}
      </div>

      {activeRoom && (
        <div className="mb-4">
          <h5 className="fw-bold d-inline-block me-3">Select Seats</h5>
          <span className="me-3"><span style={{display:'inline-block', width:'15px', height:'15px', backgroundColor:'#ffc107', marginRight:'5px'}}></span>VIP</span>
          <span className="me-3"><span style={{display:'inline-block', width:'15px', height:'15px', backgroundColor:'#87CEEB', marginRight:'5px'}}></span>Normal</span>
          <span className="me-3"><span style={{display:'inline-block', width:'15px', height:'15px', backgroundColor:'#dc3545', marginRight:'5px'}}></span>Selected</span>
          <span><span style={{display:'inline-block', width:'15px', height:'15px', backgroundColor:'#adb5bd', marginRight:'5px'}}></span>Booked</span>
          
          <div className="mt-3">
            {activeRoom.seats.map(seat => {
              const isBooked = tickets.some(t => t.showTimeId === activeShowtime.id && t.seatId === seat.id && (t.status === 'booked' || t.status === 'paid'));
              const isSelected = selectedSeats.includes(seat.id);

              let bgColor = seat.type === 'VIP' ? '#ffc107' : '#87CEEB';
              if (isSelected) bgColor = '#dc3545';
              if (isBooked) bgColor = '#adb5bd';

              return (
                <Button
                  key={seat.id}
                  disabled={isBooked}
                  onClick={() => handleSeatClick(seat.id)}
                  style={{
                    backgroundColor: bgColor,
                    border: 'none',
                    color: isSelected || isBooked ? 'white' : 'black',
                    marginRight: '10px',
                    width: '50px',
                    fontWeight: 'bold'
                  }}
                  className="mb-2"
                >
                  {seat.id}
                </Button>
              );
            })}
          </div>
        </div>
      )}

      <h5 className="fw-bold mb-3">Total: {calculateTotalPrice().toLocaleString()} VND</h5>

      <Button 
        variant="danger" 
        onClick={handleCreateTicket} 
        disabled={isCreating}
      >
        {isCreating ? 'Creating...' : 'Create Ticket'}
      </Button>
    </Container>
  );
}