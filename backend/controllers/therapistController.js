import Therapist from '../models/Therapist.js';
import Appointment from '../models/Appointment.js';

export const getTherapists = async (req, res, next) => {
  try {
    const therapists = await Therapist.find({});
    res.json({ success: true, count: therapists.length, data: therapists });
  } catch (error) {
    next(error);
  }
};

export const bookAppointment = async (req, res, next) => {
  try {
    const { therapistId, date, time, type, notes } = req.body;
    
    if (!therapistId || !date || !time) {
      return res.status(400).json({ success: false, error: 'Therapist ID, date, and time are required.' });
    }

    const therapist = await Therapist.findById(therapistId);
    if (!therapist) {
      return res.status(404).json({ success: false, error: 'Therapist not found.' });
    }

    const appointment = await Appointment.create({
      user: req.userId,
      therapist: therapist._id,
      date,
      time,
      type: type || 'individual',
      notes,
      status: 'confirmed'
    });

    res.status(201).json({ success: true, data: appointment, message: `Appointment confirmed with ${therapist.name}` });
  } catch (error) {
    next(error);
  }
};
