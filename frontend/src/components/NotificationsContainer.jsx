import NotificationToast from "./NotificationToast";

export default function NotificationsContainer({ notifications, remove }) {
  const container = {
    position: "fixed",
    top: "20px",
    right: "20px",
    zIndex: 9999,
  };

  return (
    <div style={container}>
      {notifications.map((note) => (
        <NotificationToast
          key={note.id}
          message={note.message}
          onClose={() => remove(note.id)}
        />
      ))}
    </div>
  );
}
