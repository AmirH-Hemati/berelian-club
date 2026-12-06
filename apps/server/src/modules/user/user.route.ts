import express from "express";

import {
  deleteUser,
  createUser,
  getUser,
  getUsers,
  updateUser,
  setUserId,
  getUsersByRole,
  checkDuplicates,
} from "./user.controller.js";

import { validateZod } from "../../middlewares/validateZod.js";

import {
  checkUserDuplicatesSchema,
  createUserSchema,
  updateUserSchema,
} from "@repo/schema";

import { protectedRoute } from "../../middlewares/auth.middleware.js";
import { requiredPermissions } from "../../middlewares/require-permission.js";

const router = express.Router();

router.use(protectedRoute);

router.get("/me", setUserId, getUser);

router.post(
  "/check-duplicates",
  requiredPermissions("users.create"),
  validateZod(checkUserDuplicatesSchema),
  checkDuplicates,
);

router.get("/by-role/:role", requiredPermissions("users.read"), getUsersByRole);

router
  .route("/")
  .get(requiredPermissions("users.read"), getUsers)
  .post(
    requiredPermissions("users.create"),
    validateZod(createUserSchema),
    createUser,
  );

router
  .route("/:id")
  .get(requiredPermissions("users.read"), getUser)
  .patch(
    requiredPermissions("users.update"),
    validateZod(updateUserSchema),
    updateUser,
  )
  .delete(requiredPermissions("users.delete"), deleteUser);

export default router;
