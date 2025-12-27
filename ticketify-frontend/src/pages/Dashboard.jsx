import { useEffect, useState } from 'react';
import API from '../api/api';
import {
  Container,
  Row,
  Col,
  Card,
  Badge,
  Table,
  Button
} from 'react-bootstrap';

export default function Dashboard() {
  const [stats, setStats] = useState({});
  const [tickets, setTickets] = useState([]);
  const [activeView, setActiveView] = useState(null); // total | paid | pending | revenue
  const [privilege, setPrivilege] = useState('read'); // read | update

  useEffect(() => {
    API.get('/stats').then(res => setStats(res.data.data));
    API.get('/tickets').then(res => setTickets(res.data.data));
    API.get('/me').then(res => setPrivilege(res.data.role));
  }, []);

  // Approve ticket (marks as paid)
  const approveTicket = (id) => {
    API.patch(`/tickets/${id}/pay`).then(res => {
      setTickets(prev =>
        prev.map(t => (t.id === id ? res.data.data : t))
      );
    });
  };

  // Filter tickets based on selected card
  const filteredTickets = () => {
    switch (activeView) {
      case 'total':
        return tickets;
      case 'paid':
        return tickets.filter(t => t.status === 'paid');
      case 'pending':
        return tickets.filter(t => t.status === 'pending');
      default:
        return [];
    }
  };

  const cards = [
    { key: 'total', label: 'TOTAL TICKETS', stat: 'total_tickets' },
    { key: 'paid', label: 'PAID TICKETS', stat: 'paid_tickets' },
    { key: 'pending', label: 'PENDING TICKETS', stat: 'pending_tickets' },
    { key: 'revenue', label: 'TOTAL REVENUE', stat: 'total_revenue' }
  ];

  return (
    <Container className="mt-4">
      <h2>Dashboard</h2>

      {/* Stat Cards */}
      <Row className="mt-3">
        {cards.map(card => (
          <Col md={3} sm={6} className="mb-3" key={card.key}>
            <Card
              bg={activeView === card.key ? 'primary' : 'info'}
              text="white"
              style={{ cursor: 'pointer' }}
              onClick={() => setActiveView(card.key)}
            >
              <Card.Body>
                <Card.Title>{card.label}</Card.Title>
                <Card.Text>{stats[card.stat]}</Card.Text>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Tickets Table */}
      {['total', 'paid', 'pending'].includes(activeView) && (
        <>
          <h4 className="mt-4">{activeView.toUpperCase()} TICKETS</h4>

          <Table striped bordered hover responsive className="mt-3">
            <thead>
              <tr>
                <th>Ticket ID</th>
                <th>Client</th>
                <th>Phone</th>
                <th>Bus / Seat</th>
                <th>Status</th>
                {activeView === 'pending' && privilege === 'update' && <th>Action</th>}
              </tr>
            </thead>

            <tbody>
              {filteredTickets().length === 0 && (
                <tr>
                  <td colSpan={activeView === 'pending' && privilege === 'update' ? 6 : 5} className="text-center text-muted">
                    No tickets found
                  </td>
                </tr>
              )}

              {filteredTickets().map(ticket => (
                <tr key={ticket.id}>
                  <td>{ticket.ticket_id}</td>
                  <td>{ticket.client_name}</td>
                  <td>{ticket.phone_number}</td>
                  <td>{ticket.car_plate} / {ticket.seat_number}</td>
                  <td>
                    <Badge bg={ticket.status === 'paid' ? 'success' : 'warning'}>
                      {ticket.status}
                    </Badge>
                  </td>
                  {activeView === 'pending' && privilege === 'update' && (
                    <td>
                      <Button
                        size="sm"
                        variant="success"
                        onClick={() => approveTicket(ticket.id)}
                      >
                        Approve
                      </Button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </Table>
        </>
      )}

      {/* Revenue View */}
      {activeView === 'revenue' && (
        <>
          <h4 className="mt-4">Revenue Summary</h4>
          <Card>
            <Card.Body>
              <h3>Total Revenue</h3>
              <p className="fs-4">{stats.total_revenue}</p>
            </Card.Body>
          </Card>
        </>
      )}
    </Container>
  );
}
