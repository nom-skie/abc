export const toBool = (v) => (v === "Yes" ? true : v === "No" ? false : null);
export const fromBool = (v) =>
  v === true ? "Yes" : v === false ? "No" : "Unknown";
