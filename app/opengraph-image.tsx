import { ImageResponse } from 'next/og';
import { siteConfig } from '@/data/config';

/**
 * Default social share image (Open Graph / Twitter), generated on the fly so
 * you don't need to create a static 1200x630 file. Pages that pass a specific
 * `image` to buildMetadata (e.g. car pages) override this with the car photo.
 */
// The edge runtime is the supported/recommended runtime for ImageResponse.
// This one route renders on-demand (all other pages are static) — that's fine.
export const runtime = 'edge';
export const alt = `${siteConfig.brand} — Car rental in ${siteConfig.city}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '80px',
          background: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)',
          color: 'white',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ fontSize: 40, opacity: 0.85, display: 'flex', alignItems: 'center', gap: 12 }}>
          🚗 {siteConfig.brand}
        </div>
        <div style={{ fontSize: 72, fontWeight: 800, marginTop: 24, lineHeight: 1.1 }}>
          Car Rental in {siteConfig.city}
        </div>
        <div style={{ fontSize: 36, marginTop: 24, opacity: 0.9 }}>
          Book in seconds on WhatsApp · Full insurance · Free delivery
        </div>
      </div>
    ),
    { ...size },
  );
}
