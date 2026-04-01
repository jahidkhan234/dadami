import os from 'os';

// Helper to get primary IP address
export function getIpAddress() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]!) {
      if (
        !iface.internal &&
        (iface.family === 'IPv4' || iface.family === 'IPv6')
      ) {
        return iface.address;
      }
    }
  }
  return null;
}

/**
 * Retrieve OS and device info for audit (odit) report.
 * Returns: deviceName, location, ime, zoonId
 */
export async function getOSInfo() {
  const hostname = os.hostname();
  const ipAddress = getIpAddress();

  // On desktop/server, IME (International Mobile Equipment) is N/A. Use null.
  // "zoon id" is a typo, assuming "zone id" = timezone.
  let locationInfo = null;
  try {
    locationInfo = await getGeoLocation(ipAddress);
  } catch (e) {
    locationInfo = null;
  }

  return {
    deviceName: hostname || null,
    location: locationInfo
      ? [locationInfo.city, locationInfo.region, locationInfo.country]
          .filter(Boolean)
          .join(', ')
      : null,
    ime: null, // Not available on server/desktop device
    zoonId: locationInfo?.timezone || null,
    ipAddress
  };
}

export async function getGeoLocation(ipAddress: string | null) {
  try {
    if (
      !ipAddress ||
      ipAddress.startsWith('127.') ||
      ipAddress === '::1' ||
      ipAddress === '::ffff:127.0.0.1'
    ) {
      return null;
    }

    // 🔑 ipinfo.io থেকে টোকেন নাও (https://ipinfo.io/signup)
    const token = process.env.IPINFO_TOKEN;
    if (!token) {
      console.warn('Missing IPINFO_TOKEN in environment variables');
      return null;
    }

    const res = await fetch(`https://ipinfo.io/${ipAddress}?token=${token}`, {
      next: { revalidate: 60 * 60 } // cache 1 hour
    });

    if (!res.ok) return null;

    const data = await res.json();

    return {
      city: data.city || null,
      region: data.region || null,
      country: data.country || null,
      location: data.loc || null, // "lat,long"
      timezone: data.timezone || null,
      org: data.org || null
    };
  } catch (error) {
    console.error('Failed to get geo location:', error);
    return null;
  }
}

// IPINFO_TOKEN=your_ipinfo_token_here
