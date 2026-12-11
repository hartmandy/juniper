import nodemailer from "nodemailer";

// Where wiki submissions are sent; defaults to the sending account.
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? process.env.SMTP_USER;

function getTransporter() {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) {
    throw new Error(
      "SMTP_USER and SMTP_PASS environment variables are required",
    );
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST ?? "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: { user, pass },
  });
}

function getFromAddress() {
  const user = process.env.SMTP_USER;
  if (!user) {
    throw new Error("SMTP_USER environment variable is required");
  }

  return process.env.SMTP_FROM ?? `Juniper Wildlife <${user}>`;
}

export interface WikiSubmissionData {
  authorName: string;
  authorEmail: string;
  authorPhone?: string;
  professionalTitle: string;
  organization: string;
  yearsExperience: string;
  bio: string;
  wikiTitle: string;
  summary: string;
  documentName?: string;
  imageCount: number;
  documentFile?: File;
  imageFiles?: File[];
}

export async function sendWikiSubmissionEmail(data: WikiSubmissionData) {
  const emailBody = `
New Wiki Submission Received
============================

PROFESSIONAL INFORMATION:
- Name: ${data.authorName}
- Email: ${data.authorEmail}
- Phone: ${data.authorPhone || "Not provided"}
- Title: ${data.professionalTitle}
- Organization: ${data.organization}
- Years of Experience: ${data.yearsExperience}

PROFESSIONAL BIO:
${data.bio}

WIKI CONTENT:
- Title: ${data.wikiTitle}
- Summary: ${data.summary}

ATTACHMENTS:
- Document: ${data.documentName || "None"}
- Images: ${data.imageCount} file(s)

ACTION REQUIRED:
Please review this submission and contact the author at ${data.authorEmail}

---
Submitted via Juniper Wildlife Wiki Submission Form
  `.trim();

  const attachments: { filename: string; content: Buffer }[] = [];

  if (data.documentFile && data.documentFile.size > 0) {
    const documentBuffer = await data.documentFile.arrayBuffer();
    attachments.push({
      filename: data.documentFile.name,
      content: Buffer.from(documentBuffer),
    });
  }

  if (data.imageFiles && data.imageFiles.length > 0) {
    for (const imageFile of data.imageFiles) {
      if (imageFile.size > 0) {
        const imageBuffer = await imageFile.arrayBuffer();
        attachments.push({
          filename: imageFile.name,
          content: Buffer.from(imageBuffer),
        });
      }
    }
  }

  const transporter = getTransporter();

  await transporter.sendMail({
    from: getFromAddress(),
    to: ADMIN_EMAIL,
    replyTo: data.authorEmail,
    subject: `New Wiki Submission: ${data.wikiTitle}`,
    text: emailBody,
    attachments: attachments.length > 0 ? attachments : undefined,
  });
}
