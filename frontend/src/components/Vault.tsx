export function Vault() {
  return (
    <svg
      aria-hidden="true"
      className="vault"
      viewBox="0 0 456 456"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      {Array.from({ length: 21 }, (_, i) => {
        const r = 200 - i * 8;
        return (
          <path
            key={i}
            d={`M${228 - r} 456 V${228 + 4 * i} a${r} ${r} 0 0 1 ${2 * r} 0 V456`}
          />
        );
      })}
      <circle cx="228" cy="358" r="23" fill="currentColor" stroke="none" />
      {Array.from({ length: 6 }, (_, i) => (
        <path key={i} d={`M${188 - 8 * i} ${404 + 10 * i}h${80 + 16 * i}`} />
      ))}
    </svg>
  );
}
