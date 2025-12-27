import { useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import API from '../api/api';
import { Container, Card, Button } from 'react-bootstrap';

export default function TicketDetail() {
  const { id } = useParams();
  const navigate = useNavigate(); // to redirect after delete
  const [ticket, setTicket] = useState(null);
  const [processing, setProcessing] = useState(false);

  const payTicket = async () => {
    setProcessing(true);
    try {
      const res = await API.patch(`/tickets/${id}/pay`);
      setTicket(res.data.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to mark ticket as paid');
    } finally {
      setProcessing(false);
    }
  };

  const deleteTicket = async () => {
    if (!window.confirm('Are you sure you want to delete this ticket?')) return;

    setProcessing(true);
    try {
      const res = await API.delete(`/tickets/${id}`);
      alert(res.data.message);
      navigate('/dashboard'); // redirect to dashboard after delete
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete ticket');
    } finally {
      setProcessing(false);
    }
  };

  useEffect(() => {
    API.get(`/tickets/${id}`).then(res => setTicket(res.data.data));
  }, [id]);

  if (!ticket) return <Container className="mt-4">Loading...</Container>;

  return (
    <Container className="mt-4">
      <Card>
        <Card.Body>
          <Card.Title>Ticket {ticket.ticket_id}</Card.Title>
          <Card.Text>Client: {ticket.client_name}</Card.Text>
          <Card.Text>Phone: {ticket.phone_number}</Card.Text>
          <Card.Text>Bus: {ticket.car_plate} | Seat: {ticket.seat_number}</Card.Text>
          <Card.Text>Status: {ticket.status}</Card.Text>

          {/* Buttons */}
          {ticket.status === 'pending' && (
            <Button
              onClick={payTicket}
              disabled={processing}
              className="me-2"
            >
              {processing ? 'Processing...' : 'Mark as Paid'}
            </Button>
          )}
          <Button
            variant="danger"
            onClick={deleteTicket}
            disabled={processing}
          >
            {processing ? 'Processing...' : 'Delete'}
          </Button>
        </Card.Body>
      </Card>
    </Container>
  );
}
