import { randomUUID } from "node:crypto";
import { getStore } from "@netlify/blobs";

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" }
  });

export default async (request) => {
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const apiKey = Netlify.env.get("LEMON_SQUEEZY_API_KEY");
  const storeId = Netlify.env.get("LEMON_SQUEEZY_STORE_ID");
  const variantEur = Netlify.env.get("LEMON_SQUEEZY_VARIANT_ID_EUR") || Netlify.env.get("LEMON_SQUEEZY_VARIANT_ID");
  const variantUsd = Netlify.env.get("LEMON_SQUEEZY_VARIANT_ID_USD");
  const siteUrl = Netlify.env.get("URL");
  if (!apiKey || !storeId || !variantEur || !siteUrl) {
    return json({ error: "Payment setup is not complete yet." }, 503);
  }

  const body = await request.json();
  const zipBase64 = body?.zipBase64;
  const config = body?.config;
  if (!zipBase64 || !config?.siteSlug) return json({ error: "Invitation data is incomplete." }, 400);
  if (zipBase64.length > 18_000_000) return json({ error: "Uploaded files are too large. Please use smaller images or music." }, 413);
  const currency = config.currency === "USD" ? "USD" : "EUR";
  const variantId = currency === "USD" ? variantUsd : variantEur;
  if (!variantId) return json({ error: `${currency} checkout is not configured yet.` }, 503);
  const supportedLocales = new Set(["de", "en", "es", "ru"]);
  const checkoutLocale = supportedLocales.has(config.checkoutLocale) ? config.checkoutLocale : "en";

  const draftId = randomUUID();
  const accessKey = randomUUID();
  const drafts = getStore("invitation-drafts");
  await drafts.setJSON(draftId, {
    zipBase64,
    siteSlug: config.siteSlug,
    couple: `${config.firstName || ""} & ${config.secondName || ""}`.trim(),
    currency,
    accessKey,
    locale: checkoutLocale,
    createdAt: new Date().toISOString(),
    status: "awaiting_payment"
  });

  const checkoutResponse = await fetch("https://api.lemonsqueezy.com/v1/checkouts", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Accept": "application/vnd.api+json",
      "Content-Type": "application/vnd.api+json"
    },
    body: JSON.stringify({
      data: {
        type: "checkouts",
        attributes: {
          checkout_data: { custom: { draft_id: draftId } },
          product_options: {
            redirect_url: `${siteUrl}/success.html?draft=${encodeURIComponent(draftId)}&key=${encodeURIComponent(accessKey)}&lang=${encodeURIComponent(checkoutLocale)}`,
            enabled_variants: [Number(variantId)]
          },
          checkout_options: { locale: checkoutLocale }
        },
        relationships: {
          store: { data: { type: "stores", id: String(storeId) } },
          variant: { data: { type: "variants", id: String(variantId) } }
        }
      }
    })
  });

  if (!checkoutResponse.ok) {
    const details = await checkoutResponse.text();
    console.error("Lemon Squeezy checkout error", details);
    return json({ error: "Checkout could not be created." }, 502);
  }

  const checkout = await checkoutResponse.json();
  return json({ checkoutUrl: checkout?.data?.attributes?.url });
};
