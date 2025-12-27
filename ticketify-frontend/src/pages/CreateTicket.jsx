import { useEffect, useState } from 'react';
import { Container, Form, Button } from 'react-bootstrap';
import API from '../api/api';
import { useNavigate } from 'react-router-dom';

export default function CreateTicket() {
  const [buses, setBuses] = useState([]);
  const [form, setForm] = useState({ client_name:'', phone_number:'', depart_place:'', destination:'', seat_number:'', car_plate:'', driver_name:'', fare_cost:''});
  const navigate = useNavigate();

  useEffect(() => {
    API.get('/buses').then(res => setBuses(res.data.data));
  }, []);

  const handleChange = e => setForm({...form, [e.target.name]: e.target.value});

  const handleSubmit = e => {
    e.preventDefault();
    API.post('/tickets', form).then(res => {
      alert('Ticket Created!');
      navigate('/tickets');
    }).catch(err => alert(err.response.data.message));
  };

  return (
    <Container className="mt-4">
      <h2>Create Ticket</h2>
      <Form onSubmit={handleSubmit}>
        {['client_name','phone_number','depart_place','destination','driver_name','fare_cost'].map(f => (
          <Form.Group className="mb-3" key={f}>
            <Form.Label>{f.replace('_',' ').toUpperCase()}</Form.Label>
            <Form.Control name={f} value={form[f]} onChange={handleChange} required/>
          </Form.Group>
        ))}

        <Form.Group className="mb-3">
          <Form.Label>Bus</Form.Label>
          <Form.Select name="car_plate" value={form.car_plate} onChange={handleChange} required>
            <option value="">Select Bus</option>
            {buses.map(b => <option key={b._id} value={b.plate_number}>{b.plate_number} | {b.driver_name}</option>)}
          </Form.Select>
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Seat Number</Form.Label>
          <Form.Control type="number" name="seat_number" value={form.seat_number} onChange={handleChange} required min={1} max={45}/>
        </Form.Group>

        <Button type="submit">Create Ticket</Button>
      </Form>
    </Container>
  );
}
