import { Router } from "express";
import { signup, login , logoutService ,verifyEmailService,refreshTokenService } from "./auth.service.js";
import {
  authenticate,
  responseFormatter,
  validation,
} from "../../Middlewares/index.js";
import {
  loginValidator,
  signupValidator,
} from "../../Validators/auth.validators.js";
import multerLocal from "../../Middlewares/multer.middlewware.js";

const authController = Router();

authController.post(
  "/signup",
  validation(signupValidator),
  responseFormatter(async (req, res, next) => {
    const result = await signup(req.body);
    return { message: "Done signup", data: result, meta: { statusCode: 201 } };
  }),
);
authController.put("/verify" , responseFormatter(async (req, res, next) => {
  const { email , otp } = req.body
  const result = await verifyEmailService(req.body);
  return { message: "Email verified successfully", data: result, meta: { statusCode: 200 } };
}))
authController.post(
  "/login",
  validation(loginValidator),
  responseFormatter(async (req, res, next) => {
    const result = await login(req.body);
    return { message: "Done login", data: result, meta: { statusCode: 201 } };
  }),
);



authController.post(
  "/refresh-token",
  responseFormatter(async (req, res, next) => {
    const result = await refreshTokenService(req.headers);
    return {
      message: "Tokens refreshed",
      data: result,
      meta: { statusCode: 200 },
    };
  }),
);




 authController.post(
  "/logout",
  authenticate,
  responseFormatter(async (req, res, next) => {
    const result = await logoutService(
      req.accessTokenData,
      req.headers["refresh-token"]
    );

    return {
      message: "user logged out successfully",
      data: result,
      meta: { statusCode: 200 },
    };
  })
);











export default authController;
