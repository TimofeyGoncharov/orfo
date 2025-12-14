import { useState, useEffect } from "react";

export default function DictionaryModal({ open, onClose }) {
  const [dicts, setDicts] = useState({});
  const [active, setActive] = useState(null);
  const [editorText, setEditorText] = useState("");

  useEffect(() => {
    if (!open) return;
    fetch("http://localhost:4000/api/dictionary")
      .then((res) => res.json())
      .then((data) => {
        setDicts(data);
        const first = Object.keys(data)[0];
        setActive(first);
        setEditorText(data[first].join("\n"));
      });
  }, [open]);

  function selectDict(name) {
    setActive(name);
    setEditorText(dicts[name].join("\n"));
  }

  function save() {
    fetch("http://localhost:4000/api/dictionary/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        dict: active,
        words: editorText.split("\n"),
      }),
    });
    onClose();
  }

  if (!open) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.4)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "600px",
          background: "#fff",
          padding: 20,
          borderRadius: 8,
          display: "flex",
          gap: 20,
        }}
      >
        <div style={{ width: "150px", borderRight: "1px solid #ccc" }}>
          {Object.keys(dicts).map((name) => (
            <div
              key={name}
              onClick={() => selectDict(name)}
              style={{
                padding: 10,
                cursor: "pointer",
                background: active === name ? "#e0e0e0" : "transparent",
              }}
            >
              {name}
            </div>
          ))}
        </div>

        <div style={{ flex: 1 }}>
          <textarea
            style={{ width: "100%", height: "300px", fontSize: 15 }}
            value={editorText}
            onChange={(e) => setEditorText(e.target.value)}
          />

          <button
            style={{
              marginTop: 10,
              padding: "8px 16px",
              fontSize: 15,
              background: "#4caf50",
              color: "#fff",
              border: "none",
              cursor: "pointer",
              borderRadius: 5,
            }}
            onClick={onClose}
          >
            закрыть
          </button>
        </div>
      </div>
    </div>
  );
}
