import express from "express";

import {
  deleteUserFile,
  downloadUserFile,
  getUserFiles,
  sendFileToAllInvestors,
  sendFileToUser,
} from "./userFile.controller.js";

import { protectedRoute } from "../../middlewares/auth.middleware.js";
import { requiredPermissions } from "../../middlewares/require-permission.js";

const router = express.Router();

router.use(protectedRoute);

router.get("/myFiles", getUserFiles);

router.get("/downloadById/:id", downloadUserFile);

router.delete("/:id", deleteUserFile);

router.post("/", requiredPermissions("userFiles.create"), sendFileToUser);

router.post(
  "/send-to-all",
  requiredPermissions("userFiles.create"),
  sendFileToAllInvestors,
);

export default router;
