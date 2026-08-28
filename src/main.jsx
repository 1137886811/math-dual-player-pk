import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { formatValidationErrors, validateQuestionBank } from "./questions/questionBankValidation.js";
import "./styles.css";

if (import.meta.env.DEV) {
  const validationErrors = validateQuestionBank();
  if (validationErrors.length) {
    console.error(`Question bank validation failed:\n${formatValidationErrors(validationErrors)}`);
  }
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

