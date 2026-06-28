import { createHmac, timingSafeEqual } from "node:crypto";
import { getStore } from "@netlify/blobs";

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" }
  });

function validSignature(rawBody, signature, secret) {
  if (!signature || !secret) return false;
  const digest = createHmac("sha256", secret).update(rawBody).digest("hex");
  const left = Buffer.from(digest);
  const right = Buffer.from(signature);
  return left.length === right.length && timingSafeEqual(left, right);
}

async function deployInvitation(draftId, draft) {
  const token = Netlify.env.get("INVITATION_NETLIFY_TOKEN");
  if (!token) throw new Error("Publishing token is missing.");

  const siteResponse = await fetch("https://api.netlify.com/api/v1/sites", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ name: draft.siteSlug })
  });
  if (!siteResponse.ok) {
    const message = await siteResponse.text();
    throw new Error(siteResponse.status === 422
      ? "The requested website name is already taken."
      : `Could not create site: ${message}`);
  }
  const site = await siteResponse.json();
  const zip = Buffer.from(draft.zipBase64, "base64");
  const deployResponse = await fetch(`https://api.netlify.com/api/v1/sites/${site.id}/deploys`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/zip"
    },
    body: zip
  });
  if (!deployResponse.ok) throw new Error(`Could not deploy invitation: ${await deployResponse.text()}`);
  const deploy = await deployResponse.json();
  return { url: deploy.ssl_url || site.ssl_url || site.url, siteId: site.id };
}

export default async (request) => {
  const rawBody = await request.text();
  const secret = Netlify.env.get("LEMON_SQUEEZY_WEBHOOK_SECRET");
  const signature = request.headers.get("x-signature");
  if (!validSignature(rawBody, signature, secret)) return json({ error: "Invalid signature" }, 401);

  const event = JSON.parse(rawBody);
  if (event?.meta?.event_name !== "order_created") return json({ ok: true });

  const draftId = event?.meta?.custom_data?.draft_id;
  if (!draftId) return json({ error: "Draft id missing" }, 400);

  const drafts = getStore("invitation-drafts");
  const draft = await drafts.get(draftId, { type: "json" });
  if (!draft) return json({ error: "Draft not found" }, 404);
  if (draft.status === "published") return json({ ok: true, url: draft.url });

  try {
    await drafts.setJSON(draftId, { ...draft, status: "publishing" });
    const published = await deployInvitation(draftId, draft);
    await drafts.setJSON(draftId, {
      siteSlug: draft.siteSlug,
      couple: draft.couple,
      currency: draft.currency || "",
      accessKey: draft.accessKey,
      locale: draft.locale || "en",
      siteId: published.siteId,
      status: "published",
      url: published.url,
      publishedAt: new Date().toISOString()
    });
    return json({ ok: true, url: published.url });
  } catch (error) {
    await drafts.setJSON(draftId, { ...draft, status: "failed", error: error.message });
    console.error(error);
    return json({ error: "Publishing failed" }, 500);
  }
};
