import { Link } from "react-router-dom";
import { useUser } from "../contexts/UserProvider";

export default function NavBar() {
  const { user } = useUser();
  const isAdmin = user.role === "ADMIN";

  return (
    <nav
      style={{
        padding: "10px 16px",
        borderBottom: "1px solid #ccc",
        marginBottom: "16px",
        display: "flex",
        gap: "16px",
        alignItems: "center",
      }}
    >
      {user.isLoggedIn && <Link to="/books">Books</Link>}
      {user.isLoggedIn && (
        <Link to="/borrow">{isAdmin ? "Borrow Requests" : "Borrow"}</Link>
      )}
      {user.isLoggedIn && <Link to="/profile">Profile</Link>}
      {user.isLoggedIn ? (
        <Link to="/logout">Logout</Link>
      ) : (
        <Link to="/login">Login (new)</Link>
      )}
    </nav>
  );
}
