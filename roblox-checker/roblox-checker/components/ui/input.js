export function Input({ className, ...props }) {
  return (
    <input {...props} className={`px-3 py-2 rounded-xl outline-none focus:ring-2 focus:ring-yellow-400 ${className || ""}`} />
  );
}