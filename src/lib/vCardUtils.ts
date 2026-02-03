// vCard generation and parsing utilities

export interface VCardData {
  fullName: string;
  title?: string;
  company?: string;
  email?: string;
  phone?: string;
  website?: string;
  linkedinUrl?: string;
  twitterHandle?: string;
  bio?: string;
  userId?: string; // For app user identification
}

/**
 * Generate vCard string from data
 */
export function generateVCard(data: VCardData): string {
  const lines: string[] = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${escapeVCardValue(data.fullName)}`,
    `N:${escapeVCardValue(data.fullName)};;;;`,
  ];

  if (data.title) {
    lines.push(`TITLE:${escapeVCardValue(data.title)}`);
  }

  if (data.company) {
    lines.push(`ORG:${escapeVCardValue(data.company)}`);
  }

  if (data.email) {
    lines.push(`EMAIL;TYPE=WORK:${escapeVCardValue(data.email)}`);
  }

  if (data.phone) {
    lines.push(`TEL;TYPE=WORK:${escapeVCardValue(data.phone)}`);
  }

  if (data.website) {
    lines.push(`URL:${escapeVCardValue(data.website)}`);
  }

  if (data.linkedinUrl) {
    lines.push(`X-SOCIALPROFILE;TYPE=linkedin:${escapeVCardValue(data.linkedinUrl)}`);
  }

  if (data.twitterHandle) {
    lines.push(`X-SOCIALPROFILE;TYPE=twitter:https://twitter.com/${escapeVCardValue(data.twitterHandle.replace("@", ""))}`);
  }

  if (data.bio) {
    lines.push(`NOTE:${escapeVCardValue(data.bio)}`);
  }

  // Add custom field for app user ID (for member network detection)
  if (data.userId) {
    lines.push(`X-APP-USER-ID:${data.userId}`);
  }

  lines.push("END:VCARD");

  return lines.join("\r\n");
}

/**
 * Parse vCard string to data object
 */
export function parseVCard(vCardString: string): VCardData | null {
  try {
    const lines = vCardString.split(/\r\n|\n|\r/);
    const data: VCardData = {
      fullName: "",
    };

    for (const line of lines) {
      const colonIndex = line.indexOf(":");
      if (colonIndex === -1) continue;

      const key = line.substring(0, colonIndex).toUpperCase();
      const value = unescapeVCardValue(line.substring(colonIndex + 1));

      if (key === "FN" || key.startsWith("FN;")) {
        data.fullName = value;
      } else if (key === "N" || key.startsWith("N;")) {
        // Only use N if FN not set
        if (!data.fullName) {
          const parts = value.split(";");
          data.fullName = [parts[1], parts[0]].filter(Boolean).join(" ").trim() || value;
        }
      } else if (key === "TITLE" || key.startsWith("TITLE;")) {
        data.title = value;
      } else if (key === "ORG" || key.startsWith("ORG;")) {
        data.company = value.split(";")[0];
      } else if (key.includes("EMAIL")) {
        data.email = value;
      } else if (key.includes("TEL")) {
        data.phone = value;
      } else if (key === "URL" || key.startsWith("URL;")) {
        data.website = value;
      } else if (key.includes("X-SOCIALPROFILE") && key.includes("LINKEDIN")) {
        data.linkedinUrl = value;
      } else if (key.includes("X-SOCIALPROFILE") && key.includes("TWITTER")) {
        const match = value.match(/twitter\.com\/([^\/]+)/i);
        data.twitterHandle = match ? `@${match[1]}` : value;
      } else if (key === "NOTE" || key.startsWith("NOTE;")) {
        data.bio = value;
      } else if (key === "X-APP-USER-ID") {
        data.userId = value;
      }
    }

    return data.fullName ? data : null;
  } catch (error) {
    console.error("Error parsing vCard:", error);
    return null;
  }
}

/**
 * Escape special characters for vCard format
 */
function escapeVCardValue(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

/**
 * Unescape vCard special characters
 */
function unescapeVCardValue(value: string): string {
  return value
    .replace(/\\n/g, "\n")
    .replace(/\\,/g, ",")
    .replace(/\\;/g, ";")
    .replace(/\\\\/g, "\\");
}

/**
 * Convert VCardData to contact input format
 */
export function vCardToContactInput(vCard: VCardData) {
  return {
    full_name: vCard.fullName,
    title: vCard.title,
    company: vCard.company,
    email: vCard.email,
    phone: vCard.phone,
    website: vCard.website,
    linkedin_url: vCard.linkedinUrl,
    twitter_handle: vCard.twitterHandle,
    notes: vCard.bio,
    source_user_id: vCard.userId,
  };
}

/**
 * Generate QR code data URL from vCard
 */
export function generateQRCodeData(data: VCardData): string {
  return generateVCard(data);
}
