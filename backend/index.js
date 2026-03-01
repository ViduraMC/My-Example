import express from "express";
import dotenv from "dotenv";
dotenv.config(); //read .env file and set environment variables
import connectDB from "./config/dbconnection.js";

//import routes

// create express app
const app = express();
connectDB();

app.use(express.json());

// add the routes

//sanity check
app.get("/", (req, res) => {
  res.send("API is working");
});

const PORT = process.env.PORT;

//check server server run on specific port
app.listen(PORT, () => {
  console.log(`Server is running on PORT ${PORT}`);
});
