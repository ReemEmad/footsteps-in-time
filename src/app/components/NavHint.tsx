// Tells people the journey is driven by keys, scroll or swipe. The route's
// waypoints still respond to a click, but nothing invites one.
function Keycap({ children }: { children: string }) {
  return (
    <kbd className="nav-keycap inline-flex h-9 min-w-9 items-center justify-center rounded-md border border-[#e6bd68]/70 bg-black/40 px-2 font-sans text-lg text-[#f3d58a]">
      {children}
    </kbd>
  );
}

export function NavHint({ className = "" }: { className?: string }) {
  return (
    <p
      aria-hidden="true"
      className={`flex items-center justify-center gap-3 font-sans text-sm text-[#f3eee4]/90 ${className}`}
    >
      <span className="hidden items-center gap-1.5 pointer-fine:inline-flex">
        <Keycap>↑</Keycap>
        <Keycap>↓</Keycap>
      </span>
      <span className="pointer-fine:hidden">Swipe to travel</span>
    </p>
  );
}
