import { buildWhatsAppUrl, type WhatsAppPayload } from "./whatsapp";

const DEFAULT_WHATSAPP_NUMBER = "5512988062737";

export function getWhatsAppNumber(): string {
  const override = import.meta.env.PUBLIC_WHATSAPP_NUMBER?.trim();
  const digits = (override || DEFAULT_WHATSAPP_NUMBER).replace(/\D/g, "");
  if (!/^[1-9]\d{6,14}$/.test(digits)) {
    throw new Error("PUBLIC_WHATSAPP_NUMBER must include a country code and a valid phone number.");
  }
  return digits;
}

export function displayWhatsAppNumber(number: string): string {
  return /^55\d{10,11}$/.test(number)
    ? number.replace(/^55(\d{2})(\d{4,5})(\d{4})$/, "($1) $2-$3")
    : "+" + number;
}

export function buildDefaultWhatsAppUrl(payload: WhatsAppPayload = {}): string {
  return buildWhatsAppUrl(getWhatsAppNumber(), payload);
}
