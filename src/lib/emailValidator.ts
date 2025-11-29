// Common personal email domains to flag
const personalEmailDomains = new Set([
  'gmail.com',
  'yahoo.com',
  'hotmail.com',
  'outlook.com',
  'aol.com',
  'icloud.com',
  'mail.com',
  'protonmail.com',
  'zoho.com',
  'yandex.com',
  'gmx.com',
  'live.com',
  'msn.com',
  'me.com',
  'inbox.com',
  'fastmail.com',
]);

// Suspicious or low-quality domains
const suspiciousDomains = new Set([
  'mailinator.com',
  'guerrillamail.com',
  'tempmail.com',
  '10minutemail.com',
  'throwaway.email',
  'temp-mail.org',
  'fakeinbox.com',
  'getnada.com',
  'maildrop.cc',
]);

export interface EmailValidationResult {
  isValid: boolean;
  isBusinessEmail: boolean;
  isPersonalEmail: boolean;
  isSuspicious: boolean;
  domain: string;
  suggestion?: string;
}

export function validateEmailDomain(email: string): EmailValidationResult {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  if (!email || !emailRegex.test(email)) {
    return {
      isValid: false,
      isBusinessEmail: false,
      isPersonalEmail: false,
      isSuspicious: false,
      domain: '',
      suggestion: 'Please enter a valid email address',
    };
  }

  const domain = email.split('@')[1].toLowerCase();

  if (suspiciousDomains.has(domain)) {
    return {
      isValid: true,
      isBusinessEmail: false,
      isPersonalEmail: false,
      isSuspicious: true,
      domain,
      suggestion: 'Please use a permanent email address',
    };
  }

  if (personalEmailDomains.has(domain)) {
    return {
      isValid: true,
      isBusinessEmail: false,
      isPersonalEmail: true,
      isSuspicious: false,
      domain,
      suggestion: 'Consider using your agency or organization email for faster response',
    };
  }

  return {
    isValid: true,
    isBusinessEmail: true,
    isPersonalEmail: false,
    isSuspicious: false,
    domain,
  };
}

export function getEmailQualityScore(email: string): number {
  const result = validateEmailDomain(email);
  
  if (!result.isValid) return 0;
  if (result.isSuspicious) return 1;
  if (result.isPersonalEmail) return 5;
  if (result.isBusinessEmail) return 10;
  
  return 3;
}