export default function ColumnPicker({
  labels,
  hidden,
  setHidden,
  move,
  reset,
}) {
  function toggle(label) {
    setHidden(
      hidden.includes(label)
        ? hidden.filter((key) => key !== label)
        : [...hidden, label],
    );
  }
  return (
    <details className="picker">
      <summary>⇄ Columns</summary>
      {labels.map((label, i) => (
        <div key={label}>
          <label>
            <input
              type="checkbox"
              checked={!hidden.includes(label)}
              disabled={
                hidden.length === labels.length - 1 && !hidden.includes(label)
              }
              onChange={() => toggle(label)}
            />{" "}
            {label}
          </label>
          <button
            disabled={!i}
            aria-label={"Move left " + label}
            onClick={() => move(label, labels[i - 1])}
          >
            ←
          </button>
          <button
            disabled={i === labels.length - 1}
            aria-label={"Move right " + label}
            onClick={() => move(label, labels[i + 1])}
          >
            →
          </button>
        </div>
      ))}
      <button onClick={reset}>Reset columns</button>
    </details>
  );
}
