/**
 * PowerPoint-style HTML export utility
 * Creates a downloadable HTML file styled like a presentation
 */

import { PDF_BRANDING } from "@/lib/pdfBranding";

export interface SlideContent {
  title: string;
  description: string;
  imageUrl?: string;
  steps?: string[];
  tips?: string[];
}

export interface PresentationOptions {
  title: string;
  subtitle?: string;
  slides: SlideContent[];
  onError?: (error: string) => void;
}

/**
 * Convert image URL to base64 data URL for embedding in HTML
 */
export async function imageToBase64(imageUrl: string): Promise<string | null> {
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
    img.src = imageUrl;
  });
}

/**
 * Generate a PowerPoint-style HTML presentation
 */
export async function generatePresentationHTML(options: PresentationOptions): Promise<string> {
  const { title, subtitle, slides } = options;
  const date = new Date().toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  // Convert all images to base64 for reliable embedding
  const slidesWithImages = await Promise.all(
    slides.map(async (slide) => ({
      ...slide,
      imageBase64: slide.imageUrl ? await imageToBase64(slide.imageUrl) : null
    }))
  );

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title}</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          background: #f5f5f5;
          color: #333;
        }
        
        .presentation {
          max-width: 1200px;
          margin: 0 auto;
          padding: 20px;
        }
        
        .slide {
          background: white;
          border-radius: 16px;
          margin-bottom: 40px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.1);
          overflow: hidden;
          page-break-after: always;
        }
        
        /* Cover Slide */
        .slide-cover {
          background: linear-gradient(135deg, ${PDF_BRANDING.primaryColor} 0%, #2d5a87 100%);
          color: white;
          min-height: 600px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          text-align: center;
          padding: 60px;
        }
        
        .slide-cover h1 {
          font-size: 56px;
          font-weight: 700;
          margin-bottom: 20px;
          text-shadow: 2px 2px 4px rgba(0,0,0,0.2);
        }
        
        .slide-cover h2 {
          font-size: 28px;
          font-weight: 400;
          opacity: 0.9;
          margin-bottom: 40px;
        }
        
        .slide-cover .meta {
          font-size: 16px;
          opacity: 0.8;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        
        .slide-cover .logo-badge {
          width: 80px;
          height: 80px;
          background: white;
          border-radius: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 30px;
          font-size: 40px;
        }
        
        /* Content Slides */
        .slide-content {
          display: grid;
          grid-template-columns: 1fr 1fr;
          min-height: 550px;
        }
        
        .slide-image {
          background: #f0f4f8;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px;
        }
        
        .slide-image img {
          max-width: 100%;
          max-height: 450px;
          border-radius: 12px;
          box-shadow: 0 8px 30px rgba(0,0,0,0.15);
        }
        
        .slide-text {
          padding: 50px;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }
        
        .slide-number {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          background: ${PDF_BRANDING.primaryColor};
          color: white;
          border-radius: 50%;
          font-weight: bold;
          font-size: 18px;
          margin-bottom: 20px;
        }
        
        .slide-text h2 {
          font-size: 36px;
          color: ${PDF_BRANDING.primaryColor};
          margin-bottom: 16px;
        }
        
        .slide-text .description {
          font-size: 18px;
          color: #666;
          line-height: 1.6;
          margin-bottom: 24px;
          padding: 16px;
          background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
          border-left: 4px solid ${PDF_BRANDING.primaryColor};
          border-radius: 0 8px 8px 0;
        }
        
        .slide-steps {
          margin-bottom: 24px;
        }
        
        .slide-steps h3 {
          font-size: 16px;
          color: ${PDF_BRANDING.primaryColor};
          margin-bottom: 12px;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        
        .slide-steps h3::before {
          content: "📋";
        }
        
        .steps-list {
          list-style: none;
          counter-reset: step;
        }
        
        .steps-list li {
          position: relative;
          padding: 10px 12px 10px 45px;
          margin: 6px 0;
          background: #f0f7ff;
          border-radius: 8px;
          font-size: 14px;
        }
        
        .steps-list li::before {
          content: counter(step);
          counter-increment: step;
          position: absolute;
          left: 10px;
          top: 50%;
          transform: translateY(-50%);
          width: 26px;
          height: 26px;
          background: ${PDF_BRANDING.primaryColor};
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          font-weight: bold;
        }
        
        .slide-tips {
          padding: 16px;
          background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
          border-radius: 12px;
          border-left: 4px solid ${PDF_BRANDING.accentColor};
        }
        
        .slide-tips h3 {
          font-size: 14px;
          color: #92400e;
          margin-bottom: 10px;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        
        .slide-tips h3::before {
          content: "💡";
        }
        
        .tips-list {
          list-style: none;
        }
        
        .tips-list li {
          font-size: 13px;
          color: #78350f;
          padding: 4px 0;
        }
        
        .tips-list li::before {
          content: "✓ ";
          color: ${PDF_BRANDING.accentColor};
          font-weight: bold;
        }
        
        /* End Slide */
        .slide-end {
          background: linear-gradient(135deg, ${PDF_BRANDING.primaryColor} 0%, #2d5a87 100%);
          color: white;
          min-height: 500px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          text-align: center;
          padding: 60px;
        }
        
        .slide-end h2 {
          font-size: 42px;
          margin-bottom: 16px;
        }
        
        .slide-end p {
          font-size: 20px;
          opacity: 0.9;
          margin-bottom: 30px;
        }
        
        .cta-box {
          background: rgba(255,255,255,0.15);
          padding: 30px 50px;
          border-radius: 16px;
          backdrop-filter: blur(10px);
        }
        
        .cta-box h3 {
          font-size: 24px;
          margin-bottom: 10px;
        }
        
        .cta-box a {
          display: inline-block;
          margin-top: 15px;
          padding: 12px 30px;
          background: white;
          color: ${PDF_BRANDING.primaryColor};
          text-decoration: none;
          border-radius: 8px;
          font-weight: 600;
          transition: transform 0.2s;
        }
        
        .footer {
          text-align: center;
          padding: 30px;
          color: #666;
          font-size: 12px;
          background: #f8f9fa;
          border-top: 1px solid #e9ecef;
        }
        
        .footer .brand {
          color: ${PDF_BRANDING.primaryColor};
          font-weight: 600;
        }
        
        /* Print styles */
        @media print {
          body { background: white; }
          .slide { 
            box-shadow: none; 
            page-break-after: always;
            margin-bottom: 0;
          }
          .presentation { padding: 0; }
        }
      </style>
    </head>
    <body>
      <div class="presentation">
        <!-- Cover Slide -->
        <div class="slide slide-cover">
          <div class="logo-badge">📋</div>
          <h1>${title}</h1>
          <h2>${subtitle || 'Complete Feature Guide'}</h2>
          <div class="meta">
            <span>${PDF_BRANDING.companyName}</span>
            <span>${PDF_BRANDING.appName}</span>
            <span>${date}</span>
          </div>
        </div>
        
        <!-- Content Slides -->
        ${slidesWithImages.map((slide, index) => `
          <div class="slide">
            <div class="slide-content">
              <div class="slide-image">
                ${slide.imageBase64 
                  ? `<img src="${slide.imageBase64}" alt="${slide.title}" />`
                  : `<div style="padding: 60px; text-align: center; color: #999;">
                       <div style="font-size: 48px; margin-bottom: 16px;">📸</div>
                       <div>Screenshot</div>
                     </div>`
                }
              </div>
              <div class="slide-text">
                <div class="slide-number">${index + 1}</div>
                <h2>${slide.title}</h2>
                <p class="description">${slide.description}</p>
                
                ${slide.steps && slide.steps.length > 0 ? `
                  <div class="slide-steps">
                    <h3>How to Use</h3>
                    <ol class="steps-list">
                      ${slide.steps.slice(0, 5).map(step => `<li>${step}</li>`).join('')}
                    </ol>
                  </div>
                ` : ''}
                
                ${slide.tips && slide.tips.length > 0 ? `
                  <div class="slide-tips">
                    <h3>Pro Tips</h3>
                    <ul class="tips-list">
                      ${slide.tips.slice(0, 3).map(tip => `<li>${tip}</li>`).join('')}
                    </ul>
                  </div>
                ` : ''}
              </div>
            </div>
          </div>
        `).join('')}
        
        <!-- End Slide -->
        <div class="slide slide-end">
          <h2>🎯 Ready to Get Started?</h2>
          <p>Access all features from your dashboard today.</p>
          <div class="cta-box">
            <h3>Need Support?</h3>
            <p style="font-size: 16px; opacity: 0.9;">Our compliance experts are here to help.</p>
            <a href="${PDF_BRANDING.website}">${PDF_BRANDING.website}</a>
          </div>
        </div>
        
        <!-- Footer -->
        <div class="footer">
          <p class="brand">${PDF_BRANDING.companyName} | ${PDF_BRANDING.appName}</p>
          <p style="margin-top: 8px;">${PDF_BRANDING.copyrightNotice}</p>
          <p style="margin-top: 4px; font-size: 10px; color: #999;">${PDF_BRANDING.trademarkNotice}</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

/**
 * Download presentation as HTML file (can be opened in browser or converted to PPTX)
 */
export async function downloadPresentation(options: PresentationOptions): Promise<void> {
  try {
    const html = await generatePresentationHTML(options);
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.href = url;
    link.download = `${options.title.replace(/\s+/g, '-').toLowerCase()}-presentation.html`;
    link.style.display = "none";
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error("Presentation generation failed:", error);
    if (options.onError) {
      options.onError("Failed to generate presentation. Please try again.");
    }
  }
}

/**
 * Open presentation in new window (for viewing/printing)
 */
export async function openPresentation(options: PresentationOptions): Promise<void> {
  try {
    const html = await generatePresentationHTML(options);
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    
    const printWindow = window.open(url, "_blank");
    
    if (!printWindow) {
      // Fallback: download instead
      await downloadPresentation(options);
      return;
    }
    
    // Clean up after delay
    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 60000);
  } catch (error) {
    console.error("Presentation view failed:", error);
    if (options.onError) {
      options.onError("Failed to open presentation. Please try downloading instead.");
    }
  }
}
