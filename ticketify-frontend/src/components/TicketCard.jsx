import { Card, Badge, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

export default function TicketCard({ ticket }) {
  return (
    <Card className="mb-3 shadow-sm">
      <Card.Body>
        <Card.Title>{ticket.client_name}</Card.Title>
        <Card.Subtitle className="mb-2 text-muted">
          {ticket.car_plate} — Seat {ticket.seat_number}
        </Card.Subtitle>
        <Card.Text>
          {ticket.depart_place} ➜ {ticket.destination} <br />
          Fare: {ticket.fare_cost} RWF
        </Card.Text>
        <Badge bg={ticket.status === 'paid' ? 'success' : 'warning'}>{ticket.status}</Badge>
        <div className="mt-2">
          <Link to={`/tickets/${ticket._id}`}>
            <Button size="sm" variant="outline-dark">View</Button>
          </Link>
        </div>
      </Card.Body>
    </Card>
  );
}
