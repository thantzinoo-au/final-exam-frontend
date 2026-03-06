import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useUser } from "../contexts/UserProvider";

const VALID_STATUSES = [
  "INIT",
  "CLOSE-NO-AVAILABLE-BOOK",
  "ACCEPTED",
  "CANCEL-ADMIN",
  "CANCEL-USER",
];

export default function BookBorrow() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useUser();
  const isAdmin = user.role === "ADMIN";
  const API_URL = import.meta.env.VITE_API_URL;

  // User borrow form state
  const [form, setForm] = useState({
    bookId: searchParams.get("bookId") || "",
    targetDate: new Date().toISOString().split("T")[0],
  });
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // Admin borrow list state
  const [requests, setRequests] = useState([]);
  const [bookMap, setBookMap] = useState({});
  const [userMap, setUserMap] = useState({});
  const [listError, setListError] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    fetchRequests();
  }, []);

  async function fetchRequests() {
    try {
      const fetches = [
        fetch(`${API_URL}/api/borrow`, { credentials: "include" }),
        fetch(`${API_URL}/api/books`, { credentials: "include" }),
      ];
      if (isAdmin)
        fetches.push(fetch(`${API_URL}/api/user`, { credentials: "include" }));
      const [borrowRes, booksRes, usersRes] = await Promise.all(fetches);
      const borrowData = await borrowRes.json();
      const booksData = await booksRes.json();
      setRequests(Array.isArray(borrowData) ? borrowData : []);
      if (Array.isArray(booksData)) {
        const map = {};
        booksData.forEach((b) => {
          map[b._id] = b.title;
        });
        setBookMap(map);
      }
      if (usersRes) {
        const usersData = await usersRes.json();
        if (Array.isArray(usersData)) {
          const map = {};
          usersData.forEach((u) => {
            map[String(u._id)] = u.name || u.username;
          });
          setUserMap(map);
        }
      }
    } catch (err) {
      setListError(err.message);
    }
  }

  async function handleStatusUpdate(id, newStatus) {
    setUpdatingId(id);
    try {
      const res = await fetch(`${API_URL}/api/borrow/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ requestStatus: newStatus }),
      });
      if (res.ok) {
        await fetchRequests();
      } else {
        const data = await res.json();
        setListError(data.message);
      }
    } catch (err) {
      setListError(err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleCancelRequest(id) {
    setUpdatingId(id);
    try {
      const res = await fetch(`${API_URL}/api/borrow/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (res.ok) {
        await fetchRequests();
      } else {
        const data = await res.json();
        setListError(data.message);
      }
    } catch (err) {
      setListError(err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    const res = await fetch(`${API_URL}/api/borrow`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (res.ok) {
      setResult(data);
      await fetchRequests();
    } else {
      setError(data.message);
    }
  }

  // Admin view: list all borrow requests with status update
  if (isAdmin) {
    return (
      <div>
        <h2>Borrow Requests (Admin)</h2>
        {listError && <p style={{ color: "red" }}>{listError}</p>}
        {requests.length === 0 ? (
          <p>No borrow requests found.</p>
        ) : (
          <table
            border="1"
            cellPadding="6"
            style={{ borderCollapse: "collapse" }}
          >
            <thead>
              <tr>
                <th>No</th>
                <th>Request ID</th>
                <th>User ID</th>
                <th>User Name</th>
                <th>Book ID</th>
                <th>Book Name</th>
                <th>Target Date</th>
                <th>Current Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((req, index) => (
                <tr key={req._id}>
                  <td>{index + 1}</td>
                  <td>{req._id}</td>
                  <td>{req.userId}</td>
                  <td style={{ textAlign: "left" }}>
                    {userMap[String(req.userId)] ?? "—"}
                  </td>
                  <td>{String(req.bookId)}</td>
                  <td style={{ textAlign: "left" }}>
                    {bookMap[String(req.bookId)] ?? "—"}
                  </td>
                  <td>{new Date(req.targetDate).toLocaleDateString()}</td>
                  <td>{req.requestStatus}</td>
                  <td>
                    {req.requestStatus === "INIT" ? (
                      <>
                        <button
                          disabled={updatingId === req._id}
                          onClick={() =>
                            handleStatusUpdate(req._id, "ACCEPTED")
                          }
                          style={{ marginRight: "6px" }}
                        >
                          Accept
                        </button>
                        <button
                          disabled={updatingId === req._id}
                          onClick={() =>
                            handleStatusUpdate(req._id, "CANCEL-ADMIN")
                          }
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <span>—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <button
          onClick={() => navigate("/books")}
          style={{ marginTop: "12px" }}
        >
          Back to Books
        </button>
      </div>
    );
  }

  // User: borrow form + history
  return (
    <div>
      <h2>Borrow a Book</h2>
      {result && (
        <p style={{ color: "green" }}>
          Request submitted! Status: <strong>{result.requestStatus}</strong>
        </p>
      )}
      {error && <p style={{ color: "red" }}>{error}</p>}
      <form onSubmit={handleSubmit}>
        <div>
          <label>
            Book ID:{" "}
            <input
              required
              value={form.bookId}
              onChange={(e) => setForm({ ...form, bookId: e.target.value })}
            />
          </label>
        </div>
        <div>
          <label>
            Pick-up Date:{" "}
            <input
              type="date"
              required
              min={new Date().toISOString().split("T")[0]}
              value={form.targetDate}
              onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
            />
          </label>
        </div>
        <button type="submit">Submit Request</button>
        <button type="button" onClick={() => navigate(-1)}>
          Cancel
        </button>
      </form>

      <h3>My Borrow Requests</h3>
      {listError && <p style={{ color: "red" }}>{listError}</p>}
      {requests.length === 0 ? (
        <p>No borrow requests yet.</p>
      ) : (
        <table
          border="1"
          cellPadding="6"
          style={{ borderCollapse: "collapse" }}
        >
          <thead>
            <tr>
              <th>No</th>
              <th>Book ID</th>
              <th>Book Name</th>
              <th>Target Date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((req, index) => (
              <tr key={req._id}>
                <td>{index + 1}</td>
                <td>{String(req.bookId)}</td>
                <td style={{ textAlign: "left" }}>
                  {bookMap[String(req.bookId)] ?? "—"}
                </td>
                <td>{new Date(req.targetDate).toLocaleDateString()}</td>
                <td>{req.requestStatus}</td>
                <td>
                  {req.requestStatus === "INIT" && (
                    <button
                      disabled={updatingId === req._id}
                      onClick={() => handleCancelRequest(req._id)}
                    >
                      {updatingId === req._id ? "Cancelling…" : "Cancel"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
