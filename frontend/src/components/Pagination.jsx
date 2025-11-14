// src/components/Pagination.jsx
export default function Pagination({ page, setPage, totalPages }) {
  const btn = { padding: "6px 10px", margin: "0 6px", borderRadius: 6, border: "1px solid #ddd", cursor: "pointer", background: "#fff" };
  const activeBtn = { ...btn, background: "#3742fa", color: "#fff" };

  const pages = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, page + 2);
  for (let i = start; i <= end; i++) pages.push(i);

  return (
    <div style={{ display: "flex", alignItems: "center" }}>
      <button style={btn} onClick={() => setPage(1)} disabled={page === 1}>{"<<"}</button>
      <button style={btn} onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1}>{"<"}</button>

      {pages[0] > 1 && <span style={{ margin: "0 6px" }}>...</span>}
      {pages.map(p => (
        <button key={p} style={p === page ? activeBtn : btn} onClick={() => setPage(p)}>{p}</button>
      ))}
      {pages[pages.length - 1] < totalPages && <span style={{ margin: "0 6px" }}>...</span>}

      <button style={btn} onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages}>{">"}</button>
      <button style={btn} onClick={() => setPage(totalPages)} disabled={page === totalPages}>{">>"}</button>
    </div>
  );
}
