import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useUser } from "../contexts/UserProvider";

export function BookDetail() {
  const { id } = useParams();
  const { user } = useUser();
  const isAdmin = user.role === "ADMIN";
  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_URL;

  const [book, setBook] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [error, setError] = useState(null);
  const [saveError, setSaveError] = useState(null);

  useEffect(() => {
    fetch(`${API_URL}/api/books/${id}`, { credentials: "include" })
      .then((r) => r.json())
      .then((data) => {
        setBook(data);
        setForm(data);
      })
      .catch((err) => setError(err.message));
  }, [id]);

  async function handleUpdate(e) {
    e.preventDefault();
    setSaveError(null);
    const res = await fetch(`${API_URL}/api/books/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        title: form.title,
        author: form.author,
        quantity: Number(form.quantity),
        location: form.location,
      }),
    });
    if (res.ok) {
      const updated = await res.json();
      setBook(updated);
      setEditing(false);
    } else {
      const data = await res.json();
      setSaveError(data.message);
    }
  }

  async function handleDelete() {
    if (
      !confirm(`Delete "${book.title}"? This action can be undone by an admin.`)
    )
      return;
    const res = await fetch(`${API_URL}/api/books/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (res.ok) navigate("/books");
  }

  if (error) return <div>Error: {error}</div>;
  if (!book) return <div>Loading...</div>;

  return (
    <div>
      <h2>Book Detail</h2>

      {editing ? (
        <form onSubmit={handleUpdate}>
          {saveError && <p style={{ color: "red" }}>{saveError}</p>}
          <div>
            <label>
              Title:{" "}
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </label>
          </div>
          <div>
            <label>
              Author:{" "}
              <input
                value={form.author}
                onChange={(e) => setForm({ ...form, author: e.target.value })}
              />
            </label>
          </div>
          <div>
            <label>
              Quantity:{" "}
              <input
                type="number"
                min="0"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              />
            </label>
          </div>
          <div>
            <label>
              Location:{" "}
              <input
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </label>
          </div>
          <button type="submit">Save</button>
          <button
            type="button"
            onClick={() => {
              setEditing(false);
              setSaveError(null);
            }}
          >
            Cancel
          </button>
        </form>
      ) : (
        <table>
          <tbody>
            <tr>
              <th>Title</th>
              <td>{book.title}</td>
            </tr>
            <tr>
              <th>Author</th>
              <td>{book.author}</td>
            </tr>
            <tr>
              <th>Quantity</th>
              <td>{book.quantity}</td>
            </tr>
            <tr>
              <th>Location</th>
              <td>{book.location}</td>
            </tr>
            <tr>
              <th>Status</th>
              <td>{book.status}</td>
            </tr>
          </tbody>
        </table>
      )}

      {isAdmin && !editing && (
        <div>
          <button onClick={() => setEditing(true)}>Edit</button>
          <button onClick={handleDelete}>Delete</button>
        </div>
      )}

      {!isAdmin && user.isLoggedIn && (
        <button onClick={() => navigate(`/borrow?bookId=${id}`)}>
          Borrow this Book
        </button>
      )}

      <button onClick={() => navigate("/books")}>Back to Books</button>
    </div>
  );
}
