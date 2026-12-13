const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

function getSenderEmail() {
  return process.env.BREVO_SENDER_EMAIL || process.env.EMAIL_USER;
}

function isMailerConfigured() {
  return Boolean(process.env.BREVO_API_KEY && getSenderEmail());
}

/**
 * Send a transactional email via Brevo HTTP API.
 * @param {Object} options
 * @param {string} options.to - Recipient email address
 * @param {string} options.subject - Email subject
 * @param {string} options.html - HTML email content
 * @param {string} [options.senderName] - Display name for the sender
 */
async function sendEmail({ to, subject, html, senderName }) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = getSenderEmail();

  if (!apiKey || !senderEmail) {
    throw new Error("Brevo credentials (BREVO_API_KEY / BREVO_SENDER_EMAIL) are not configured");
  }

  const response = await fetch(BREVO_API_URL, {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": apiKey,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender: {
        name: senderName || process.env.BREVO_SENDER_NAME || "InventoryPro",
        email: senderEmail,
      },
      to: [{ email: to }],
      subject,
      htmlContent: html,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Brevo API error (${response.status}): ${errorBody}`);
  }

  return response.json();
}

module.exports = {
  sendEmail,
  isMailerConfigured,
};
