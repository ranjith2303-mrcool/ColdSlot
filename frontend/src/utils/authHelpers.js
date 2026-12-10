export function getDashboardPath(role) {
    if (role === "admin") return "/admin";
    if (role === "operator") return "/operator";
    if (role === "user") return "/user";
    return "/trader";
}
