import jwt from "jsonwebtoken";
import userModel from "../models/user/user.model.js";

const auth = async (req, res, next) => {
  try {
    //get token from header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, message: "Access Denied" });
    }

    //extract token from header
    const token = authHeader.split(" ")[1];

    //verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    //find user by ID from token and attach to request
    const user = await userModel.findById(decoded.id).select("-password"); //.select("-password") part is a security measure to ensure the user's password hash isn't accidentally included in the retrieved data.

    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid User" });
    }

    if (!user.isActive) {
      return res
        .status(403)
        .json({ success: false, message: "Account is deactivated." });
    }

    //attach user to request object for use in contorllers
    req.user = user;
    next(); // tells Express to move on to the next middleware or controller route.
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({ success: false, message: "Invalid Token" });
    }

    if (error.name === "TokenExipiredError") {
      return res.status(401).json({ success: false, message: "Token Expired" });
    }
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};

export default auth;
