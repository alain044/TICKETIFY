const express = require('express');
const router = express.Router();
const Ticket = require('../models/Ticket');
const Bus = require('../models/Bus');
const { validateTicket } = require('../middleware/validation');

// Create a new ticket
router.post('/tickets', validateTicket, async (req, res) => {
  try {
    const {
      client_name,
      phone_number,
      depart_place,
      destination,
      seat_number,
      car_plate,
      driver_name,
      fare_cost
    } = req.body;

    // Check if seat is available for the specified bus
    const bus = await Bus.findOne({ plate_number: car_plate });
    
    if (!bus) {
      return res.status(404).json({
        success: false,
        message: 'Bus not found with the provided plate number'
      });
    }

    if (!bus.isSeatAvailable(seat_number)) {
      return res.status(400).json({
        success: false,
        message: `Seat ${seat_number} is not available on bus ${car_plate}`
      });
    }

    // Create ticket
    const ticket = new Ticket({
      client_name,
      phone_number,
      depart_place,
      destination,
      seat_number,
      car_plate,
      driver_name,
      fare_cost,
      bus: bus._id
    });

    await ticket.save();

    res.status(201).json({
      success: true,
      message: 'Ticket created successfully',
      data: ticket
    });

  } catch (error) {
    console.error('Error creating ticket:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

// Get all tickets
router.get('/tickets', async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (status) query.status = status;

    const tickets = await Ticket.find(query)
      .populate('bus', 'plate_number driver_name available_seats')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Ticket.countDocuments(query);

    res.json({
      success: true,
      data: tickets,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching tickets:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get ticket by ID
router.get('/tickets/:id', async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id).populate('bus');
    
    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      });
    }

    res.json({
      success: true,
      data: ticket
    });
  } catch (error) {
    console.error('Error fetching ticket:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Update ticket payment status
router.patch('/tickets/:id/pay', async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id).populate('bus');
    
    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      });
    }

    if (ticket.status === 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Ticket is already paid'
      });
    }

    // Reserve the seat when payment is confirmed
    const bus = await Bus.findById(ticket.bus._id);
    await bus.reserveSeat(ticket.seat_number);

    // Update ticket status to paid
    ticket.status = 'paid';
    await ticket.save();

    res.json({
      success: true,
      message: 'Payment confirmed successfully',
      data: ticket
    });
  } catch (error) {
    console.error('Error processing payment:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

// Get available seats for a bus
router.get('/buses/:plateNumber/seats', async (req, res) => {
  try {
    const bus = await Bus.findOne({ plate_number: req.params.plateNumber });
    
    if (!bus) {
      return res.status(404).json({
        success: false,
        message: 'Bus not found'
      });
    }

    res.json({
      success: true,
      data: {
        available_seats: bus.available_seats,
        total_seats: bus.total_seats,
        occupied_seats: bus.total_seats - bus.available_seats.length
      }
    });
  } catch (error) {
    console.error('Error fetching available seats:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Create a new bus
router.post('/buses', async (req, res) => {
  try {
    const { plate_number, driver_name, total_seats = 45 } = req.body;

    const existingBus = await Bus.findOne({ plate_number });
    if (existingBus) {
      return res.status(400).json({
        success: false,
        message: 'Bus with this plate number already exists'
      });
    }

    const bus = new Bus({
      plate_number: plate_number.toUpperCase(),
      driver_name,
      total_seats,
      available_seats: Array.from({ length: total_seats }, (_, i) => i + 1)
    });

    await bus.save();

    res.status(201).json({
      success: true,
      message: 'Bus created successfully',
      data: bus
    });
  } catch (error) {
    console.error('Error creating bus:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

// Get all buses
router.get('/buses', async (req, res) => {
  try {
    const buses = await Bus.find().sort({ createdAt: -1 });
    
    res.json({
      success: true,
      data: buses
    });
  } catch (error) {
    console.error('Error fetching buses:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get ticket statistics
router.get('/stats', async (req, res) => {
  try {
    const totalTickets = await Ticket.countDocuments();
    const paidTickets = await Ticket.countDocuments({ status: 'paid' });
    const pendingTickets = await Ticket.countDocuments({ status: 'pending' });
    const totalRevenue = await Ticket.aggregate([
      { $match: { status: 'paid' } },
      { $group: { _id: null, total: { $sum: '$fare_cost' } } }
    ]);

    res.json({
      success: true,
      data: {
        total_tickets: totalTickets,
        paid_tickets: paidTickets,
        pending_tickets: pendingTickets,
        total_revenue: totalRevenue[0]?.total || 0
      }
    });
  } catch (error) {
    console.error('Error fetching statistics:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Delete a ticket by ID
router.delete('/tickets/:id', async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      });
    }

    await Ticket.deleteOne({ _id: req.params.id });

    res.json({
      success: true,
      message: 'Ticket deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting ticket:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});



module.exports=router