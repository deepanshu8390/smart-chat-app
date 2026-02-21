import React from "react";

export default function Loading() {
  return (
    <div className="loading-screen">
      <div style={{ display: "flex", flexDirection: "column", gap: "1rem", width: "13rem" }}>
        <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
          <div className="skeleton skeleton-circle" />
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line" style={{ width: "7rem" }} />
          </div>
        </div>
        <div className="skeleton skeleton-block" />
      </div>
    </div>
  );
}
