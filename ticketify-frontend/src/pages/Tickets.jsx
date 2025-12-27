import { useEffect, useState } from 'react';
import API from '../api/api';
import { Container, Table, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

export default function Tickets() {
  const [tickets, setTickets] = useState([]);

  useEffect(() => {
    API.get('/tickets').then(res => setTickets(res.data.data));
  }, []);

  return (
    <Container className="mt-4">
      <h2>Tickets</h2>
      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>ID</th>
            <th>Client</th>
            <th>Seat</th>
            <th>Bus</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map(t => (
            <tr key={t._id}>
              <td>{t.ticket_id}</td>
              <td>{t.client_name}</td>
              <td>{t.seat_number}</td>
              <td>{t.car_plate}</td>
              <td>{t.status}</td>
              <td>
                <Link to={`/tickets/${t._id}`}>
                  <Button size="sm">View</Button>
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </Container>
  );
}
