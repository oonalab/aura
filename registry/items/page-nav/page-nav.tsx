import type { ComponentType, ReactNode } from "react";

/** One page in the nav. */
export interface AuraPageLink {
  href: string;
  label: ReactNode;
  /** The page being read. */
  current?: boolean;
}

/** Pages under one quiet heading; without a heading, a plain list. */
export interface AuraPageGroup {
  label?: string;
  links: readonly AuraPageLink[];
}

export interface AuraPageNavProps {
  groups: readonly AuraPageGroup[];
  /** The nav's name for assistive technology. */
  label: string;
  /** Your router's link. A plain anchor without one. */
  linkAs?: ComponentType<{ href: string; className?: string; "aria-current"?: "page"; children: ReactNode }> | "a";
  className?: string;
}

const join = (...names: Array<string | false | undefined>) => names.filter(Boolean).join(" ");

/**
 * A rail of links between sibling pages, such as the chapters of a guide: quiet names, the
 * page being read on a muted fill. For the sections of one long page use AuraSectionNav;
 * the two rails look the same.
 */
export function AuraPageNav({ groups, label, linkAs: LinkAs = "a", className }: AuraPageNavProps) {
  return (
    <nav aria-label={label} className={join("flex flex-col gap-4", className)}>
      {groups.map((group, index) => (
        <div key={group.label ?? index} className="flex flex-col gap-1">
          {group.label && <p className="aura-label px-3">{group.label}</p>}
          <ul aria-label={group.label} className="flex flex-col gap-0.5">
            {group.links.map((link) => (
              <li key={link.href} className="flex">
                <LinkAs
                  href={link.href}
                  aria-current={link.current ? "page" : undefined}
                  className={join(
                    "flex min-h-9 flex-1 items-center rounded-lg px-3 py-1.5 text-sm leading-snug outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring pointer-coarse:min-h-11",
                    link.current ? "bg-muted font-medium text-foreground" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {link.label}
                </LinkAs>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
