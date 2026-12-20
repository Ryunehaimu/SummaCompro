import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { ALLOWED_IMAGE_TYPES, ALLOWED_VIDEO_TYPES, ALLOWED_DOCUMENT_TYPES, MAX_FILE_SIZE_BYTES } from '@/lib/validations';
import { apiHandler } from '@/lib/api-handler';

const ALLOWED_MIME_TYPES = new Set([...ALLOWED_IMAGE_TYPES, ...ALLOWED_VIDEO_TYPES, ...ALLOWED_DOCUMENT_TYPES]);
const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.svg', '.mp4', '.webm', '.pdf']);

export async function POST(request: NextRequest) {
  return apiHandler(request, async () => {
    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      // Oversized/malformed bodies throw before we can validate — report plainly.
      return NextResponse.json({ error: 'File too large or upload interrupted (10MB max).' }, { status: 413 });
    }
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file provided.' }, { status: 400 });
    }

    // 🔒 SECURITY: Validate file size
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json({ error: 'File size exceeds the 10MB limit.' }, { status: 413 });
    }

    // 🔒 SECURITY: Validate MIME type from Content-Type (browser-reported)
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json({ error: 'File type not allowed.' }, { status: 415 });
    }

    // 🔒 SECURITY: Validate file extension — double-check against MIME type
    const originalName = file.name.toLowerCase();
    const ext = path.extname(originalName);
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json({ error: 'File extension not allowed.' }, { status: 415 });
    }

    // 🔒 SECURITY: Sanitize filename — strip all special characters to prevent path traversal
    const safeName = path.basename(originalName).replace(/[^a-z0-9._-]/g, '_');
    const uniqueFilename = `${Date.now()}-${Math.round(Math.random() * 1e9)}-${safeName}`;

    let buffer: Buffer;
    try {
      buffer = Buffer.from(await file.arrayBuffer());
    } catch {
      return NextResponse.json({ error: 'Could not read the uploaded file.' }, { status: 400 });
    }
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');

    try {
      await fs.access(uploadDir);
    } catch {
      await fs.mkdir(uploadDir, { recursive: true });
    }

    // 🔒 SECURITY: Ensure the resolved path stays within the uploads directory
    const finalPath = path.resolve(uploadDir, uniqueFilename);
    if (!finalPath.startsWith(path.resolve(uploadDir))) {
      return NextResponse.json({ error: 'Invalid file path.' }, { status: 400 });
    }

    await fs.writeFile(finalPath, buffer);
    const fileUrl = `/uploads/${uniqueFilename}`;

    return NextResponse.json({ success: true, url: fileUrl });
  });
}

export async function GET(request: NextRequest) {
  return apiHandler(request, async () => {
    const publicDir = path.join(process.cwd(), 'public');
    const excludedPublicFiles = new Set(['file.svg', 'globe.svg', 'next.svg', 'vercel.svg', 'window.svg', 'Sugih Compro NEW.pdf']);

    const scanFolder = async (dir: string, urlPrefix: string, filterFn?: (name: string) => boolean) => {
      try {
        const entries = await fs.readdir(dir, { withFileTypes: true });
        const out = await Promise.all(
          entries
            .filter((e) => e.isFile() && ALLOWED_EXTENSIONS.has(path.extname(e.name).toLowerCase()) && (!filterFn || filterFn(e.name)))
            .map(async (e) => {
              const ext = path.extname(e.name).toLowerCase();
              const type = ext === '.mp4' || ext === '.webm' ? 'video' : ext === '.pdf' ? 'document' : 'image';
              const stat = await fs.stat(path.join(dir, e.name));
              return {
                name: urlPrefix === '/uploads' ? e.name : `${urlPrefix.replace(/^\//, '')}/${e.name}`.replace(/^\//, ''),
                url: `${urlPrefix}/${e.name}`.replace(/\/+/g, '/'),
                type,
                createdAt: stat.mtimeMs,
              };
            })
        );
        return out;
      } catch {
        return [];
      }
    };

    const [uploaded, projectAssets, rootAssets] = await Promise.all([
      scanFolder(path.join(publicDir, 'uploads'), '/uploads'),
      scanFolder(path.join(publicDir, 'projects'), '/projects'),
      scanFolder(publicDir, '', (name) => !excludedPublicFiles.has(name)),
    ]);

    const fileDetails = [...uploaded, ...projectAssets, ...rootAssets];

    // Sort by newest first
    fileDetails.sort((a, b) => b.createdAt - a.createdAt);

    return NextResponse.json({ files: fileDetails });
  });
}

// 🔒 SECURITY: Deleting is a non-GET mutation — middleware already requires ADMIN.
export async function DELETE(request: NextRequest) {
  return apiHandler(request, async () => {
    let body: { name?: unknown };
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
    }

    const { name } = body;

    // 🔒 SECURITY: basename strips any path segments — prevents ../ traversal
    if (typeof name !== 'string' || !name || path.basename(name) !== name || !ALLOWED_EXTENSIONS.has(path.extname(name.toLowerCase()))) {
      return NextResponse.json({ error: 'Invalid file name.' }, { status: 400 });
    }

    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    const filePath = path.resolve(uploadDir, name);
    if (!filePath.startsWith(path.resolve(uploadDir))) {
      return NextResponse.json({ error: 'Invalid file path.' }, { status: 400 });
    }

    try {
      await fs.unlink(filePath);
    } catch {
      return NextResponse.json({ error: 'File not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  });
}
