/**
 * Password Breach Checker using HaveIBeenPwned API
 * Uses k-anonymity model - only sends first 5 characters of SHA-1 hash
 * This is secure and doesn't expose the actual password
 */

async function sha1(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-1', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex.toUpperCase();
}

export interface BreachCheckResult {
  breached: boolean;
  count: number;
  error?: string;
}

/**
 * Check if a password has been found in known data breaches
 * Uses the HaveIBeenPwned Passwords API with k-anonymity
 * @param password - The password to check
 * @returns Object with breached status and occurrence count
 */
export async function checkPasswordBreach(password: string): Promise<BreachCheckResult> {
  try {
    // Generate SHA-1 hash of the password
    const hash = await sha1(password);
    
    // Split into prefix (first 5 chars) and suffix (rest)
    const prefix = hash.substring(0, 5);
    const suffix = hash.substring(5);
    
    // Query the API with only the prefix (k-anonymity)
    const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
      headers: {
        'Add-Padding': 'true' // Add padding to prevent response length analysis
      }
    });
    
    if (!response.ok) {
      console.error('HaveIBeenPwned API error:', response.status);
      return { breached: false, count: 0, error: 'Unable to check password security' };
    }
    
    const text = await response.text();
    const lines = text.split('\n');
    
    // Check if our suffix appears in the results
    for (const line of lines) {
      const [hashSuffix, countStr] = line.split(':');
      if (hashSuffix.trim() === suffix) {
        const count = parseInt(countStr.trim(), 10);
        return { breached: true, count };
      }
    }
    
    return { breached: false, count: 0 };
  } catch (error) {
    console.error('Error checking password breach:', error);
    return { breached: false, count: 0, error: 'Unable to verify password security' };
  }
}

/**
 * Format the breach count for display
 */
export function formatBreachCount(count: number): string {
  if (count >= 1000000) {
    return `${(count / 1000000).toFixed(1)} million`;
  } else if (count >= 1000) {
    return `${(count / 1000).toFixed(1)} thousand`;
  }
  return count.toString();
}
