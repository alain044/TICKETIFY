
const mongoose = require('mongoose');

const busSchema = new mongoose.Schema({
  plate_number: {
    type: String,
    required: true,
    unique: true,
    uppercase: true
  },
  driver_name: {
    type: String,
    required: true
  },
  total_seats: {
    type: Number,
    default: 45
  },
  available_seats: {
    type: [Number],
    default: Array.from({ length: 45 }, (_, i) => i + 1)
  },
  is_active: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// check if seat is available
busSchema.methods.isSeatAvailable = function(seatNumber) {
  return this.available_seats.includes(seatNumber);
};

// to reserve a seat
busSchema.methods.reserveSeat = function(seatNumber) {
  const seatIndex = this.available_seats.indexOf(seatNumber);
  if (seatIndex === -1) {
    throw new Error('Seat not available');
  }
  this.available_seats.splice(seatIndex, 1);
  return this.save();
};

// to release a seat
busSchema.methods.releaseSeat = function(seatNumber) {
  if (!this.available_seats.includes(seatNumber)) {
    this.available_seats.push(seatNumber);
    this.available_seats.sort((a, b) => a - b);
    return this.save();
  }
  return this;
};

module.exports = mongoose.model('Bus', busSchema);

