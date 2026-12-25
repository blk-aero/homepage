import { mergeFirstTouchAttribution, parseAttributionParams, parseStoredAttribution } from "./attribution";
import { pushEvent } from "./datalayer";
import { buildWhatsAppUrl, selectSourceCodedWhatsAppGreeting } from "./whatsapp";

const sourceKey = "blk_attribution_v1";
const sourceCookie = "blk_cookie_attribution_v1";
const landingKey = "blk_landing_page_v1";
const landingCookie = "blk_cookie_landing_page_v1";

function readSession(key: string) {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function readCookie(key: string) {
  try {
    const prefix = key + "=";
    const entry = document.cookie.split(";").map((part) => part.trimStart())
      .find((part) => part.startsWith(prefix));
    return entry ? decodeURIComponent(entry.slice(prefix.length)) : null;
  } catch {
    return null;
  }
}

function remember(key: string, cookie: string, value: string) {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    // Browsers may permit one storage method and block the other.
  }
  try {
    document.cookie = cookie + "=" + encodeURIComponent(value) + "; Max-Age=604800; Path=/; SameSite=Lax; Secure";
  } catch {
    // Contact remains available with in-memory attribution.
  }
}

function localPath(raw: string | null) {
  if (!raw) return "";
  try {
    const url = new URL(raw, window.location.origin);
    return url.origin === window.location.origin ? url.pathname : "";
  } catch {
    return "";
  }
}

// The seven-day summary is diagnostic only. Ads reads the current click independently.
const stored = parseStoredAttribution(readSession(sourceKey));
const attribution = mergeFirstTouchAttribution(
  Object.keys(stored).length ? stored : parseStoredAttribution(readCookie(sourceCookie)),
  parseAttributionParams(window.location.search)
);
const pagePath = window.location.pathname;
const landingPage = localPath(readSession(landingKey)) || localPath(readCookie(landingCookie)) || pagePath;
const previousPage = localPath(document.referrer);

function persistSource() {
  if (Object.keys(attribution).length) remember(sourceKey, sourceCookie, JSON.stringify(attribution));
}
persistSource();
remember(landingKey, landingCookie, landingPage);

function track(event: string, link: HTMLAnchorElement, fields: Record<string, string | undefined>) {
  try {
    persistSource();
    pushEvent({
      event,
      event_timestamp: new Date().toISOString(),
      cta_location: link.dataset.ctaLocation || undefined,
      page_path: pagePath,
      landing_page: landingPage,
      previous_page: previousPage,
      ...fields,
      ...attribution
    });
  } catch {
    // A failed analytics queue must never stop the browser from following a link.
  }
}

for (const link of document.querySelectorAll<HTMLAnchorElement>("a[data-whatsapp-link], a[data-final-whatsapp-submit]")) {
  const form = link.closest<HTMLFormElement>("[data-final-whatsapp-form]");
  const ctaLocation = link.dataset.ctaLocation || form?.dataset.ctaLocation;
  const number = link.dataset.whatsappNumber || form?.dataset.whatsappNumber;
  if (!number || !ctaLocation) continue;
  link.dataset.ctaLocation = ctaLocation;
  const greeting = selectSourceCodedWhatsAppGreeting({ ctaLocation, attribution });
  link.dataset.whatsappGreetingId = greeting.id;

  const refresh = () => {
    // Never pass the form or its message-bearing URL to track().
    const location = form?.querySelector<HTMLInputElement>("input")?.value.trim();
    const objective = form?.querySelector<HTMLSelectElement>("select")?.value;
    link.href = buildWhatsAppUrl(number, { ctaLocation, attribution, location, objective });
  };
  refresh();
  form?.addEventListener("input", refresh);
  form?.addEventListener("change", refresh);
  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    link.click();
  });
  link.addEventListener("click", () => {
    refresh();
    track("whatsapp_click", link, {
      service: document.body.dataset.service,
      city: document.body.dataset.city,
      whatsapp_greeting_id: greeting.id
    });
  });
}

for (const link of document.querySelectorAll<HTMLAnchorElement>("a[href^='mailto:']")) {
  link.addEventListener("click", () => track("email_click", link, { email: link.href.slice(7).split("?")[0] }));
}
for (const link of document.querySelectorAll<HTMLAnchorElement>("a[data-social-link]")) {
  link.addEventListener("click", () => track("social_click", link, {
    social_platform: link.dataset.socialPlatform,
    outbound_url: link.href
  }));
}
