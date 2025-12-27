import { useEffect, useState } from 'react';
import { Container, Table, Form, Button, Row, Col } from 'react-bootstrap';
import API from '../api/api';

export default function Buses() {
  const [buses, setBuses] = useState([]);
  const [form, setForm] = useState({ plate_number:'', driver_name:'', total_seats:45 });

  const fetchBuses = () => API.get('/buses').then(res => setBuses(res.data.data));
  useEffect(() => { fetchBuses(); }, []);

  const handleChange = e => setForm({...form, [e.target.name]: e.target.value});
  const handleSubmit = e => {
    e.preventDefault();
    API.post('/buses', form).then(res => {
      alert('Bus added!');
      setForm({ plate_number:'', driver_name:'', total_seats:45 });
      fetchBuses();
    }).catch(err => alert(err.response.data.message));
  };

  return (
    <Container fluid className="mt-4">
      <h2>Buses</h2>
      <Form onSubmit={handleSubmit} className="mb-4">
        <Row className="g-3">
          <Col xs={12} md={4}>
            <Form.Group>
              <Form.Label>Plate Number</Form.Label>
              <Form.Control name="plate_number" value={form.plate_number} onChange={handleChange} required/>
            </Form.Group>
          </Col>
          <Col xs={12} md={4}>
            <Form.Group>
              <Form.Label>Driver Name</Form.Label>
              <Form.Control name="driver_name" value={form.driver_name} onChange={handleChange} required/>
            </Form.Group>
          </Col>
          <Col xs={12} md={2}>
            <Form.Group>
              <Form.Label>Total Seats</Form.Label>
              <Form.Control type="number" name="total_seats" value={form.total_seats} onChange={handleChange}/>
            </Form.Group>
          </Col>
          <Col xs={12} md={2} className="d-flex align-items-end">
            <Button type="submit" className="w-100">Add Bus</Button>
          </Col>
        </Row>
      </Form>

      <Table striped bordered hover responsive="sm">
        <thead>
          <tr>
            <th>Plate</th>
            <th>Driver</th>
            <th>Total Seats</th>
            <th>Available Seats</th>
          </tr>
        </thead>
        <tbody>
          {buses.map(b => (
            <tr key={b._id}>
              <td>{b.plate_number}</td>
              <td>{b.driver_name}</td>
              <td>{b.total_seats}</td>
              <td>{b.available_seats.length}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </Container>
  );
}
