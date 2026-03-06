import { useUser } from "../contexts/UserProvider";
import { Navigate } from "react-router-dom";

// Redirects to /login if not authenticated, or /books if role doesn't match.
export default function RequireRole({ role, children }) {
  const { user } = useUser();

  if (!user.isLoggedIn) {
    return <Navigate to="/login" replace />;
  }
  if (user.role !== role) {
    return <Navigate to="/books" replace />;
  }
  return children;
}
