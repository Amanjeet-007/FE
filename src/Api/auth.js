import api from "./axios";

export const signup = async (data) => {
  return api.post("/register", data);
};

export const loginUser = (data) => {
  return api.post("/login", data);
};

export const logout = () => {
  return api.post("/logout");
};

export const getMe = () => {
  return api.get("/me");
};

export const OTPstatus = () => {
  return api.get("/otpstatus");
};

export const sendOTP = () => {
  return api.get("/sendotp");
};

export const varifyOTP = (data) => {
  return api.post("/varifyOtp", { OTP: data });
};

export default {
  signup,
  loginUser,
  logout,
  getMe,
  OTPstatus,
  sendOTP,
  varifyOTP,
};
