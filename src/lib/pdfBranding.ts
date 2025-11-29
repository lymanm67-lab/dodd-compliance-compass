// Shared PDF branding for Focused Driven Compliance Advisors, LLC
import fdcLogo from "@/assets/fdc-logo.png";

export const PDF_BRANDING = {
  companyName: "Focused Driven Compliance Advisors, LLC",
  appName: "Compliance Compass App",
  website: "www.focusdrivencompliance.com",
  primaryColor: "#1e3a5f",
  accentColor: "#f59e0b",
  greenColor: "#22c55e",
  yellowColor: "#eab308",
  redColor: "#ef4444",
  logo: fdcLogo,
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
      ${subtitle ? `<p>${subtitle}</p>` : ''}
    </div>
  </div>
`;

export const getPDFFooter = () => `
  <div class="pdf-footer">
    <span class="footer-brand">${PDF_BRANDING.companyName} | ${PDF_BRANDING.appName}</span>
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
    font-size: 9pt;
    color: #666;
  }
  .footer-brand {
    color: ${PDF_BRANDING.primaryColor};
    font-weight: 600;
  }
`;
