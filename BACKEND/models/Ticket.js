
const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
  client_name: {
    type: String,
    required: true,
    trim: true
  },
  phone_number: {
    type: String,
    required: true,
    trim: true
  },
  depart_place: {
    type: String,
    required: true,
    trim: true
  },
  destination: {
    type: String,
    required: true,
    trim: true
  },
  seat_number: {
    type: Number,
    required: true,
    min: 1,
    max: 45
  },
  car_plate: {
    type: String,
    required: true,
    uppercase: true
  },
  driver_name: {
    type: String,
    required: true
  },
  fare_cost: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ['pending', 'paid'],
    default: 'pending'
  },
  ticket_id: {
    type: String,
    unique: true,
    required: true,
    default: () => `TKT-${Date.now().toString(36)}-${Math.random().toString(36).substr(2,5)}`.toUpperCase()
  },
  bus: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Bus'
  },
  payment_date: {
    type: Date
  }
}, {
  timestamps: true
});

//unique ticket ID before saving
ticketSchema.pre('save', async function(next) {
  if (!this.ticket_id) {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 5);
    this.ticket_id = `TKT-${timestamp}-${random}`.toUpperCase();
  }
  next();
});

// Update payment date when status changes(Hano urafata kbx)to paid
ticketSchema.pre('save', function(next) {
  if (this.isModified('status') && this.status === 'paid') {
    this.payment_date = new Date();
  }
  next();
});

module.exports = mongoose.model('Ticket', ticketSchema);

