"use client";

import { useEffect } from "react";
import { recordFirstPage } from "../lib/source";

// Remembers the first page of the visit in sessionStorage (no cookie, no
// network call) so the contact form can say where the enquiry started.
export function FirstPageRecorder() {
  useEffect(() => {
    recordFirstPage(window.sessionStorage, window.location.pathname, window.location.search);
  }, []);
  return null;
}
