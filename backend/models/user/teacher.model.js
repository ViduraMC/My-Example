import mongoose from "mongoose";
import User from ".user.model.js";

const teacherschema = new mongoose.Schema({
  teacherId: {
    type: String,
    required: [true, "Teacher ID is required"],
    trim: true,
  },
  membershipId: {
    type: String,
    unique: true,
    sparse: true, // allows multiple null values (set only after approval)
  },
  subject: {
    type: String,
    required: [true, "Subject is required"],
    trim: true,
  },
});

const teacherModel = User.discriminator("teacher", teacherschema);

export default teacherModel;
