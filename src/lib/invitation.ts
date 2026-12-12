import path from 'path';
import fs from 'fs/promises';
import PDFDocument from 'pdfkit';

export type InvitationEvent = {
  type?: string;
  title?: string;
  date?: string;   // ISO yyyy-mm-dd
  time?: string;   // HH:MM
  location?: string;
  meetingType?: string;
};

const MONTHS_ID = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const DAYS_ID = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const formatDateLong = (iso?: string): string => {
  const d = iso ? new Date(`${iso}T00:00:00`) : null;
  if (!d || isNaN(d.getTime())) return iso || '-';
  return `${DAYS_ID[d.getDay()]}, ${d.getDate()} ${MONTHS_ID[d.getMonth()]} ${d.getFullYear()}`;
};

const formatDateShort = (d: Date): string =>
  `${d.getDate()} ${MONTHS_ID[d.getMonth()]} ${d.getFullYear()}`;

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'event';

const meetingFormat = (t?: string) =>
  t === 'online' ? 'Online (virtual)' : t === 'hybrid' ? 'Hybrid' : 'Offline (in-person)';

/**
 * Generates an invitation-letter PDF for an investor announcement and writes
 * it to public/uploads. Returns the public URL of the generated file.
 */
export async function generateInvitationPdf(ev: InvitationEvent): Promise<string> {
  const filename = `invitation-${slugify(ev.type || 'event')}-${ev.date || Date.now()}.pdf`;
  const outPath = path.join(process.cwd(), 'public', 'uploads', filename);
  await fs.mkdir(path.dirname(outPath), { recursive: true });

  await new Promise<void>((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 60 });
    const stream = require('fs').createWriteStream(outPath) as NodeJS.WritableStream;
    doc.pipe(stream);
    stream.on('finish', () => resolve());
    stream.on('error', reject);

    const pageW = doc.page.width;
    const margin = 60;
    const contentW = pageW - margin * 2;

    // ── Letterhead ──────────────────────────────────────────
    doc.circle(margin + 14, 82, 14).fill('#9A7B4F');
    doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(16).text('S', margin + 8.5, 73.5);
    doc
      .fillColor('#1C1917')
      .fontSize(16)
      .text('PT SUMMA INVESTMENT FUND', margin + 40, 66)
      .font('Helvetica')
      .fontSize(8)
      .fillColor('#6B655E')
      .text('INSTITUTIONAL INVESTMENT & ASSET MANAGEMENT', margin + 40, 88);

    doc.moveTo(margin, 115).lineTo(pageW - margin, 115).lineWidth(2).strokeColor('#9A7B4F').stroke();
    doc.moveTo(margin, 118).lineTo(pageW - margin, 118).lineWidth(0.5).strokeColor('#1C1917').stroke();

    // ── Ref / date block ────────────────────────────────────
    const year = (ev.date || '').slice(0, 4) || String(new Date().getFullYear());
    doc.font('Helvetica').fontSize(9).fillColor('#374151');
    doc.text(`No.    : —/SIF-Corsec/${year}`, margin, 140);
    doc.text(`Re     : ${ev.type || 'Meeting'} Invitation`, margin, 154);
    doc.text('Attn.  : Stakeholders of PT Summa Investment Fund', margin, 168);
    doc.text(`Jakarta, ${formatDateShort(new Date())}`, margin, 140, { width: contentW, align: 'right' });

    // ── Title ───────────────────────────────────────────────
    doc
      .font('Helvetica-Bold')
      .fontSize(17)
      .fillColor('#111822')
      .text('INVITATION', margin, 205, { width: contentW, align: 'center', characterSpacing: 3 });
    doc
      .fontSize(11)
      .text(ev.title || ev.type || 'General Meeting of Shareholders', { width: contentW, align: 'center' });

    doc.moveTo(pageW / 2 - 40, doc.y + 12).lineTo(pageW / 2 + 40, doc.y + 12).lineWidth(1).strokeColor('#9A7B4F').stroke();

    // ── Body ────────────────────────────────────────────────
    doc.moveDown(2);
    doc
      .font('Helvetica')
      .fontSize(10)
      .fillColor('#374151')
      .text('Dear Stakeholders,', margin, doc.y, { width: contentW })
      .moveDown(1)
      .text(
        `The Board of Directors of PT Summa Investment Fund ("the Company") hereby invites all stakeholders ` +
        `to attend ${ev.title || 'the Meeting'}, which will be held on:`,
        margin, doc.y,
        { width: contentW, align: 'justify', lineGap: 3 }
      )
      .moveDown(1.5);

    // ── Event details box ───────────────────────────────────
    const boxTop = doc.y;
    doc.roundedRect(margin, boxTop, contentW, 92, 6).fillAndStroke('#FAF7F0', '#E8E0D0');

    doc.fillColor('#111822').font('Helvetica-Bold').fontSize(10);
    const row = (label: string, value: string, y: number) => {
      doc.text(label, margin + 20, y);
      doc.text(':', margin + 95, y);
      doc.font('Helvetica').text(value, margin + 105, y, { width: contentW - 125 });
      doc.font('Helvetica-Bold');
    };
    row('Day / Date', formatDateLong(ev.date), boxTop + 16);
    row('Time', ev.time ? `${ev.time} WIB — until finished` : '-', boxTop + 34);
    row('Venue', ev.location || '-', boxTop + 52);
    row('Format', meetingFormat(ev.meetingType), boxTop + 70);

    doc.y = boxTop + 110;
    doc
      .font('Helvetica')
      .fontSize(10)
      .fillColor('#374151')
      .text(
        'The Meeting agenda, rules of procedure, list of required documents, and the proxy form are ' +
        'available through the Investor Portal on the Company\'s official website or may be requested ' +
        'from the Corporate Secretary.',
        margin, doc.y,
        { width: contentW, align: 'justify', lineGap: 3 }
      )
      .moveDown(1)
      .text(
        'Shareholders or their authorized proxies are required to bring a valid identification card ' +
        '(KTP/passport) and, for institutional shareholders, the relevant corporate documents and a ' +
        'power of attorney in the prescribed format.',
        margin, doc.y,
        { width: contentW, align: 'justify', lineGap: 3 }
      )
      .moveDown(1)
      .text(
        'This invitation is issued in accordance with the applicable regulations of the Financial ' +
        'Services Authority (OJK) and the Company\'s Articles of Association.',
        margin, doc.y,
        { width: contentW, align: 'justify', lineGap: 3 }
      );

    // ── Signature ───────────────────────────────────────────
    doc.moveDown(3);
    const sigX = pageW - margin - 200;
    doc
      .font('Helvetica')
      .fontSize(10)
      .text('Yours faithfully,', sigX)
      .text('PT Summa Investment Fund', sigX)
      .moveDown(4)
      .font('Helvetica-Bold')
      .text('Corporate Secretary', sigX)
      .moveDown(0.3)
      .font('Helvetica')
      .fontSize(8)
      .fillColor('#6B7280')
      .text('corsec@summafund.co.id · www.summafund.co.id', sigX);

    // ── Footer ──────────────────────────────────────────────
    doc.moveTo(margin, 770).lineTo(pageW - margin, 770).lineWidth(0.5).strokeColor('#D1D5DB').stroke();
    doc
      .font('Helvetica')
      .fontSize(7.5)
      .fillColor('#9CA3AF')
      .text(
        'PT Summa Investment Fund · Jakarta · This is a system-generated document and does not require a wet signature.',
        margin, 778, { width: contentW, align: 'center' }
      );

    doc.end();
  });

  return `/uploads/${filename}`;
}
