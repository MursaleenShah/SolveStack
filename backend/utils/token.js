import jwt from "jsonwebtoken";
import crypto from "crypto";

export const  generateAccessToken=(userId)=>{
    return jwt.sign(
        {userId: userId.toString()},
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || "15m",
        }
    );

};

export const generateRefreshToken =(userId)=>{
    return jwt.sign(
        {userId : userId.toString()},
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn :  process.env.REFRESH_TOKEN_EXPIRES_IN || "7d",
        }
    );
};

export const hashToken = (token) => {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
};