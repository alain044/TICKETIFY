import { Card, Button } from 'react-bootstrap';

export default function BusCard({ bus, onViewSeats }) {
  return (
    <Card className="mb-3 shadow-sm">
      <Card.Body>
        <Card.Title>{bus.plate_number}</Card.Title>
        <Card.Subtitle className="mb-2 text-muted">Driver: {bus.driver_name}</Card.Subtitle>
        <Card.Text>
          Total Seats: {bus.total_seats} <br />
          Available: {bus.available_seats.length}
        </Card.Text>
        {onViewSeats && (
          <Button variant="primary" size="sm" onClick={() => onViewSeats(bus.plate_number)}>
            View Seats
          </Button>
        )}
      </Card.Body>
    </Card>
  );
}
