import React from "react";
import { useNavigate } from "react-router-dom";

// Small chevron back control; falls back to home when the page was opened directly (no history to go back to).
const BackButton = ({ className = "" }) => {
  const navigate = useNavigate();
  const goBack = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate("/"));
  return (
    <button
      type="button"
      onClick={goBack}
      aria-label="Go back"
      className={`surface-card grid size-9 shrink-0 place-items-center rounded-full border border-hairline text-primary-shade600 shadow-sm hover:border-primary-shade350 ${className}`}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M15 18l-6-6 6-6" />
      </svg>
    </button>
  );
};

export default BackButton;
