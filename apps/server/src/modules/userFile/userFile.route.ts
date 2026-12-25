import express from "express";

import {
  deleteUserFile,
  downloadUserFile,
  getUserFiles,
  sendFileToAllInvestors,
  sendFileToUser,
  sendFileToUsers,
} from "./userFile.controller.js";

import { protectedRoute } from "../../middlewares/auth.middleware.js";
import { requiredPermissions } from "../../middlewares/require-permission.js";
import { validateZod } from "../../middlewares/validateZod.js";
import { sendFileToUsersSchema } from "@repo/schema";

const router = express.Router();

router.use(protectedRoute);

router.get("/myFiles", getUserFiles);

router.get("/downloadById/:id", downloadUserFile);

router.delete("/:id", deleteUserFile);

router.post("/", requiredPermissions("userFiles.create"), sendFileToUser);
router.post(
  "/bulk",
  requiredPermissions("userFiles.create"),
  validateZod(sendFileToUsersSchema),
  sendFileToUsers,
);
router.post(
  "/send-to-all",
  requiredPermissions("userFiles.create"),
  sendFileToAllInvestors,
);

export default router;
