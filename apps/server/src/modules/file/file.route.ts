import express from "express";

import {
  deleteFile,
  downloadFileById,
  getAllFiles,
  uploadFile,
} from "./file.controller.js";

import { protectedRoute } from "../../middlewares/auth.middleware.js";
import { requiredPermissions } from "../../middlewares/require-permission.js";
import { upload } from "../../config/multer.config.js";

const router = express.Router();

router.use(protectedRoute);

router.get(
  "/downloadById/:id",
  requiredPermissions("files.read"),
  downloadFileById,
);

router
  .route("/")
  .get(requiredPermissions("files.read"), getAllFiles)
  .post(requiredPermissions("files.create"), upload.single("file"), uploadFile);

router.delete("/:id", requiredPermissions("files.delete"), deleteFile);

export default router;
