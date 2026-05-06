/**
 * Implements the k-anonymity SHA-1 range search for Have I Been Pwned API.
 */

async function sha1(message: string): Promise<string> {
  const msgUint8 = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-1', msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
}

export interface BreachInfo {
  count: number;
  isBreached: boolean;
  error?: string;
}

export async function checkBreach(password: string): Promise<BreachInfo> {
  if (!password) return {count: 0, isBreached: false};

  try {
    const hash = await sha1(password);
    const prefix = hash.substring(0, 5);
    const suffix = hash.substring(5);

    const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`);
    if (!response.ok) {
      if (response.status === 429) throw new Error('API Rate Limited');
      throw new Error('Connection Failed');
    }

    const text = await response.text();
    const lines = text.split('\n');

    for (const line of lines) {
      const [hashSuffix, count] = line.split(':');
      if (hashSuffix === suffix) {
        return {
          count: parseInt(count, 10),
          isBreached: true,
        };
      }
    }

    return {count: 0, isBreached: false};
  } catch (error) {
    console.error('Error checking HIBP:', error);
    return {
      count: 0, 
      isBreached: false, 
      error: error instanceof Error ? error.message : 'Database Offline'
    };
  }
}
