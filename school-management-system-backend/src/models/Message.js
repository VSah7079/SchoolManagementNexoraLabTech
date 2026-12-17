import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: true },
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    recipientId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, trim: true, default: "" },
    fileUrl: { type: String, trim: true, default: "" },
    fileName: { type: String, trim: true, default: "" },
    status: { type: String, enum: ["SENT", "DELIVERED", "READ"], default: "SENT" }
}, { timestamps: true });

messageSchema.index({ schoolId: 1, senderId: 1, recipientId: 1, createdAt: 1 });

export const Message = mongoose.model("Message", messageSchema);
