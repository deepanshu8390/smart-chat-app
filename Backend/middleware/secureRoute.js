import User from "../models/user.model.js";
import { COOKIE_NAME, userFromToken } from "../jwt/generateToken.js";

const secureRoute = async (req, res, next) => {
  try {
    const { user, error, status } = await userFromToken(req.cookies[COOKIE_NAME], User);
    if (error) return res.status(status).json({ error });
    req.user = user;
    next();
  } catch (error) {
    console.log("Error in secureRoute: ", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
export default secureRoute;
