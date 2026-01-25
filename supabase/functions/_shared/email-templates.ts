// Shared email templates for Compliance Compass App

export const emailStyles = {
  container: `
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
    max-width: 600px;
    margin: 0 auto;
    padding: 40px 20px;
    background-color: #f8fafc;
  `,
  card: `
    background-color: #ffffff;
    border-radius: 12px;
    padding: 32px;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  `,
  header: `
    text-align: center;
    margin-bottom: 24px;
  `,
  logo: `
    width: 120px;
    height: auto;
    margin-bottom: 16px;
  `,
  title: `
    color: #1a365d;
    font-size: 24px;
    font-weight: bold;
    margin: 0 0 8px 0;
  `,
  subtitle: `
    color: #64748b;
    font-size: 14px;
    margin: 0;
  `,
  content: `
    color: #334155;
    font-size: 16px;
    line-height: 1.6;
  `,
  button: `
    display: inline-block;
    background-color: #1a365d;
    color: #ffffff;
    padding: 14px 28px;
    border-radius: 8px;
    text-decoration: none;
    font-weight: 600;
    margin: 24px 0;
  `,
  buttonSecondary: `
    display: inline-block;
    background-color: #f59e0b;
    color: #ffffff;
    padding: 14px 28px;
    border-radius: 8px;
    text-decoration: none;
    font-weight: 600;
    margin: 24px 0;
  `,
  alert: `
    background-color: #fef3c7;
    border-left: 4px solid #f59e0b;
    padding: 16px;
    border-radius: 0 8px 8px 0;
    margin: 20px 0;
  `,
  alertUrgent: `
    background-color: #fee2e2;
    border-left: 4px solid #ef4444;
    padding: 16px;
    border-radius: 0 8px 8px 0;
    margin: 20px 0;
  `,
  alertSuccess: `
    background-color: #d1fae5;
    border-left: 4px solid #10b981;
    padding: 16px;
    border-radius: 0 8px 8px 0;
    margin: 20px 0;
  `,
  footer: `
    text-align: center;
    margin-top: 32px;
    padding-top: 24px;
    border-top: 1px solid #e2e8f0;
    color: #64748b;
    font-size: 12px;
  `,
  footerLink: `
    color: #1a365d;
    text-decoration: none;
  `,
  list: `
    margin: 16px 0;
    padding-left: 20px;
  `,
  listItem: `
    margin: 8px 0;
    color: #334155;
  `,
  highlight: `
    color: #1a365d;
    font-weight: 600;
  `,
  tagline: `
    color: #f59e0b;
    font-size: 11px;
    font-weight: 600;
    margin-top: 8px;
  `,
};

const baseUrl = "https://fdc-compliance-toolkit.lovable.app";

function getEmailWrapper(content: string): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc;">
  <div style="${emailStyles.container}">
    <div style="${emailStyles.card}">
      <div style="${emailStyles.header}">
        <img src="${baseUrl}/favicon.png" alt="Compliance Compass App" style="${emailStyles.logo}" />
        <p style="${emailStyles.tagline}">We SERVE — Stewardship • Excellence • Respect • Vision • Empowerment</p>
      </div>
      ${content}
    </div>
    <div style="${emailStyles.footer}">
      <p>© ${new Date().getFullYear()} Compliance Compass App. All rights reserved.</p>
      <p>
        <a href="${baseUrl}" style="${emailStyles.footerLink}">Visit our app</a> • 
        <a href="https://focuseddrivencompliance.com" style="${emailStyles.footerLink}">Our Services</a>
      </p>
    </div>
  </div>
