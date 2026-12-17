import { NavList } from "./nav-list";

/** The desktop sidebar: the nav, scrolling on its own under the top bar. */
export function Sidebar({ className }: { className?: string }) {
  return (
    <aside className={className}>
      <div className="h-full overflow-y-auto overscroll-contain px-4 pt-8 pb-12">
        <NavList />
      </div>
    </aside>
  );
}
