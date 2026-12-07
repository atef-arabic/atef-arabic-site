import { useEffect } from "react";

import { SITE_NAME } from "../lib/brand";
const DEFAULT_DESC =
  `${SITE_NAME} لتعليم اللغة العربية لكل المراحل: ابتدائي وإعدادي وثانوي. شرح نحو وبلاغة وأدب بالفيديو، ملازم PDF، امتحانات أونلاين بتصحيح فوري، وبنك أسئلة.`;

function setMeta(attr: "name" | "property", key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = value;
}

/** Per-page <title>, description and canonical URL so Google indexes each page properly. */
export function useSeo(title?: string, description?: string, opts?: { noindex?: boolean }) {
  useEffect(() => {
    const full = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} | منصة اللغة العربية لكل المراحل`;
    const desc = (description?.trim() || DEFAULT_DESC).slice(0, 300);
    document.title = full;
    setMeta("name", "description", desc);
    setMeta("property", "og:title", full);
    setMeta("property", "og:description", desc);
    setMeta("property", "og:url", location.origin + location.pathname);
    setMeta("name", "robots", opts?.noindex ? "noindex, nofollow" : "index, follow");
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "canonical";
      document.head.appendChild(link);
    }
    link.href = location.origin + location.pathname;
  }, [title, description, opts?.noindex]);
}
