// Shared "NEW" tag — used next to MCP in the nav and on the hero's Connect
// MCP button, so a visitor who's seen the site before notices it's new
// without needing a separate banner.
export function NewBadge() {
  return (
    <span className="rounded-full bg-[#e0372e] px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white">
      NEW
    </span>
  );
}
