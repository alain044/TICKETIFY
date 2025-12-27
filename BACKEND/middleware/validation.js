
const validateTicket = (req, res, next) => {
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

  const errors = [];

  if (!client_name || client_name.trim().length < 2) {
    errors.push('Client name is required and must be at least 2 characters long');
  }

  if (!phone_number || !/^\d{10,15}$/.test(phone_number)) {
    errors.push('Valid phone number is required (10-15 digits)');
  }

  if (!depart_place || depart_place.trim().length < 2) {
    errors.push('Departure place is required');
  }

  if (!destination || destination.trim().length < 2) {
    errors.push('Destination is required');
  }

  if (!seat_number || seat_number < 1 || seat_number > 45) {
    errors.push('Seat number must be between 1 and 45');
  }

  if (!car_plate || car_plate.trim().length < 3) {
    errors.push('Car plate is required');
  }

  if (!driver_name || driver_name.trim().length<2) {
    errors.push('Driver name is required');
  }

  if (!fare_cost || fare_cost <= 0) {
    errors.push('Valid fare cost is required');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  next();
};

module.exports = {
  validateTicket
};

