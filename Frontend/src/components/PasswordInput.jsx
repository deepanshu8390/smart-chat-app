import React, { useState } from "react";

export default function PasswordInput({ value, onChange, placeholder = "Password", autoComplete = "current-password" }) {
  const [show, setShow] = useState(false);
  return (
    <label>
      <input
        type={show ? "text" : "password"}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
      />
      <button type="button" className="show-pass" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"}>
        {show ? "Hide" : "Show"}
      </button>
    </label>
  );
}
