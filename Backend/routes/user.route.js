import express from "express";
import { allUsers, login, logout, signup } from "../controller/user.controller.js";
import secureRoute from "../middleware/secureRoute.js";
import { loginSchema, signupSchema, validateBody } from "../utils/validation.js";

const router = express.Router();

router.post("/signup", validateBody(signupSchema), signup);
router.post("/login", validateBody(loginSchema), login);
router.post("/logout", logout);
router.get("/allusers", secureRoute, allUsers);

export default router;
