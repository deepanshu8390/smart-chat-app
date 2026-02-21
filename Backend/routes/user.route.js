import express from "express";
import { allUsers, logout } from "../controller/user.controller.js";
import { requestOtp, verifyOtp } from "../controller/otp.controller.js";
import secureRoute from "../middleware/secureRoute.js";
import { validateBody } from "../utils/validation.js";
import { requestOtpSchema, verifyOtpSchema } from "../utils/validation.js";

const router = express.Router();

router.post("/request-otp", validateBody(requestOtpSchema), requestOtp);
router.post("/verify-otp", validateBody(verifyOtpSchema), verifyOtp);
router.post("/logout", secureRoute, logout);
router.get("/allusers", secureRoute, allUsers);

export default router;
