import express from "express";
import { login, setpassword } from "../controller/auth.controller.js";
import auth from "../middleware/auth.js";

const router = express.Router();

router.post("/login", login);
router.post("/set-password", auth, setpassword);

export default router;
