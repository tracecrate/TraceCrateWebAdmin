// Store only labels in local state, so render callbacks always use current data.
export function moveColumn(labels, from, to) {
  const next = [...labels];
  const index = next.indexOf(to);
  if (!next.includes(from) || index < 0) return labels;
  next.splice(next.indexOf(from), 1);
  next.splice(index, 0, from);
  return next;
}
