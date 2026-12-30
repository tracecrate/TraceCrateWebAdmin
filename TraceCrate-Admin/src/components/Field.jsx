export default function Field({
  label,
  type = "text",
  value,
  onChange,
  error,
  max,
  ...props
}) {
  const box =
    "mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm";
  const common = {
    ...props,
    maxLength: max,
    className: box,
    value: value ?? "",
    onChange: (e) => onChange(e.target.value),
  };
  return (
    <label className="block text-sm font-medium">
      {type === "checkbox" ? (
        <span className="flex gap-2">
          <input
            type="checkbox"
            checked={!!value}
            onChange={(e) => onChange(e.target.checked)}
          />
          {label}
        </span>
      ) : (
        <>
          {label}
          {type === "textarea" ? (
            <textarea rows={4} {...common} />
          ) : (
            <input type={type} {...common} />
          )}
        </>
      )}
      {error && <span className="text-xs text-red-600">{error[0]}</span>}
    </label>
  );
}
