// Shared PDF branding for Focused Driven Compliance, LLC
import fdcLogo from "@/assets/fdc-logo.png";
import focusOSLogo from "@/assets/focusos-logo.png";

export const PDF_BRANDING = {
  companyName: "Focused Driven Compliance, LLC",
  appName: "FocusOS™",
  appNameShort: "FocusOS™",
  appNameFull: "FocusOS — The Compliance Operating System",
  appTagline: "The Compliance Operating System for Ohio HCBS Providers",
  appNameLegacy: "Compliance Compass App™", // Keep for backward compatibility
  website: "www.focusdrivencompliance.com",
  primaryColor: "#1e3a5f",
  accentColor: "#f59e0b",
  greenColor: "#22c55e",
  yellowColor: "#eab308",
  redColor: "#ef4444",
  logo: fdcLogo,
  appLogo: focusOSLogo, // FocusOS app logo
  // Proprietary Frameworks
  frameworks: {
    iCant: "I CAN'T™ Barrier Assessment Framework",
    iWill: "I WILL™ Action Framework",
    bridge: "Bridge to Action™ Methodology",
    scaleEffect: "SCALE Effect™ Blueprint",
    serve: "SERVE™ Values Framework",
  },
  // Legal notices
  trademarkNotice: "FocusOS™, I CAN'T™, I WILL™, Bridge to Action™, SCALE Effect™, and SERVE™ are trademarks of Focused Driven Compliance, LLC.",
  copyrightNotice: `© ${new Date().getFullYear()} Focused Driven Compliance, LLC. All rights reserved.`,
  proprietaryNotice: "This application contains proprietary methodologies and intellectual property protected under applicable laws. Unauthorized reproduction, distribution, or use is strictly prohibited.",
  // Watermark settings
  watermark: {
    text: "PROPRIETARY & CONFIDENTIAL",
    subtext: "© Focused Driven Compliance, LLC",
    opacity: 0.08,
    rotation: -30,
    fontSize: "48px",
    color: "#1e3a5f",
  },
};

export const getPDFHeader = (title: string, subtitle?: string) => `
  <div class="pdf-header">
    <div class="header-left">
      <img src="${fdcLogo}" class="logo" alt="FDC Logo" />
      <div class="company-info">
        <h1>${PDF_BRANDING.companyName}</h1>
        <p class="app-name">${PDF_BRANDING.appName}</p>
      </div>
    </div>
    <div class="header-right">
      <h2>${title}</h2>
      ${subtitle ? `<p>${subtitle}</p>` : ""}
    </div>
  </div>
`;

export const getPDFFooter = () => `
  <div class="pdf-footer">
    <div class="footer-legal">
      <span class="footer-brand">${PDF_BRANDING.companyName} | ${PDF_BRANDING.appName}</span>
      <span class="footer-trademark">${PDF_BRANDING.trademarkNotice}</span>
    </div>
    <span class="footer-date">Generated: ${new Date().toLocaleDateString()}</span>
  </div>
`;

export const getPDFHeaderStyles = () => `
  .pdf-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 15px;
    border-bottom: 3px solid ${PDF_BRANDING.primaryColor};
    margin-bottom: 25px;
  }
  .header-left {
    display: flex;
    align-items: center;
    gap: 15px;
  }
  .logo {
    width: 50px;
    height: auto;
  }
  .company-info h1 {
    font-size: 14pt;
    color: ${PDF_BRANDING.primaryColor};
    font-weight: 700;
    margin: 0 0 2px 0;
  }
  .company-info .app-name {
    font-size: 10pt;
    color: ${PDF_BRANDING.accentColor};
    font-weight: 600;
    margin: 0;
  }
  .header-right {
    text-align: right;
  }
  .header-right h2 {
    font-size: 14pt;
    color: ${PDF_BRANDING.primaryColor};
    margin: 0 0 4px 0;
  }
  .header-right p {
    font-size: 9pt;
    color: #666;
    margin: 0;
  }
  .pdf-footer {
    margin-top: 30px;
    padding-top: 15px;
    border-top: 2px solid ${PDF_BRANDING.primaryColor};
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    font-size: 9pt;
    color: #666;
  }
  .footer-legal {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .footer-brand {
    color: ${PDF_BRANDING.primaryColor};
    font-weight: 600;
  }
  .footer-trademark {
    font-size: 7pt;
    color: #999;
    max-width: 400px;
  }
`;

// Helper to convert logo to base64 for PDF generation
export const getBase64Logo = (): Promise<string | null> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          resolve(canvas.toDataURL("image/png"));
        } else {
          resolve(null);
        }
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = fdcLogo;
  });
};
