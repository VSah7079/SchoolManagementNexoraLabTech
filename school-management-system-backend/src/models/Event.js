import mongoose from "mongoose";

const eventSchema = new mongoose.Schema({
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    time: { type: String, required: true, trim: true },
    venue: { type: String, required: true, trim: true },
    type: { type: String, enum: ["ACADEMIC", "SPORTS", "HOLIDAY", "CULTURAL"], required: true },
    registrations: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    status: { type: String, enum: ["PUBLISHED", "CANCELLED"], default: "PUBLISHED" }
}, { timestamps: true });

eventSchema.index({ schoolId: 1, date: 1, status: 1 });

export const Event = mongoose.model("Event", eventSchema);
