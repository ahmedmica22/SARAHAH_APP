import { access } from "node:fs";
import {
  BadRequestException,
  CHANNELS,
  compare,
  createLoginCredentials,
  decodeToken,
  encrypt,
  hash,
  NotFoundException,
  TOKEN_TYPES,
} from "../../Common/index.js";
import { UserRepository } from "../../DB/Repositories/index.js";
import userRepository from "../../DB/Repositories/user.repository.js";
import { User } from "./../../DB/Models/index.js";
import { randomUUID } from "node:crypto";
import { blackListToken, TTL } from "../../Common/services/redis.service.js";
import { emailEvents, sendEmail } from "../../Common/services/email.service.js";
import { envConfig } from "../../config/env.config.js";
import { otpTemplate } from "../../Common/Utils/template.js";

export const signup = async (inputs) => {
  const { firstName, lastName, email, password, phoneNumber, role, age } =
    inputs;
  const checkUserExist = await userRepository.findOneDocument({ email });

  // check if user exist
  if (checkUserExist) {
    throw new Error("Email already exist");
  }

  const user = await userRepository.createDocument({
    model: User,

    firstName,
    lastName,
    email,
    phoneNumber: await encrypt(phoneNumber),
    password: await hash(password),
    role: role || "user",
    age: age || null,
  });

  // send otp
  const fromEmail = envConfig.emails.user;
  const otp = Math.floor(100000 + Math.random() * 900000).toString(); // Generate a 6-digit OTP
  user.OTPs = [
    {
      value: otp,
      expiresAt: new Date(Date.now() + 1 * 60 * 1000),
      CHANNELS: CHANNELS.EMAIL,
    },
  ];
  await user.save();
  // send welcome email after signup
  emailEvents.emit("sendEmail", {
    to: email,
    subject: "verification code for Sarahah App", // Subject line
    html: otpTemplate({ otp, expiration: 1 }),
    attachments: [],
  });

  return user;
};

// verify OTP email service

export const verifyEmailService = async (body) => {
  const { email, otp } = body;
  const user = await userRepository.findOneDocument({
    email,
  });
  if (!user) throw new NotFoundException("User not found");

  const otpObject = user.OTPs.find(({ value }) => value == otp);
  if (!otpObject) throw new NotFoundException("Invalid OTP");

  // check expiration
  if (new Date() > new Date(otpObject.expiresAt)) {
    throw new BadRequestException("OTP expired");
  }

  const newOtpsArray = user.OTPs.filter(({ value }) => value != otp);

  // update user
  return userRepository.updateWithFindById({
    id: user._id,
    data: { isEmailVerified: true, OTPs: newOtpsArray },
    options: { new: true },
  });
};

// login Api
export const login = async (inputs) => {
  const { email, password } = inputs;
  const user = await userRepository.findOneDocument({
    email,
  });
  if (!user) {
    throw new Error("User not found");
  }

  const isPasswordMatch = await compare(password, user.password);
  if (!isPasswordMatch) throw new Error("Invalid password");

  const tokens = buildTokens(user);

  return {
    ...tokens,
    user: {
      user,
    },
  };
};

const buildTokens = (userData) => {
  let tokenPayload = {
    _id: userData._id,
  role: userData.role,
  email: userData.email,
  age: userData.age,
  jti: randomUUID(),
  };

  const isAdmin = tokenPayload.role === "admin";

  const accessExp = isAdmin
    ? envConfig.jwt.admin.accessExpiration
    : envConfig.jwt.user.accessExpiration;

  const refreshExp = isAdmin
    ? envConfig.jwt.admin.refreshExpiration
    : envConfig.jwt.user.refreshExpiration;

  const { accessToken, refreshToken } = createLoginCredentials({
    payload: tokenPayload,
    options: {
      access: {
        expiresIn: accessExp, // 1 hour in seconds
        
      },
      refresh: {
        expiresIn: refreshExp, // 30 days in seconds
        
      },
    },
  });

  return { accessToken, refreshToken };
};

// logout service
export const logoutService = async (accessTokenData, refreshToken) => {
  if (!refreshToken) {
    throw new Error("Missing refresh token");
  }

  const { decodedData: refreshTokenData } = await decodeToken({
    token: refreshToken,
    tokenType: TOKEN_TYPES.REFRESH,
  });

  const { exp: refreshExpiration, jti: refreshTokenId } = refreshTokenData;
  const { exp: accessExpiration, jti: accessTokenId } = accessTokenData;

  

  if (!accessTokenData || !refreshTokenData) {
    throw new Error("Invalid token data");
  }

  if (refreshTokenData._id !== accessTokenData._id) {
    throw new Error("Token user mismatch");
  }

  Promise.all([
    blackListToken({
      key: `bl_${TOKEN_TYPES.REFRESH}_${refreshTokenId}`,
      exp: refreshExpiration,
    }),
    blackListToken({
      key: `bl_${TOKEN_TYPES.ACCESS}_${accessTokenId}`,
      exp: accessExpiration,
    }),
  ]);

  return {
    message: "Logout successful",
  };
  
};

// refresh token service
export const refreshTokenService = async (header) => {
  const { authorization: refreshToken } = header;
  if (!refreshToken) {
    throw new BadRequestException("Missing refresh token");
  }
  const { decodedData } = await decodeToken({
    token: refreshToken,
    tokenType: TOKEN_TYPES.REFRESH,
  });
  if (!decodedData) {
    throw new Error("Invalid refresh token");

    if (!user) {
      throw new BadRequestException("User not found");
    }
  }

  const { accessToken } = createLoginCredentials({
    payload: {
      id: decodedData._id,
      role: decodedData.role,
      email: decodedData.email,
      age: decodedData.age,
    },
    options: {
      access: {
        expiresIn: envConfig.jwt[decodedData.role].accessExpiration,
      },
      refresh: {
        expiresIn: envConfig.jwt[decodedData.role].refreshExpiration,
      },
    },
    requiredToken: TOKEN_TYPES.access,
  });
  return { accessToken };
};
