import express from "express";
import { protectedRoute } from "../../middlewares/auth.middleware.js";
import { restrictTo } from "../../middlewares/authorization.middleware.js";

import {
  createPermission,
  deletePermissionn,
  getAllPermission,
  getDefaultPermissions,
  getOnePermission,
  updatePermission,
} from "./permission.controller.js";

const router = express.Router();

router.use(protectedRoute, restrictTo("admin"));

router.route("/").get(getAllPermission).post(
  // validate(createPermissionSchema),
  createPermission,
);

router.get("/defaults/:role", getDefaultPermissions);

router
  .route("/:id")
  .get(getOnePermission)
  .patch(
    // validate(updatePermissionSchema),
    updatePermission,
  )
  .delete(deletePermissionn);

export default router;
