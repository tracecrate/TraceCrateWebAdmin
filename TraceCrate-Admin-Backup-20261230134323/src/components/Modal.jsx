export default function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-10 grid place-items-center bg-black/50 p-4">
      <div
        role="dialog"
        aria-label={title}
        className="max-h-[90vh] w-full max-w-xl overflow-auto rounded-2xl bg-white p-6"
      >
        <div className="mb-4 flex justify-between">
          <h2 className="text-lg font-bold">{title}</h2>
          <button onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
