import mongoose from "mongoose";
 
const ScheduleSchema = new mongoose.Schema({
  flightNumber: { type: String, required: true },
  origin: { type: String, required: true },
  destination: { type: String, required: true },
  departureTime: { type: Date, required: true },
  arrivalTime: { type: Date, required: true },
  price: { type: Number, required: true },
  capacity: { type: Number, required: true },
  aircraft: { type: String, required: true },
});
 
export default mongoose.models.Schedule ||
  mongoose.model("Schedule", ScheduleSchema);