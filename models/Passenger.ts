import mongoose from "mongoose";

const PassengerSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,

  email: {
    type: String,
    unique: true,
  },

  phone: String,

  passportNumber: String,
});

export default mongoose.models.Passenger ||
  mongoose.model("Passenger", PassengerSchema);