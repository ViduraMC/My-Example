import jwt from "jsonwebtoken";
import userModel from "../models/user/user.model.js";
import student from "../models/user/student.model.js";
import teacher from "../models/user/teacher.model.js";
import MembershipRequest from "../models/user/membershipRequest.model.js";

//generate JWT token
const generateToken = (user) => {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "2d",
  });
};

//login controller
export const login = async (req, res) => {
  try {
    const { email, membership, password } = req.body;

    //validate inputs
    if (!password) {
      return res
        .status(400)
        .json({ success: false, message: "Password is required" });
    }

    if (!email && !membership) {
      return res.status(400).json({
        success: false,
        message: "Email or membership ID is required",
      });
    }

    let user;

    if (email) {
      // admin or librarian login
      user = await User.findOne({ email: email.toLowerCase() });
    } else {
      // student or teacher login
      user = await User.findOne({ membershipId });
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    // check if account is active
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Account is deactivated. Contact admin",
      });
    }

    //verify password
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    //update last login
    user.lastLoginAt = new Date();
    await user.save();

    //generate token
    const token = generateToken(user);

    //remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    res.status(200).json({
      success: true,
      message: "login successful",
      token, //same as token: token,
      user: userResponse,
    });
  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

//set password for new approved members
// called when student or teacher clicks the link their approval email

export const setPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    //validate inputs
    if (!token || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Token and password are required" });
    }

    //password strength check
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long",
      });
    }

    //find the membership request with this token
    const request = await MembershipRequest.findOne({
      passwordSetToken: token,
      status: "approved",
    });

    //token has expired
    if (!request) {
      return res.status(400).json({
        success: false,
        message: "Expired token",
      });
    }

    //create actual user account based on applicant type
    let newUser;

    if (request.applicantType === "student") {
      newUser = await student.create({
        fullName: request.fullName,
        email: request.email,
        password: password,
        phone: request.phone || "",
        address: request.address || "",
        role: "student",
        studentId: request.studentId,
        membershipId: request.membershipId,
        grade: request.grade || "",
        classRoom: request.classRoom || "",
        guardianName: request.guardianName || "",
        guardianPhone: request.guardianPhone || "",
      });
    } else {
      newUser = await teacher.create({
        fullName: request.fullName,
        email: request.email,
        password: password,
        phone: request.phone || "",
        address: request.address || "",
        role: "teacher",
        teacherId: request.teacherId,
        membershipId: request.membershipId,
        subject: request.subject || "",
      });
    }

    //mark request as active and clear token
    request.status = "active";
    request.passwordSetToken = undefined;
    request.passwordSetTokenExpiry = undefined;
    await request.save();

    //remove password from response
    const userResponse = newUser.toObject();
    delete userResponse.password;

    res.status(201).json({
      success: true,
      message: "Password set successfully. You can now log in",
      user: userResponse,
    });
  } catch (error) {
    console.error("Set password error:", error.message);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};
