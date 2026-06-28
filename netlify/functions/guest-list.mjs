import { timingSafeEqual } from "node:crypto";
import { getStore } from "@netlify/blobs";

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: {
    "Content-Type": "application/json",
    "Cache-Control": "no-store"
  }
});

function sameSecret(left, right) {
  if (!left || !right) return false;
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

export default async (request) => {
  if (request.method !== "GET") return json({ error: "Method not allowed" }, 405);
  const url = new URL(request.url);
  const draftId = url.searchParams.get("draft");
  const accessKey = url.searchParams.get("key");
  if (!draftId || !accessKey) return json({ error: "Private access link is incomplete" }, 400);

  const drafts = getStore("invitation-drafts");
  const draft = await drafts.get(draftId, { type: "json" });
  if (!draft || !sameSecret(accessKey, draft.accessKey)) return json({ error: "Private access link is invalid" }, 403);
  if (draft.status !== "published" || !draft.siteId) return json({ error: "Invitation is not published yet" }, 409);

  const token = Netlify.env.get("INVITATION_NETLIFY_TOKEN");
  if (!token) return json({ error: "Guest list access is not configured" }, 503);

  const submissions = [];
  for (let page = 1; page <= 20; page += 1) {
    const response = await fetch(`https://api.netlify.com/api/v1/sites/${encodeURIComponent(draft.siteId)}/submissions?page=${page}&per_page=100`, {
      headers: { "Authorization": `Bearer ${token}`, "Accept": "application/json" }
    });
    if (!response.ok) return json({ error: "Guest replies could not be loaded" }, 502);
    const batch = await response.json();
    submissions.push(...batch);
    if (batch.length < 100) break;
  }

  const guests = submissions.map((submission) => ({
    id: submission.id,
    name: String(submission.data?.name || submission.name || "Guest"),
    attendance: submission.data?.attendance === "yes" ? "yes" : "no",
    seats: Math.max(1, Number.parseInt(submission.data?.guests || "1", 10) || 1),
    dietary: String(submission.data?.dietary || ""),
    createdAt: submission.created_at || ""
  }));

  return json({ couple: draft.couple || "", invitationUrl: draft.url || "", guests });
};
