export const whatsappNumber = "01008807384";
export function whatsappLink(message?: string) {
  return `https://wa.me/201008807384${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}
