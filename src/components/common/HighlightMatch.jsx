/* eslint-disable react/prop-types */
export default function HighlightMatch({ text = "", query = "" }) {

  if (!text) return null;

  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${escaped})`, "gi"));

  return parts.map((part, i) =>
    part.toLowerCase() === query.toLowerCase()
      ?  <strong key={i}>{part}</strong>
      :  part
  );
}