const styles = {
  primary: "bg-black text-white",
  ghost: "border border-neutral-300 bg-white",
  danger: "bg-red-600 text-white",
};
export default function Button({
  variant = "primary",
  className = "",
  ...props
}) {
  return (
    <button
      type="button"
      {...props}
      className={`btn ${variant} rounded-lg px-4 py-2 text-sm font-semibold transition hover:opacity-80 disabled:opacity-40 ${styles[variant]} ${className}`}
    />
  );
}
