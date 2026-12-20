import nodemailer from "nodemailer";

const smtpConfigured = () =>
  Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_PORT &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      process.env.EMAIL_FROM
  );

const createTransport = () =>
  nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: process.env.SMTP_SECURE === "true",
    pool: true,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

const campusLogo = "CampusConnect";

const escapeHtml = (value) =>
  String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const sendMail = async ({ to, subject, html, text }) => {
  if (!smtpConfigured()) {
    const error = new Error("SMTP delivery is not configured");
    error.code = "SMTP_NOT_CONFIGURED";
    throw error;
  }

  const transporter = createTransport();
  try {
    return await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html,
      text,
    });
  } catch (error) {
    console.error(
      "Email delivery failed:",
      JSON.stringify({
        emailType: subject,
        recipientMasked: maskEmail(to),
        status: "FAILED",
        safeProviderCode: error.code || "UNKNOWN",
        timestamp: new Date().toISOString(),
      })
    );
    throw error;
  }
};

const maskEmail = (email) => {
  const [name, domain] = String(email).split("@");
  if (!domain) return "[masked]";
  return `${name.slice(0, 2)}***@${domain}`;
};

export const sendInvitationEmail = async ({
  to,
  name,
  universityName,
  token,
}) => {
  const baseUrl = (process.env.FRONTEND_URL || "http://localhost:5173").replace(
    /\/$/,
    ""
  );
  const activationUrl = `${baseUrl}/accept-invitation?token=${encodeURIComponent(token)}`;
  const safeName = escapeHtml(name);
  const safeUniversity = escapeHtml(universityName);

  return sendMail({
    to,
    subject: "CampusConnect — Accept Invitation & Set Password",
    html: `
      <div style="margin:0;padding:32px;background:#080b18;color:#f8fafc;font-family:Arial,sans-serif">
        <div style="max-width:600px;margin:auto;padding:32px;border:1px solid #29304c;border-radius:18px;background:#151d32">
          <h1 style="margin:0;color:#aebaff;font-size:24px">${campusLogo}</h1>
          <h2 style="margin-top:28px">Welcome, ${safeName}</h2>
          <p>You have been appointed as a University Administrator for <strong>${safeUniversity}</strong>.</p>
          <p>Create your secure password to activate your account. This invitation expires in 24 hours and can be used only once.</p>
          <a href="${activationUrl}" style="display:inline-block;margin:20px 0;padding:13px 18px;border-radius:10px;background:#627eea;color:#fff;text-decoration:none;font-weight:bold">Accept Invitation &amp; Set Password</a>
          <p style="color:#a6b1c8;font-size:13px">If the button does not work, use this link:<br>${escapeHtml(activationUrl)}</p>
          <p style="color:#a6b1c8;font-size:12px">Do not share this invitation link. If you did not expect this invitation, contact the platform administrator.</p>
        </div>
      </div>
    `,
    text: `CampusConnect invitation\n\nWelcome ${name}\nUniversity: ${universityName}\nSet up your account: ${activationUrl}\nThis invitation expires in 24 hours and can be used once.`,
  });
};

export const sendUniversityRegistrationEmail = async ({
  to,
  universityName,
}) => {
  const safeUniversity = escapeHtml(universityName);
  const text = `Hello,\n\nWe are pleased to inform you that your university has been successfully registered on CampusConnect.\n\nCampusConnect helps universities connect students with extracurricular activities, events and campus experiences.\n\nYour university is now registered on the platform.\n\nTo begin managing your university workspace, a University Administrator account must be created by the Platform Administrator. The administrator will receive a separate secure invitation to activate their account and create their password.\n\nThank you for joining CampusConnect.\n\nBest regards,\nCampusConnect Team`;

  return sendMail({
    to,
    subject: "Welcome to CampusConnect — University Registration Successful",
    html: `
      <div style="margin:0;padding:32px;background:#080b18;color:#f8fafc;font-family:Arial,sans-serif">
        <div style="max-width:600px;margin:auto;padding:32px;border:1px solid #29304c;border-radius:18px;background:#151d32">
          <h1 style="margin:0;color:#aebaff;font-size:24px">${campusLogo}</h1>
          <p>Hello,</p>
          <p>We are pleased to inform you that <strong>${safeUniversity}</strong> has been successfully registered on CampusConnect.</p>
          <p>CampusConnect helps universities connect students with extracurricular activities, events and campus experiences.</p>
          <p>Your university is now registered on the platform.</p>
          <p>To begin managing your university workspace, a University Administrator account must be created by the Platform Administrator. The administrator will receive a separate secure invitation to activate their account and create their password.</p>
          <p>Thank you for joining CampusConnect.</p>
          <p>Best regards,<br>CampusConnect Team</p>
        </div>
      </div>
    `,
    text,
  });
};

export const sendPasswordResetEmail = async ({ to, name, token }) => {
  const baseUrl = (process.env.FRONTEND_URL || "http://localhost:5173").replace(
    /\/$/,
    ""
  );
  const resetUrl = `${baseUrl}/reset-password?token=${encodeURIComponent(token)}`;

  return sendMail({
    to,
    subject: "Reset your CampusConnect password",
    html: `
      <div style="margin:0;padding:32px;background:#080b18;color:#f8fafc;font-family:Arial,sans-serif">
        <div style="max-width:600px;margin:auto;padding:32px;border:1px solid #29304c;border-radius:18px;background:#151d32">
          <h1 style="margin:0;color:#aebaff;font-size:24px">${campusLogo}</h1>
          <h2 style="margin-top:28px">Reset your password</h2>
          <p>Hello ${escapeHtml(name)}, use this link to choose a new CampusConnect password.</p>
          <p>This link expires in 30 minutes and can be used only once.</p>
          <a href="${resetUrl}" style="display:inline-block;margin:20px 0;padding:13px 18px;border-radius:10px;background:#627eea;color:#fff;text-decoration:none;font-weight:bold">Reset Password</a>
          <p style="color:#a6b1c8;font-size:13px">Fallback link:<br>${escapeHtml(resetUrl)}</p>
          <p style="color:#a6b1c8;font-size:12px">If you did not request this reset, ignore this email and keep your current password.</p>
        </div>
      </div>
    `,
    text: `CampusConnect password reset\n\nHello ${name}\nReset your password: ${resetUrl}\nThis link expires in 30 minutes and can be used once.\nIf you did not request this reset, ignore this email.`,
  });
};
