import mongoose from "mongoose";

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to mongodb");
  } catch (error) {
    console.log("Error Connecting mongodb", error);
    process.exit(1);
  }
};

//export the function; so it can be imported in backend/index.js
export default connectDB;
