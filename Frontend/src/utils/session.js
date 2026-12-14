import axios from "axios";

const REASON_KEY = "logoutReason";

// Clears the local login and sends the user to /login, showing `reason` there.
export function endSession(reason) {
  try {
    localStorage.removeItem("ChatApp");
    if (reason) sessionStorage.setItem(REASON_KEY, reason);
  } catch {
    /* storage blocked: still redirect */
  }
  window.location.href = "/login";
}

// Read once per page load and remembered, so it survives the component rendering twice.
let reasonThisLoad;
export function takeLogoutReason() {
  if (reasonThisLoad === undefined) {
    try {
      reasonThisLoad = sessionStorage.getItem(REASON_KEY);
      sessionStorage.removeItem(REASON_KEY);
    } catch {
      reasonThisLoad = null;
    }
  }
  return reasonThisLoad;
}

// Any chat API call rejected as "not logged in" / "blocked" ends the session.
export function installSessionGuard() {
  axios.interceptors.response.use(
    (res) => res,
    (err) => {
      const status = err.response?.status;
      const url = err.config?.url || "";
      const isAuthCall = /^\/api\/(user\/(login|signup|logout)|admin)/.test(url);
      if ((status === 401 || status === 403) && !isAuthCall && localStorage.getItem("ChatApp")) {
        endSession(err.response?.data?.error);
      }
      return Promise.reject(err);
    }
  );
}
