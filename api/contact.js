/**
 * Contact form endpoint — Vercel Serverless Function
 *
 * Required environment variables:
 *   RESEND_API_KEY      — from https://resend.com/api-keys
 *   CONTACT_TO_EMAIL    — inbox that receives messages (defaults to Kafeel's email)
 *   CONTACT_FROM_EMAIL  — verified sender, e.g. "Portfolio <hello@yourdomain.com>"
 *
 * Until these are configured the endpoint responds with 503 and the
 * front-end honestly offers a direct email link instead of faking success.
 */

const DEFAULT_TO = "mohammedkafeel178@gmail.com";
const DEFAULT_FROM = "Kafeel Portfolio <onboarding@resend.dev>";

const json = (res, status, payload) => {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
};

const escapeHTML = (value) =>
  String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });

const clean = (value, max) =>
  String(value ?? "")
    .replace(/\r/g, "")
    .trim()
    .slice(0, max);

async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    json(res, 405, { error: "Method not allowed." });
    return;
  }

  let body = req.body;

  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      json(res, 400, { error: "Invalid request body." });
      return;
    }
  }

  if (!body || typeof body !== "object") {
    json(res, 400, { error: "Invalid request body." });
    return;
  }

  // Honeypot: quietly accept so bots don't learn anything.
  if (clean(body.company, 100)) {
    json(res, 200, { ok: true });
    return;
  }

  const name = clean(body.name, 80);
  const email = clean(body.email, 160);
  const subject = clean(body.subject, 120);
  const message = clean(body.message, 3000);

  const errors = [];

  if (name.length < 2) errors.push("Please provide your name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    errors.push("Please provide a valid email address.");
  }
  if (subject.length < 3) errors.push("Please provide a subject.");
  if (message.length < 10) errors.push("Please write a short message.");

  if (errors.length) {
    json(res, 400, { error: errors[0] });
    return;
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    json(res, 503, {
      error: "The email service is not configured yet.",
    });
    return;
  }

  const to = process.env.CONTACT_TO_EMAIL || DEFAULT_TO;
  const from = process.env.CONTACT_FROM_EMAIL || DEFAULT_FROM;

  const text = [
    `New message from your portfolio`,
    ``,
    `Name: ${name}`,
    `Email: ${email}`,
    `Subject: ${subject}`,
    ``,
    message,
  ].join("\n");

  const html = `
    <div style="font-family:Inter,Arial,sans-serif;background:#111;color:#f5f5f5;padding:32px">
      <p style="font-family:monospace;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#c5ff41;margin:0 0 20px">
        Portfolio contact
      </p>
      <h2 style="font-size:22px;line-height:1.3;margin:0 0 24px">${escapeHTML(subject)}</h2>
      <p style="font-size:14px;line-height:1.7;color:#cfcfcf;white-space:pre-wrap;margin:0 0 28px">${escapeHTML(message)}</p>
      <hr style="border:0;border-top:1px solid #2a2a2a;margin:0 0 20px" />
      <p style="font-size:13px;line-height:1.7;color:#999;margin:0">
        ${escapeHTML(name)}<br />
        <a href="mailto:${escapeHTML(email)}" style="color:#c5ff41">${escapeHTML(email)}</a>
      </p>
    </div>
  `;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject: `Portfolio — ${subject}`,
        text,
        html,
      }),
    });

    if (!response.ok) {
      const details = await response.text();
      console.error("Resend error:", response.status, details);
      json(res, 502, {
        error: "The message couldn't be delivered right now.",
      });
      return;
    }

    json(res, 200, { ok: true });
  } catch (error) {
    console.error("Contact endpoint error:", error);
    json(res, 502, {
      error: "The message couldn't be delivered right now.",
    });
  }
}

module.exports = handler;

module.exports.config = {
  api: {
    bodyParser: {
      sizeLimit: "16kb",
    },
  },
};
