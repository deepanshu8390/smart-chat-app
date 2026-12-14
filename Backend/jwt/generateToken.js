import jwt from "jsonwebtoken";

export const COOKIE_NAME = "jwt";

const createTokenAndSaveCookie = (user, res) => {
  const token = jwt.sign({ userId: String(user._id), tv: user.tokenVersion || 0 }, process.env.JWT_TOKEN, {
    expiresIn: "10d",
  });
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 10 * 24 * 60 * 60 * 1000,
  });
};

// Returns the user for a token, or { error, status } when it can't be used.
export async function userFromToken(token, User) {
  if (!token) return { error: "Please log in", status: 401 };
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_TOKEN);
  } catch {
    return { error: "Session expired, please log in again", status: 401 };
  }
  const user = await User.findById(decoded.userId).select("-password");
  if (!user) return { error: "Account not found", status: 401 };
  if ((decoded.tv || 0) !== (user.tokenVersion || 0)) {
    return { error: "Session expired, please log in again", status: 401 };
  }
  if (user.blocked) return { error: "Your account has been blocked", status: 403 };
  return { user };
}

export default createTokenAndSaveCookie;
