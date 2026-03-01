import mongoose from "mongoose";
import userModel from "./user.model.js";

const librarianschema = new mongoose.Schema({
  librarianId: {
    type: String,
    unique: true,
  },
});

// Auto-generate librarianId before saving (LIB-001, LIB-002...)
librarianschema.pre("save", async function () {
  if (this.librarianId) return;

  const count = await Librarian.countDocuments();
  this.librarianId = `LIB-${String(count + 1).padStart(3, "0")}`;
});

const librarianModel = userModel.discriminator("librarian", librarianschema);

export default librarianModel;
