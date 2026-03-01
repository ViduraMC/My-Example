import mongoose from "mongoose";
import userModel from "./user.model.js";

const adminschema = new mongoose.Schema({
  adminId: {
    type: String,
    unique: true,
  },
});

// Auto-generate adminId before saving (ADM-001, ADM-002...)
adminschema.pre("save", async function () {
  if (this.adminId) return;

  const count = await Admin.countDocuments();
  this.adminId = `ADM-${String(count + 1).padStart(3, "0")}`;
});

const adminModel = userModel.discriminator("admin", adminschema);

export default adminModel;
