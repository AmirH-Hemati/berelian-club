import { Router } from "express";

import { protectedRoute } from "../../middlewares/auth.middleware.js";
import { requiredPermissions } from "../../middlewares/require-permission.js";

import {
  deleteContract,
  createContract,
  getAllContracts,
  getContract,
  updateContract,
  sendContractReminder,
} from "./contract.controller.js";

const router = Router();

router.use(protectedRoute);

router
  .route("/reminder")
  .post(requiredPermissions("contracts.update"), sendContractReminder);

router
  .route("/")
  .get(requiredPermissions("contracts.read"), getAllContracts)
  .post(requiredPermissions("contracts.create"), createContract);

router
  .route("/:id")
  .get(requiredPermissions("contracts.read"), getContract)
  .patch(requiredPermissions("contracts.update"), updateContract)
  .delete(requiredPermissions("contracts.delete"), deleteContract);

export default router;
