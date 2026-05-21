import { Router } from "express";
import * as userService from "./user.service.js";
import { authenticate } from "./../../Middlewares/authentication.middleware.js";
import multer from "multer";
import multerLocal from "../../Middlewares/multer.middlewware.js";
import valdidation from "../../Middlewares/validation.middleware.js";
import { responseFormatter } from "./../../Middlewares/unified-response.middleware.js";
import { authorizeRoles } from "../../Middlewares/authorization.middleware.js";
const userController = Router();


userController.get(
  "/profile",
  authenticate,
  responseFormatter(async (req, res) => {
    const user = await userService.getProfileService(req);
    return {
      message: "Profile retrieved successfully",
      data: user,
      meta: { statusCode: 200 },
    };
  }),
);



userController.get(
  "/all",
authenticate,
authorizeRoles("admin"),
  responseFormatter(async (req, res) => {
    const users = await userService.getAllUser();
    return {
      message: "Users retrieved successfully",
      data: users,
      meta: { statusCode: 200 },
    };
  }),
);

userController.patch(
  "/uploads/profile",
  authenticate,
  multerLocal("profile").single("profilePic"),
  responseFormatter(async (req, res) => {
    const updatedUser = await userService.uploadProfilePicture(
      req.user,
      req.file,
    );

    return {
      message: "Profile picture uploaded successfully",
      data: updatedUser,
      meta: { statusCode: 200 },
    };
  }),
);



userController.patch(
  "/update/profile",
  authenticate,
  responseFormatter(async (req, res) => {
    const updatedUser = await userService.updateUserProfile(req.user, req.body);
    return {
      message: "Profile updated successfully",
      data: updatedUser,
      meta: { statusCode: 200 },
    };
  }),
);

export default userController;