</body>
</html>
  `;
}

// Welcome & Onboarding Email
export function getWelcomeEmail(firstName: string, agencyName: string): { subject: string; html: string } {
  const content = `
    <h1 style="${emailStyles.title}">Welcome to Compliance Compass App, ${firstName}!</h1>
    <p style="${emailStyles.subtitle}">Your journey to audit-ready compliance starts now</p>
    
    <div style="${emailStyles.content}">
      <p>Thank you for joining us at <strong>${agencyName}</strong>. We're excited to help you stay compliant and audit-ready without the guesswork.</p>
      
      <div style="${emailStyles.alertSuccess}">
        <strong>🎉 Your account is ready!</strong><br>
        You can now access all the tools and features in the FDC Compliance Toolkit.
      </div>
      
      <h3 style="color: #1a365d; margin-top: 24px;">Here's what you can do:</h3>
      <ul style="${emailStyles.list}">
        <li style="${emailStyles.listItem}"><strong>Compliance Snapshot</strong> – Assess your agency's compliance status</li>
        <li style="${emailStyles.listItem}"><strong>Certification Tracker</strong> – Monitor staff certifications and expirations</li>
        <li style="${emailStyles.listItem}"><strong>I WILL Tracker</strong> – Set and track compliance commitments</li>
        <li style="${emailStyles.listItem}"><strong>Compliance Calendar</strong> – Never miss a deadline</li>
        <li style="${emailStyles.listItem}"><strong>Document Vault</strong> – Securely store compliance documents</li>
      </ul>
      
      <div style="text-align: center;">
        <a href="${baseUrl}/dashboard" style="${emailStyles.button}">Go to Dashboard</a>
      </div>
      
      <p>If you have any questions, don't hesitate to reach out. We're here to help!</p>
    </div>
  `;
  
  return {
    subject: `Welcome to Compliance Compass App, ${firstName}!`,
    html: getEmailWrapper(content),
  };
}

// Certification Reminder Email
export function getCertificationReminderEmail(
  firstName: string,
  staffName: string,
  certificationName: string,
  expirationDate: string,
  daysUntilExpiration: number
): { subject: string; html: string } {
  const isUrgent = daysUntilExpiration <= 7;
  const alertStyle = isUrgent ? emailStyles.alertUrgent : emailStyles.alert;
  const urgencyText = isUrgent ? "⚠️ URGENT: " : "📋 Reminder: ";
  
  const content = `
    <h1 style="${emailStyles.title}">${urgencyText}Certification Expiring Soon</h1>
    <p style="${emailStyles.subtitle}">Action required for ${staffName}</p>
    
    <div style="${emailStyles.content}">
      <p>Hello ${firstName},</p>
      
      <div style="${alertStyle}">
        <strong>${staffName}'s ${certificationName}</strong> certification will expire on <strong>${expirationDate}</strong>.
        <br><br>
        <span style="font-size: 18px; font-weight: bold;">
          ${daysUntilExpiration} day${daysUntilExpiration !== 1 ? 's' : ''} remaining
        </span>
      </div>
      
      <h3 style="color: #1a365d;">Recommended Actions:</h3>
      <ul style="${emailStyles.list}">
        <li style="${emailStyles.listItem}">Schedule renewal training or examination</li>
        <li style="${emailStyles.listItem}">Gather required documentation</li>
        <li style="${emailStyles.listItem}">Submit renewal application to issuing organization</li>
        <li style="${emailStyles.listItem}">Update certification record once renewed</li>
      </ul>
      
      <div style="text-align: center;">
        <a href="${baseUrl}/certifications" style="${isUrgent ? emailStyles.buttonSecondary : emailStyles.button}">
          Update Certification
        </a>
      </div>
      
      <p>Keeping certifications current is essential for compliance. Don't let this slip through the cracks!</p>
    </div>
  `;
  
  return {
    subject: `${urgencyText}${staffName}'s ${certificationName} expires in ${daysUntilExpiration} days`,
    html: getEmailWrapper(content),
  };
}

// Compliance Alert Email
export function getComplianceAlertEmail(
  firstName: string,
  eventTitle: string,
  eventDate: string,
  eventType: string,
  description: string,
  daysUntilEvent: number
): { subject: string; html: string } {
  const isUrgent = daysUntilEvent <= 3;
  const alertStyle = isUrgent ? emailStyles.alertUrgent : emailStyles.alert;
  
  const eventTypeLabels: Record<string, string> = {
    deadline: "📅 Deadline",
    review: "🔍 Review",
    audit: "📊 Audit",
    training: "📚 Training",
    renewal: "🔄 Renewal",
  };
  
  const typeLabel = eventTypeLabels[eventType] || "📋 Event";
  
  const content = `
    <h1 style="${emailStyles.title}">${typeLabel} Coming Up</h1>
    <p style="${emailStyles.subtitle}">${eventTitle}</p>
    
    <div style="${emailStyles.content}">
      <p>Hello ${firstName},</p>
      
      <div style="${alertStyle}">
        <strong>${eventTitle}</strong><br>
        Date: <strong>${eventDate}</strong><br><br>
        <span style="font-size: 18px; font-weight: bold;">
          ${daysUntilEvent === 0 ? "Today!" : `${daysUntilEvent} day${daysUntilEvent !== 1 ? 's' : ''} away`}
        </span>
      </div>
      
      ${description ? `<p><strong>Details:</strong> ${description}</p>` : ''}
      
      <h3 style="color: #1a365d;">Be Prepared:</h3>
      <ul style="${emailStyles.list}">
        <li style="${emailStyles.listItem}">Review all related documentation</li>
        <li style="${emailStyles.listItem}">Ensure staff are informed and prepared</li>
        <li style="${emailStyles.listItem}">Complete any outstanding action items</li>
        <li style="${emailStyles.listItem}">Schedule time to address this event</li>
      </ul>
      
      <div style="text-align: center;">
        <a href="${baseUrl}/compliance-calendar" style="${emailStyles.button}">
          View Calendar
        </a>
      </div>
    </div>
  `;
  
  return {
    subject: `${typeLabel}: ${eventTitle} - ${daysUntilEvent === 0 ? 'Today!' : `${daysUntilEvent} days away`}`,
    html: getEmailWrapper(content),
  };
}

