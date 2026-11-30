const EMPLOYEE_PORTAL_URL = (
  process.env.NEXT_PUBLIC_MAIN_APP_URL ||
  (process.env.NODE_ENV === "production"
    ? "https://obrive.com"
    : "http://localhost:3000")
).replace(/\/+$/, "");

export function getEmployeePortalUrl(path = "/employee-login") {
  return `${EMPLOYEE_PORTAL_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
