// One-off generator for the RUPSLB invitation letter PDF.
// Usage: node scripts/generate-invitation.js
const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

const OUT = path.join(process.cwd(), 'public', 'uploads', 'invitation-rupslb-2026-10-20.pdf');

const doc = new PDFDocument({ size: 'A4', margin: 60 });
doc.pipe(fs.createWriteStream(OUT));

const pageW = doc.page.width;
const margin = 60;
const contentW = pageW - margin * 2;

// ── Letterhead ──────────────────────────────────────────────
doc
  .circle(margin + 14, 82, 14)
  .fill('#FF6B00');
doc
  .fillColor('#FFFFFF')
  .font('Helvetica-Bold')
  .fontSize(16)
  .text('S', margin + 8.5, 73.5);
doc
  .fillColor('#111822')
  .fontSize(18)
  .text('PT SUMMA INVESTMENT FUND', margin + 40, 66)
  .font('Helvetica')
  .fontSize(8)
  .fillColor('#6B655E')
  .text('INSTITUTIONAL INVESTMENT & ASSET MANAGEMENT', margin + 40, 88);

doc
  .moveTo(margin, 115)
  .lineTo(pageW - margin, 115)
  .lineWidth(2)
  .strokeColor('#FF6B00')
  .stroke();
doc
  .moveTo(margin, 118)
  .lineTo(pageW - margin, 118)
  .lineWidth(0.5)
  .strokeColor('#111822')
  .stroke();

// ── Ref / date block ────────────────────────────────────────
doc
  .font('Helvetica')
  .fontSize(9)
  .fillColor('#374151');
doc.text('No.    : 012/SE-Corsec/X/2026', margin, 140);
doc.text('Re     : Invitation to the Extraordinary GMS', margin, 154);
doc.text('Attn.  : Stakeholders of PT Summa Investment Fund', margin, 168);

doc.text('Jakarta, 30 September 2026', margin, 140, { width: contentW, align: 'right' });

// ── Title ───────────────────────────────────────────────────
doc
  .font('Helvetica-Bold')
  .fontSize(17)
  .fillColor('#111822')
  .text('INVITATION', margin, 205, { width: contentW, align: 'center', characterSpacing: 3 });
doc
  .fontSize(11)
  .text('Extraordinary General Meeting of Shareholders (RUPSLB)', { width: contentW, align: 'center' });

doc
  .moveTo(pageW / 2 - 40, doc.y + 12)
  .lineTo(pageW / 2 + 40, doc.y + 12)
  .lineWidth(1)
  .strokeColor('#FF6B00')
  .stroke();

// ── Body ────────────────────────────────────────────────────
doc.moveDown(2);
doc
  .font('Helvetica')
  .fontSize(10)
  .fillColor('#374151')
  .text('Dear Shareholders,', margin, doc.y, { width: contentW })
  .moveDown(1)
  .text(
    'The Board of Directors of PT Summa Investment Fund ("the Company") hereby invites all stakeholders ' +
    'to attend the Extraordinary General Meeting of Shareholders ("the Meeting"), which will be held on:',
    margin, doc.y,
    { width: contentW, align: 'justify', lineGap: 3 }
  )
  .moveDown(1.5);

// ── Event details box ───────────────────────────────────────
const boxTop = doc.y;
doc
  .roundedRect(margin, boxTop, contentW, 92, 6)
  .fillAndStroke('#FAF7F0', '#E8E0D0');

doc.fillColor('#111822').font('Helvetica-Bold').fontSize(10);
const row = (label, value, y) => {
  doc.text(label, margin + 20, y);
  doc.text(':', margin + 95, y);
  doc.font('Helvetica').text(value, margin + 105, y);
  doc.font('Helvetica-Bold');
};
row('Day / Date', 'Tuesday, 20 October 2026', boxTop + 16);
row('Time', '10:00 WIB — until finished', boxTop + 34);
row('Venue', 'Ballroom Hotel Mulia, Jl. Asia Afrika, Senayan, Jakarta', boxTop + 52);
row('Format', 'Offline (in-person)', boxTop + 70);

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

// ── Signature ───────────────────────────────────────────────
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

// ── Footer ──────────────────────────────────────────────────
doc
  .moveTo(margin, 770)
  .lineTo(pageW - margin, 770)
  .lineWidth(0.5)
  .strokeColor('#D1D5DB')
  .stroke();
doc
  .font('Helvetica')
  .fontSize(7.5)
  .fillColor('#9CA3AF')
  .text(
    'PT Summa Investment Fund · Jakarta · This is a system-generated document and does not require a wet signature.',
    margin, 778, { width: contentW, align: 'center' }
  );

doc.end();
console.log('written:', OUT);
