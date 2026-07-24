import { NextResponse, type NextRequest } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { getSession } from '@/lib/auth';

/**
 * POST /api/admin/upload — save a car photo to /public/cars/uploads.
 *
 * NOTE: writing to /public works locally and on any persistent server. On
 * serverless hosts (Vercel) the filesystem is read-only/ephemeral — use image
 * URLs there (or wire this route to Vercel Blob/S3 later).
 */

const MAX_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

export async function POST(request: NextRequest) {
  // Auth check — this route mutates the filesystem. Any authenticated user
  // (agency staff/owner or superadmin) may upload; the resulting URL is only
  // referenced from a car the caller then saves through a tenant-scoped action.
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 });
  }
  if (!ALLOWED.includes(file.type)) {
    return NextResponse.json(
      { error: 'Only JPEG, PNG, WebP or AVIF images are allowed' },
      { status: 400 },
    );
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: 'Image is too large (max 5 MB)' }, { status: 400 });
  }

  // Sanitize the filename and make it unique.
  const ext = path.extname(file.name).toLowerCase() || '.jpg';
  const base = path
    .basename(file.name, ext)
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'car';
  const filename = `${Date.now()}-${base}${ext}`;

  const dir = path.join(process.cwd(), 'public', 'cars', 'uploads');
  await mkdir(dir, { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(dir, filename), buffer);

  // Public URL served by Next from /public.
  return NextResponse.json({ src: `/cars/uploads/${filename}` });
}
