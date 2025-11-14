import { useEffect } from "react";

export default function NotificationToast({ message, onClose }) {
  const container = {
    position: "fixed",
    top: "20px",
    right: "20px",
    background: "#3742fa",
    color: "#fff",
    padding: "15px 20px",
    borderRadius: "10px",
    boxShadow: "0 5px 15px rgba(0,0,0,0.2)",
    zIndex: 9999,
    fontSize: "15px",
    fontWeight: "bold",
    opacity: 0,
    animation: "fadeIn 0.3s forwards"
  };

  const animationStyle = `
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(-20px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `;

  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <style>{animationStyle}</style>
      <div style={container}>
        🔔 {message}
      </div>
    </>
  );
}
