import mongoose from "mongoose";

const transportAssignmentSchema = new mongoose.Schema({
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    routeName: { type: String, required: true, trim: true },
    vehicleNumber: { type: String, required: true, trim: true },
    pickupStop: { type: String, required: true, trim: true },
    dropoffStop: { type: String, required: true, trim: true },
    pickupTime: { type: String, required: true, trim: true },
    dropoffTime: { type: String, required: true, trim: true },
    status: {
        type: String,
        enum: ["SCHEDULED", "ON_THE_WAY", "PICKED_UP", "DROPPED_OFF", "DELAYED", "CANCELLED"],
        default: "SCHEDULED"
    },
    statusUpdatedAt: { type: Date, default: Date.now },
    estimatedArrival: { type: String, default: null, trim: true }
}, { timestamps: true });

transportAssignmentSchema.index({ schoolId:  1, studentId: 1 }, { unique: true });

export const TransportAssignment = mongoose.model("TransportAssignment", transportAssignmentSchema);
