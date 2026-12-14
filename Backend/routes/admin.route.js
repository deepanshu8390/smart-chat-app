import express from "express";
import adminAuth from "../middleware/adminAuth.js";
import {
  check,
  createUser,
  deleteUser,
  listUsers,
  logoutUser,
  resetPassword,
  stats,
  updateUser,
} from "../controller/admin.controller.js";
import {
  adminCreateUserSchema,
  adminPasswordSchema,
  adminUpdateUserSchema,
  validateBody,
} from "../utils/validation.js";

const router = express.Router();
router.use(adminAuth);

router.get("/check", check);
router.get("/stats", stats);
router.get("/users", listUsers);
router.post("/users", validateBody(adminCreateUserSchema), createUser);
router.patch("/users/:id", validateBody(adminUpdateUserSchema), updateUser);
router.post("/users/:id/password", validateBody(adminPasswordSchema), resetPassword);
router.post("/users/:id/logout", logoutUser);
router.delete("/users/:id", deleteUser);

export default router;
