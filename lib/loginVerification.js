export function loginVerificationLinks(message) {
  const text = String(message || "").trim();
  return {
    phone:
      text === "Please verify your phone number before logging in." ||
      text === "Please verify your email and phone number before logging in.",
  };
}
