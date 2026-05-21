import { NotFoundException } from "../../Common/index.js";
import { UserRepository } from "../../DB/Repositories/index.js";
import userRepository from "../../DB/Repositories/user.repository.js";

export const getProfileService = async (req) => {
  const { _id } = req.user;

  const user = await userRepository
    .findDocumentById(_id)
    .select("-password -__v -createdAt -updatedAt -OTPs -_id -role");

  if (!user) {
    throw new NotFoundException("User not found");
  }

  return user;
};

export const getAllUser = async () => {
  return UserRepository.findDocuments({}).select(
    "-password -__v -createdAt -updatedAt -OTPs -_id -role",
  );
};

export const uploadProfilePicture = async (user, file) => {
  if (!file) {
    throw new Error("Profile picture is required");
  }

  const { _id } = user;
  const updatedUser = await UserRepository.updateWithFindById({
    id: _id,
    data: { profilePicture: file.path },
    options: { new: true },
  }).select("-password -__v -createdAt -updatedAt -OTPs -_id -role");

  if (!updatedUser) {
    throw new NotFoundException("User not found");
  }

  return updatedUser;
};

export const updateUserProfile = async (user, body) => {
  const { _id } = user;
  const { firstName, lastName, email, gender, age } = body;
  if (email) {
    const existingUser = await UserRepository.findOneDocument({ email });
    if (existingUser && existingUser._id.toString() !== _id.toString()) {
      throw new Error("Email already exists");
    }
  }
  return UserRepository.updateWithFindById({
    id: _id,
    data: {
      firstName,
      lastName,
      email,
      gender,
      age,
    },
    options: { new: true },
  }).select("-password -__v -createdAt -updatedAt -OTPs -_id -role");
};

