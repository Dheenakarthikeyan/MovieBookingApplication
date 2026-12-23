import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: true,
  },
  // Password reset fields
  resetToken: {
    type: String,
    default: null,
  },
  resetTokenExpiry: {
    type: Date,
    default: null,
  },
  // Profile picture
  profileImage: {
    type: String,
    default: null,
  },
  // User role (0: User, 1: Admin)
  role: {
    type: Number,
    default: 0,
  },
  // Last login timestamp
  lastLogin: {
    type: Date,
    default: null,
  }
}, {
  timestamps: true
});

const User = mongoose.model("User", userSchema);
export default User;