// I WILL Commitment Reminder Email
export function getIWillReminderEmail(
  firstName: string,
  intent: string,
  why: string | null,
  targetDate: string | null,
  progress: number,
  daysRemaining: number | null
): { subject: string; html: string } {
  const progressBar = `
    <div style="background-color: #e2e8f0; border-radius: 9999px; height: 12px; overflow: hidden; margin: 16px 0;">
      <div style="background-color: #10b981; height: 100%; width: ${progress}%; border-radius: 9999px;"></div>
    </div>
  `;
  
  const content = `
    <h1 style="${emailStyles.title}">Your Commitment Check-In</h1>
    <p style="${emailStyles.subtitle}">Stay focused on what matters</p>
    
    <div style="${emailStyles.content}">
      <p>Hello ${firstName},</p>
      
      <p>Just checking in on your commitment:</p>
      
      <div style="${emailStyles.alert}">
        <strong style="font-size: 18px;">"I WILL ${intent}"</strong>
        ${why ? `<br><br><em>Why: ${why}</em>` : ''}
      </div>
      
      <h3 style="color: #1a365d;">Your Progress: ${progress}%</h3>
      ${progressBar}
      
      ${targetDate ? `
        <p>
          <strong>Target Date:</strong> ${targetDate}
          ${daysRemaining !== null ? `<br><em>${daysRemaining} day${daysRemaining !== 1 ? 's' : ''} remaining</em>` : ''}
        </p>
      ` : ''}
      
      <h3 style="color: #1a365d;">Keep Moving Forward:</h3>
      <ul style="${emailStyles.list}">
        <li style="${emailStyles.listItem}">Take one small step today toward your goal</li>
        <li style="${emailStyles.listItem}">Review your Learn, Implement, Launch phases</li>
        <li style="${emailStyles.listItem}">Reach out to your accountability partners</li>
        <li style="${emailStyles.listItem}">Update your progress to stay motivated</li>
      </ul>
      
      <div style="text-align: center;">
        <a href="${baseUrl}/iwill" style="${emailStyles.button}">
          Update Progress
        </a>
      </div>
      
      <p><em>"The secret of getting ahead is getting started."</em></p>
    </div>
  `;
  
  return {
    subject: `Commitment Check-In: "I WILL ${intent.substring(0, 40)}${intent.length > 40 ? '...' : ''}"`,
    html: getEmailWrapper(content),
  };
}

// Onboarding Follow-up Email (Day 3)
export function getOnboardingFollowUpEmail(firstName: string): { subject: string; html: string } {
  const content = `
    <h1 style="${emailStyles.title}">How's It Going, ${firstName}?</h1>
    <p style="${emailStyles.subtitle}">Let's make sure you're getting the most out of Compliance Compass</p>
    
    <div style="${emailStyles.content}">
      <p>It's been a few days since you joined Compliance Compass App, and we wanted to check in!</p>
      
      <div style="${emailStyles.alertSuccess}">
        <strong>💡 Quick Tip:</strong> Start with the Compliance Snapshot to identify your agency's strengths and areas for improvement.
      </div>
      
      <h3 style="color: #1a365d;">Have You Tried These Features Yet?</h3>
      <ul style="${emailStyles.list}">
        <li style="${emailStyles.listItem}"><strong>Compliance Snapshot</strong> – Get a quick assessment of your compliance status</li>
        <li style="${emailStyles.listItem}"><strong>Add Your First Staff Member</strong> – Start tracking certifications</li>
        <li style="${emailStyles.listItem}"><strong>Set an I WILL Commitment</strong> – Create accountability for your goals</li>
        <li style="${emailStyles.listItem}"><strong>Install the App</strong> – Access FDC on your mobile device</li>
      </ul>
      
      <div style="text-align: center;">
        <a href="${baseUrl}/snapshot" style="${emailStyles.button}">
          Take Compliance Snapshot
        </a>
      </div>
      
      <p>Remember, we're here to help you stay audit-ready without the guesswork. If you have questions, don't hesitate to reach out!</p>
    </div>
  `;
  
  return {
    subject: `${firstName}, here's how to get the most out of FDC`,
    html: getEmailWrapper(content),
  };
}

