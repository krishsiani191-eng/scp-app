import { useState, useEffect } from "react";
import { SUPABASE_URL, SUPABASE_KEY } from "./config";

const API = SUPABASE_URL + "/rest/v1/scp_subjects";

const headers = {
  apikey: SUPABASE_KEY,
  Authorization: "Bearer " + SUPABASE_KEY,
  "Content-Type": "application/json",
  Prefer: "return=representation",
};

const empty = { item: "", class: "Safe", description: "", containment: "" };

export default function App() {
  const [subjects, setSubjects] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);

  function loadSubjects() {
    setLoading(true);
    fetch(API + "?select=*&order=item.asc", { headers })
      .then((res) => res.json())
      .then((data) => {
        setSubjects(data);
        setLoading(false);
      });
  }

  useEffect(() => {
    loadSubjects();
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleSubmit() {
    if (!form.item || !form.description || !form.containment) {
      alert("Please fill all fields");
      return;
    }

    if (editId === null) {
      fetch(API, {
        method: "POST",
        headers,
        body: JSON.stringify(form),
      }).then(() => {
        setForm(empty);
        loadSubjects();
      });
    } else {
      fetch(API + "?id=eq." + editId, {
        method: "PATCH",
        headers,
        body: JSON.stringify(form),
      }).then(() => {
        setForm(empty);
        setEditId(null);
        loadSubjects();
      });
    }
  }

  function handleEdit(s) {
    setForm({
      item: s.item,
      class: s.class,
      description: s.description,
      containment: s.containment,
    });
    setEditId(s.id);
  }

  function handleDelete(id) {
    if (!confirm("Delete this subject?")) return;
    fetch(API + "?id=eq." + id, {
      method: "DELETE",
      headers,
    }).then(() => loadSubjects());
  }

  function handleCancel() {
    setForm(empty);
    setEditId(null);
  }

  return (
    <div className="page">
      <header className="topbar">
        <h1>SCP Containment Database</h1>
        <p>Secure. Contain. Protect.</p>
      </header>

      <section className="form-card">
        <h2>{editId === null ? "Add New Subject" : "Edit Subject"}</h2>
        <div className="form-grid">
          <input
            name="item"
            placeholder="Item (e.g. SCP-173)"
            value={form.item}
            onChange={handleChange}
          />
          <select name="class" value={form.class} onChange={handleChange}>
            <option value="Safe">Safe</option>
            <option value="Euclid">Euclid</option>
            <option value="Keter">Keter</option>
          </select>
          <textarea
            name="description"
            placeholder="Description"
            value={form.description}
            onChange={handleChange}
          />
          <textarea
            name="containment"
            placeholder="Containment Procedures"
            value={form.containment}
            onChange={handleChange}
          />
        </div>
        <div className="buttons">
          <button className="btn-primary" onClick={handleSubmit}>
            {editId === null ? "Add Subject" : "Update Subject"}
          </button>
          {editId !== null && (
            <button className="btn-cancel" onClick={handleCancel}>
              Cancel
            </button>
          )}
        </div>
      </section>

      <section className="list">
        <h2>Contained Subjects ({subjects.length})</h2>
        {loading ? (
          <p>Loading...</p>
        ) : (
          <div className="cards">
            {subjects.map((s) => (
              <div key={s.id} className="card">
                <div className="card-head">
                  <span className="item-code">{s.item}</span>
                  <span className={"class-tag " + s.class.toLowerCase()}>
                    {s.class}
                  </span>
                </div>
                <p className="label">Description</p>
                <p className="text">{s.description}</p>
                <p className="label">Containment</p>
                <p className="text">{s.containment}</p>
                <div className="card-buttons">
                  <button className="btn-edit" onClick={() => handleEdit(s)}>
                    Edit
                  </button>
                  <button
                    className="btn-delete"
                    onClick={() => handleDelete(s.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}