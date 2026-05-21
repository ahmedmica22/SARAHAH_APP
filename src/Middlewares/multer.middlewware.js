import multer from "multer";
import fs from "node:fs";
import { fileExtensions } from "../Common/constants.js";

const multerLocal = () => {
  const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      const destination = `uploads/${file.mimetype.split("/")[0]}`;
      fs.mkdir(destination, { recursive: true }, (err) => {
        if (err) {
          cb(err);
        } else {
          cb(null, destination);
        }
      });
    },

    filename: function (req, file, cb) {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, uniqueSuffix + "-" + file.originalname);
    },
  });
  const filefilter = function (req, file, cb) {
    const [fileType, fileextension] = file.mimetype.split("/");
    const allowedExtensions = fileExtensions[fileType];
    if (allowedExtensions.includes(fileType)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type"), false);
    }
  };
  return multer({ storage, filefilter });
};
export default multerLocal;
