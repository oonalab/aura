"use client";

import { usePathname } from "next/navigation";
import { findPage, HOME_ID, type FlatPage } from "./nav";

/** The nav entry for the current URL, with or without a trailing slash. */
export function useCurrentPage(): FlatPage | undefined {
  const id = usePathname().replace(/^\/+|\/+$/g, "") || HOME_ID;
  return findPage(id);
}
