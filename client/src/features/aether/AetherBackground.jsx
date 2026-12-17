/* AETHER STUDIO — Architectural Dot Grid + Sculptural Ambient Light */
export default function AetherBackground({ variant = 'editorial', children }) {
  return (
    <div className="aether-root min-h-screen relative">
      {variant !== 'calm' && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 aether-dots opacity-85"
        />
      )}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
