import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School", required: false },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    phone: { type: String, default: "" },
    password: { type: String, required: true },
    role: { 
        type: String, 
        enum: ["SUPER_ADMIN", "DIRECTOR", "PRINCIPAL", "TEACHER", "STUDENT", "PARENT"], 
        default: "TEACHER" 
    },
    status: { type: String, enum: ["PENDING_APPROVAL", "ACTIVE", "INACTIVE", "REJECTED"], default: "ACTIVE" }
}, { timestamps: true });

// Pre-save hashing hooks
userSchema.pre("save", async function () {
    if (!this.isModified("password")) return;
    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
    } catch (err) {
        console.error("User password hashing failed:", err);
        throw err;
    }
});

// Compare password helper
userSchema.methods.comparePassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

export const User = mongoose.model("User", userSchema);
