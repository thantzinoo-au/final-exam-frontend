import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useUser } from "../contexts/UserProvider";

export default function Books() {
  const { user } = useUser();
  const isAdmin = user.role === "ADMIN";
  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_URL;

  const [books, setBooks] = useState([]);
  const [error, setError] = useState(null);
  const [titleFilter, setTitleFilter] = useState("");
  const [authorFilter, setAuthorFilter] = useState("");
  const [creating, setCreating] = useState(false);
  const [newBook, setNewBook] = useState({
    title: "",
    author: "",
    quantity: 1,
    location: "",
  });
  const [formError, setFormError] = useState(null);

  async function fetchBooks() {
    try {
      const params = new URLSearchParams();
      if (titleFilter) params.set("title", titleFilter);
      if (authorFilter) params.set("author", authorFilter);
      const res = await fetch(`${API_URL}/api/books?${params}`, {
        credentials: "include",
      });
      const data = await res.json();
      setBooks(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    fetchBooks();
  }, [titleFilter, authorFilter]);

  async function handleCreate(e) {
    e.preventDefault();
    setFormError(null);
    const res = await fetch(`${API_URL}/api/books`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ ...newBook, quantity: Number(newBook.quantity) }),
    });
    if (res.ok) {
      setCreating(false);
      setNewBook({ title: "", author: "", quantity: 1, location: "" });
      fetchBooks();
    } else {
      const data = await res.json();
      setFormError(data.message);
    }
  }

  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h2>Books</h2>

      <div>
        <input
          placeholder="Filter by title"
          value={titleFilter}
          onChange={(e) => setTitleFilter(e.target.value)}
        />
        <input
          placeholder="Filter by author"
          value={authorFilter}
          onChange={(e) => setAuthorFilter(e.target.value)}
        />
      </div>

      {isAdmin && (
        <div>
          <button
            onClick={() => {
              setCreating(!creating);
              setFormError(null);
            }}
          >
            {creating ? "Cancel" : "+ Add Book"}
          </button>
          {creating && (
            <form onSubmit={handleCreate}>
              {formError && <p style={{ color: "red" }}>{formError}</p>}
              <div>
                <input
                  placeholder="Title"
                  required
                  value={newBook.title}
                  onChange={(e) =>
                    setNewBook({ ...newBook, title: e.target.value })
                  }
                />
              </div>
              <div>
                <input
                  placeholder="Author"
                  required
                  value={newBook.author}
                  onChange={(e) =>
                    setNewBook({ ...newBook, author: e.target.value })
                  }
                />
              </div>
              <div>
                <input
                  type="number"
                  placeholder="Quantity"
                  required
                  min="1"
                  value={newBook.quantity}
                  onChange={(e) =>
                    setNewBook({ ...newBook, quantity: e.target.value })
                  }
                />
              </div>
              <div>
                <input
                  placeholder="Location"
                  required
                  value={newBook.location}
                  onChange={(e) =>
                    setNewBook({ ...newBook, location: e.target.value })
                  }
                />
              </div>
              <button type="submit">Create</button>
            </form>
          )}
        </div>
      )}

      <table>
        <thead>
          <tr>
            <th>No</th>
            <th>Title</th>
            <th>Author</th>
            <th>Quantity</th>
            <th>Location</th>
            {isAdmin && <th>Status</th>}
          </tr>
        </thead>
        <tbody>
          {books.map((book, index) => (
            <tr key={book._id}>
              <td>{index + 1}</td>
              <td style={{ textAlign: "left" }}>
                <Link to={`/books/${book._id}`}>{book.title}</Link>
              </td>
              <td style={{ textAlign: "left" }}>{book.author}</td>
              <td>{book.quantity}</td>
              <td>{book.location}</td>
              {isAdmin && (
                <td>
                  {book.status === "DELETED" ? (
                    <span style={{ color: "red" }}>DELETED</span>
                  ) : (
                    book.status
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
