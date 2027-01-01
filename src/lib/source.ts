// Where a contact-form enquiry came from. Read in the browser at submit time.
// No cookies, no personal data; the first page of the visit lives in
// sessionStorage (cleared when the tab closes) and is sent nowhere except
// with the form itself.

export const FIRST_PAGE_KEY = "vx_first_page";

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content"] as const;

type Store = Pick<Storage, "getItem" | "setItem">;

/** Remember the first page of the visit; later pages never overwrite it. */
export function recordFirstPage(store: Store, pathname: string, search: string): void {
  try {
    if (!store.getItem(FIRST_PAGE_KEY)) store.setItem(FIRST_PAGE_KEY, `${pathname}${search}`);
  } catch {
    // Storage blocked: the enquiry simply has no first page.
  }
}

/** Hostname of the referrer only: no path, no query. Empty when none. */
export function referrerHost(referrer: string): string {
  if (!referrer) return "";
  try {
    return new URL(referrer).hostname;
  } catch {
    return "";
  }
}

/** utm_source, utm_medium, utm_campaign, utm_content of a URL, as a=b&c=d. */
export function utmFromUrl(pathAndQuery: string): string {
  let params: URLSearchParams;
  try {
    params = new URL(pathAndQuery, "https://x.invalid").searchParams;
  } catch {
    return "";
  }
  return UTM_KEYS.flatMap((key) => {
    const value = params.get(key);
    return value ? [`${key}=${value}`] : [];
  }).join("&");
}

export type EnquirySource = {
  _page: string;
  _first_page: string;
  _referrer: string;
  _utm: string;
};

export function enquirySource(env: {
  pathname: string;
  referrer: string;
  store: Pick<Storage, "getItem">;
}): EnquirySource {
  let first = "";
  try {
    first = env.store.getItem(FIRST_PAGE_KEY) ?? "";
  } catch {
    first = "";
  }
  return {
    _page: env.pathname,
    _first_page: first.split("?")[0],
    _referrer: referrerHost(env.referrer),
    _utm: utmFromUrl(first),
  };
}
