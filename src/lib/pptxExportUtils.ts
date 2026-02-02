/**
 * PowerPoint-style HTML export utility
 * Creates a downloadable HTML file styled like a presentation
 */

import { PDF_BRANDING } from "@/lib/pdfBranding";

export interface SlideContent {
  title: string;
  description: string;
  imageUrl?: string;
  iframeUrl?: string;
  steps?: string[];
  tips?: string[];
  slideType?: 'image' | 'iframe' | 'default';
}

// Photorealistic image prompts for slides 2-11
export const SLIDE_IMAGE_PROMPTS: Record<number, string> = {
  2: "Professional healthcare compliance officer reviewing documents on tablet, modern office, warm lighting, photorealistic",
  3: "Home care worker visiting elderly patient in comfortable living room, compassionate care, photorealistic",
  4: "Digital dashboard showing compliance metrics and analytics, modern interface, blue tones, photorealistic",
  5: "Team meeting in healthcare agency office, diverse staff discussing care plans, photorealistic",
  6: "Caregiver using mobile app for electronic visit verification check-in, modern smartphone, photorealistic",
  7: "Filing cabinet with organized compliance documents transforming into digital cloud storage, photorealistic",
  8: "Training session for direct support professionals, classroom setting, engaging presentation, photorealistic",
  9: "Billing specialist reviewing claims on computer screen, healthcare billing office, photorealistic",
  10: "Quality assurance team conducting audit review, professional setting, focused work, photorealistic",
  11: "Happy family receiving home care services, warm welcoming atmosphere, photorealistic"
};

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
    slides.map(async (slide, index) => ({
      ...slide,
      imageBase64: slide.imageUrl ? await imageToBase64(slide.imageUrl) : null,
      // Determine slide type based on index (1-indexed for display)
      effectiveSlideType: slide.slideType || (index >= 1 && index <= 10 ? 'image' : index >= 12 && index <= 35 ? 'iframe' : 'default')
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
        
        .iframe-container {
          width: 100%;
          position: relative;
        }
        
        .iframe-badge {
          position: absolute;
          top: -12px;
          left: 50%;
          transform: translateX(-50%);
          background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
          color: white;
          padding: 6px 16px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.5px;
          box-shadow: 0 4px 12px rgba(239, 68, 68, 0.4);
          z-index: 10;
          animation: pulse 2s infinite;
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.8; }
        }
        
        .image-placeholder, .iframe-placeholder {
          min-height: 300px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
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
                ${slide.effectiveSlideType === 'iframe' && slide.iframeUrl
                  ? `<div class="iframe-container">
                       <div class="iframe-badge">🔴 LIVE PREVIEW</div>
                       <iframe 
                         src="${slide.iframeUrl}" 
                         title="${slide.title}"
                         style="width: 100%; height: 400px; border: none; border-radius: 8px; box-shadow: 0 4px 20px rgba(0,0,0,0.15);"
                         loading="lazy"
                       ></iframe>
                     </div>`
                  : slide.imageBase64 
                    ? `<img src="${slide.imageBase64}" alt="${slide.title}" />`
                    : slide.effectiveSlideType === 'image'
                      ? `<div class="image-placeholder" style="padding: 40px; text-align: center; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 12px; color: white;">
                           <div style="font-size: 48px; margin-bottom: 16px;">🖼️</div>
                           <div style="font-size: 14px; opacity: 0.9;">Photorealistic Image</div>
                           <div style="font-size: 12px; opacity: 0.7; margin-top: 8px;">Slide ${index + 1}</div>
                         </div>`
                      : slide.effectiveSlideType === 'iframe'
                        ? `<div class="iframe-placeholder" style="padding: 40px; text-align: center; background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%); border-radius: 12px; color: white;">
                             <div style="font-size: 48px; margin-bottom: 16px;">📺</div>
                             <div style="font-size: 14px; opacity: 0.9;">Live App Preview</div>
                             <div style="font-size: 12px; opacity: 0.7; margin-top: 8px;">Interactive Demo</div>
                           </div>`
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
 * Download presentation as PowerPoint file
 */
export async function downloadPowerPoint(options: PresentationOptions): Promise<void> {
  try {
    const pptxgenjs = await import('pptxgenjs');
    const pptx = new pptxgenjs.default();
    
    pptx.title = options.title;
    pptx.author = PDF_BRANDING.companyName;
    pptx.subject = options.subtitle || 'Presentation';
    
    // Cover slide
    const coverSlide = pptx.addSlide();
    coverSlide.addText(options.title, {
      x: 0.5,
      y: 2,
      w: 9,
      h: 1.5,
      fontSize: 44,
      bold: true,
      color: 'FFFFFF',
      align: 'center',
    });
    coverSlide.addText(options.subtitle || '', {
      x: 0.5,
      y: 3.5,
      w: 9,
      h: 0.8,
      fontSize: 24,
      color: 'FFFFFF',
      align: 'center',
    });
    coverSlide.addText(`${PDF_BRANDING.companyName}\n${new Date().toLocaleDateString()}`, {
      x: 0.5,
      y: 4.5,
      w: 9,
      h: 0.8,
      fontSize: 14,
      color: 'FFFFFF',
      align: 'center',
    });
    coverSlide.background = { color: '1a365d' };
    
    // Content slides
    for (const slide of options.slides) {
      const contentSlide = pptx.addSlide();
      
      // Title
      contentSlide.addText(slide.title, {
        x: 0.5,
        y: 0.3,
        w: 9,
        h: 0.8,
        fontSize: 28,
        bold: true,
        color: '1a365d',
      });
      
      // Description
      contentSlide.addText(slide.description, {
        x: 0.5,
        y: 1.2,
        w: 9,
        h: 0.8,
        fontSize: 14,
        color: '666666',
      });
      
      // Steps/bullet points
      if (slide.steps && slide.steps.length > 0) {
        contentSlide.addText('Key Points:', {
          x: 0.5,
          y: 2.2,
          w: 4,
          h: 0.4,
          fontSize: 14,
          bold: true,
          color: '1a365d',
        });
        
        slide.steps.slice(0, 5).forEach((step, idx) => {
          contentSlide.addText(`${idx + 1}. ${step}`, {
            x: 0.5,
            y: 2.7 + (idx * 0.4),
            w: 4.5,
            h: 0.4,
            fontSize: 12,
            color: '333333',
          });
        });
      }
      
      // Tips
      if (slide.tips && slide.tips.length > 0) {
        contentSlide.addText('Pro Tips:', {
          x: 5.2,
          y: 2.2,
          w: 4,
          h: 0.4,
          fontSize: 14,
          bold: true,
          color: 'B45309',
        });
        
        slide.tips.slice(0, 3).forEach((tip, idx) => {
          contentSlide.addText(`✓ ${tip}`, {
            x: 5.2,
            y: 2.7 + (idx * 0.5),
            w: 4.3,
            h: 0.5,
            fontSize: 11,
            color: '78350F',
          });
        });
      }
    }
    
    // End slide
    const endSlide = pptx.addSlide();
    endSlide.addText('Ready to Get Started?', {
      x: 0.5,
      y: 2,
      w: 9,
      h: 1,
      fontSize: 36,
      bold: true,
      color: 'FFFFFF',
      align: 'center',
    });
    endSlide.addText(PDF_BRANDING.website, {
      x: 0.5,
      y: 3.2,
      w: 9,
      h: 0.6,
      fontSize: 18,
      color: 'FFFFFF',
      align: 'center',
    });
    endSlide.background = { color: '1a365d' };
    
    await pptx.writeFile({ fileName: `${options.title.replace(/\s+/g, '-').toLowerCase()}.pptx` });
  } catch (error) {
    console.error("PowerPoint generation failed:", error);
    if (options.onError) {
      options.onError("Failed to generate PowerPoint. Please try again.");
    }
  }
}

/**
 * Download presentation as PDF (opens print dialog)
 */
export async function downloadPDF(options: PresentationOptions): Promise<void> {
  try {
    const html = await generatePresentationHTML(options);
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    
    const printWindow = window.open(url, "_blank");
    
    if (!printWindow) {
      if (options.onError) {
        options.onError("Please allow popups to download PDF. Alternatively, use the Print View option.");
      }
      URL.revokeObjectURL(url);
      return;
    }
    
    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.print();
      }, 500);
    };
    
    // Clean up after delay
    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 60000);
  } catch (error) {
    console.error("PDF generation failed:", error);
    if (options.onError) {
      options.onError("Failed to generate PDF. Please try again.");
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