// Training Reminder Email
export function getTrainingReminderEmail(
  firstName: string,
  staffName: string,
  trainingName: string,
  dueDate: string,
  daysUntilDue: number
): { subject: string; html: string } {
  const isUrgent = daysUntilDue <= 7;
  const alertStyle = isUrgent ? emailStyles.alertUrgent : emailStyles.alert;
  
  const content = `
    <h1 style="${emailStyles.title}">Training Due Soon</h1>
    <p style="${emailStyles.subtitle}">Required training for ${staffName}</p>
    
    <div style="${emailStyles.content}">
      <p>Hello ${firstName},</p>
      
      <div style="${alertStyle}">
        <strong>${trainingName}</strong> training for <strong>${staffName}</strong> is due on <strong>${dueDate}</strong>.
        <br><br>
        <span style="font-size: 18px; font-weight: bold;">
          ${daysUntilDue} day${daysUntilDue !== 1 ? 's' : ''} remaining
        </span>
      </div>
      
      <h3 style="color: #1a365d;">Action Items:</h3>
      <ul style="${emailStyles.list}">
        <li style="${emailStyles.listItem}">Schedule the training session</li>
        <li style="${emailStyles.listItem}">Ensure all materials are available</li>
        <li style="${emailStyles.listItem}">Document completion once finished</li>
      </ul>
      
      <div style="text-align: center;">
        <a href="${baseUrl}/training" style="${emailStyles.button}">
          View Training Status
        </a>
      </div>
    </div>
  `;
  
  return {
    subject: `Training Due: ${trainingName} for ${staffName} - ${daysUntilDue} days remaining`,
    html: getEmailWrapper(content),
  };
}

// New DODD Content Alert Email
export function getNewDODDContentEmail(
  firstName: string,
  newContent: { title: string; category: string; url: string }[]
): { subject: string; html: string } {
  const contentList = newContent.map(item => `
    <li style="${emailStyles.listItem}">
      <strong>${item.title}</strong><br>
      <span style="color: #64748b; font-size: 13px;">Category: ${item.category}</span><br>
      <a href="${item.url}" style="${emailStyles.footerLink}">View on DODD website →</a>
    </li>
  `).join("");

  const content = `
    <h1 style="${emailStyles.title}">🆕 New DODD Updates Detected</h1>
    <p style="${emailStyles.subtitle}">Stay informed about the latest programs and initiatives</p>
    
    <div style="${emailStyles.content}">
      <p>Hello ${firstName},</p>
      
      <div style="${emailStyles.alertSuccess}">
        <strong>We've detected ${newContent.length} new update${newContent.length !== 1 ? 's' : ''}</strong> from the Ohio Department of Developmental Disabilities website.
      </div>
      
      <h3 style="color: #1a365d;">New Content:</h3>
      <ul style="${emailStyles.list}">
        ${contentList}
      </ul>
      
      <h3 style="color: #1a365d;">Why This Matters:</h3>
      <ul style="${emailStyles.list}">
        <li style="${emailStyles.listItem}">New programs may offer additional funding opportunities</li>
        <li style="${emailStyles.listItem}">Rule changes may affect your compliance requirements</li>
        <li style="${emailStyles.listItem}">Updated initiatives can improve service delivery</li>
      </ul>
      
      <div style="text-align: center;">
        <a href="${baseUrl}/resources" style="${emailStyles.button}">
          View All Resources
        </a>
      </div>
      
      <p>Stay ahead of regulatory changes with Compliance Compass App!</p>
    </div>
  `;
  
  return {
    subject: `🆕 ${newContent.length} New DODD Update${newContent.length !== 1 ? 's' : ''} Detected`,
    html: getEmailWrapper(content),
  };
}
