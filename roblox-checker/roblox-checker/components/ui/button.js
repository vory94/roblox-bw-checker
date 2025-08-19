export function Button({ children, className, ...props }) {
  return (
    <button {...props} className={`px-4 py-2 rounded-xl font-semibold bg-yellow-500 hover:bg-yellow-600 transition ${className || ""}`}>
      {children}
    </button>
  );
}