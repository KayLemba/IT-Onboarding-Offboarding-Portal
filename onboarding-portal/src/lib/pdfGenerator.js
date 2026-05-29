import jsPDF from 'jspdf';
import { STATUS_META } from './data';
import { progress, fmtDate } from './utils';
import logo from '../assets/exponent-logo-transparent.png';

export async function generatePDF(cas) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const W = 210, M = 18;
  let y = 0;

  const pct = progress(cas.checklist);
  const sm  = STATUS_META[cas.status];

  /* ── Header bar ── */
  doc.setFillColor(15, 25, 35);
  doc.rect(0, 0, W, 38, 'F');

  /* Logo on dark header — transparent PNG looks clean */
  try {
    const img = await loadImage(logo);
    doc.addImage(img, 'PNG', M, 6, 50, 25);
  } catch (_) {}

  /* Title */
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(255, 255, 255);
  doc.text(cas.type === 'onboarding' ? 'ONBOARDING REPORT' : 'OFFBOARDING REPORT', W - M, 16, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(160, 170, 185);
  doc.text('Exponent Bizolution — IT Department', W - M, 23, { align: 'right' });
  doc.text('Generated: ' + new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' }), W - M, 30, { align: 'right' });

  y = 48;

  /* ── Status badge ── */
  const badgeBg    = hexToRgb(sm.lightBg);
  const badgeColor = hexToRgb(sm.lightColor);
  doc.setFillColor(...badgeBg);
  doc.roundedRect(M, y, 38, 8, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...badgeColor);
  doc.text(sm.label.toUpperCase(), M + 19, y + 5.5, { align: 'center' });

  /* Progress bar */
  const bX = M + 44, bW = W - M - 44 - M;
  doc.setFillColor(230, 234, 240);
  doc.roundedRect(bX, y + 1, bW, 5.5, 2.5, 2.5, 'F');
  if (pct > 0) {
    doc.setFillColor(13, 122, 62);
    doc.roundedRect(bX, y + 1, Math.max(bW * pct / 100, 4), 5.5, 2.5, 2.5, 'F');
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(74, 85, 104);
  doc.text(pct + '% Complete', bX + bW + 3, y + 6);
  y += 17;

  /* ── Employee info block ── */
  doc.setFillColor(244, 245, 247);
  doc.roundedRect(M, y, W - M * 2, 44, 3, 3, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(15, 25, 35);
  doc.text(cas.employee_name, M + 6, y + 10);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(74, 85, 104);
  doc.text(cas.position + ' — ' + cas.department, M + 6, y + 17);

  const infoRows = [
    ['Email',         cas.email    || '—'],
    ['Phone',         cas.phone    || '—'],
    ['Supervisor',    cas.supervisor || '—'],
    [cas.type === 'onboarding' ? 'Start Date' : 'Last Working Day', fmtDate(cas.start_date)],
    ['Case Created',  fmtDate(cas.created_at)],
    ['Created By',    cas.created_by || '—'],
  ];
  infoRows.forEach(([k, v], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = M + 6 + col * 87, iy = y + 25 + row * 8;
    doc.setFont('helvetica', 'bold'); doc.setFontSize(7); doc.setTextColor(138, 150, 168);
    doc.text(k.toUpperCase(), x, iy);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(15, 25, 35);
    doc.text(String(v), x, iy + 5);
  });
  y += 53;

  /* ── Checklist ── */
  doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(15, 25, 35);
  doc.text('CHECKLIST ITEMS', M, y);
  doc.setDrawColor(192, 57, 43); doc.setLineWidth(0.5);
  doc.line(M, y + 2, M + 46, y + 2);
  y += 9;

  for (let idx = 0; idx < cas.checklist.length; idx++) {
    const item = cas.checklist[idx];
    if (y > 248) { doc.addPage(); y = 20; }
    doc.setFillColor(idx % 2 === 0 ? 248 : 255, idx % 2 === 0 ? 249 : 255, idx % 2 === 0 ? 251 : 255);
    doc.rect(M, y - 1, W - M * 2, 9.5, 'F');
    if (item.done) {
      doc.setFillColor(13, 122, 62);
      doc.roundedRect(M + 1, y + 0.5, 7, 7, 1.5, 1.5, 'F');
      doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(255, 255, 255);
      doc.text('\u2713', M + 4.5, y + 5.8, { align: 'center' });
    } else {
      doc.setDrawColor(203, 213, 225); doc.setLineWidth(0.5);
      doc.roundedRect(M + 1, y + 0.5, 7, 7, 1.5, 1.5, 'S');
    }
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(15, 25, 35);
    doc.text(item.label, M + 11, y + 5.5);
    if (item.done && item.done_by) {
      doc.setFont('helvetica', 'italic'); doc.setFontSize(7); doc.setTextColor(138, 150, 168);
      doc.text(`Completed by ${item.done_by}${item.done_at ? ' — ' + fmtDate(item.done_at) : ''}`, W - M - 2, y + 5.5, { align: 'right' });
    }
    y += 10;
  }

  /* ── Notes ── */
  if (cas.notes) {
    y += 6;
    if (y > 250) { doc.addPage(); y = 20; }
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(15, 25, 35);
    doc.text('NOTES', M, y);
    doc.setDrawColor(192, 57, 43); doc.setLineWidth(0.5);
    doc.line(M, y + 2, M + 18, y + 2);
    y += 8;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(74, 85, 104);
    const lines = doc.splitTextToSize(cas.notes, W - M * 2);
    doc.text(lines, M, y);
    y += lines.length * 5 + 8;
  }

  /* ── Signatures ── */
  y = Math.max(y + 10, 220);
  if (y > 240) { doc.addPage(); y = 20; }

  doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(15, 25, 35);
  doc.text('ACKNOWLEDGEMENT & SIGNOFF', M, y);
  doc.setDrawColor(192, 57, 43); doc.setLineWidth(0.5);
  doc.line(M, y + 2, M + 70, y + 2);
  y += 10;

  const sigW = (W - M * 2 - 10) / 2;
  const sigH = 24;
  const sigY = y;

  // Employee Signature box
  doc.setFillColor(248, 249, 251);
  doc.rect(M, sigY, sigW, sigH, 'F');
  if (cas.signature) {
    try { doc.addImage(cas.signature, 'PNG', M + 1, sigY + 1, sigW - 2, sigH - 2); } catch (_) {}
  } else {
    doc.setFont('helvetica', 'italic'); doc.setFontSize(7.5); doc.setTextColor(160, 170, 185);
    doc.text('Not yet signed', M + sigW / 2, sigY + sigH / 2 + 1, { align: 'center' });
  }

  // IT / HR Signoff box
  const sigX2 = M + sigW + 10;
  doc.setFillColor(248, 249, 251);
  doc.rect(sigX2, sigY, sigW, sigH, 'F');
  if (cas.it_signature) {
    try { doc.addImage(cas.it_signature, 'PNG', sigX2 + 1, sigY + 1, sigW - 2, sigH - 2); } catch (_) {}
  } else {
    doc.setFont('helvetica', 'italic'); doc.setFontSize(7.5); doc.setTextColor(160, 170, 185);
    doc.text('Awaiting signoff', sigX2 + sigW / 2, sigY + sigH / 2 + 1, { align: 'center' });
  }

  y = sigY + sigH;

  // Lines under boxes
  doc.setDrawColor(203, 213, 225); doc.setLineWidth(0.3);
  doc.line(M, y + 1, M + sigW, y + 1);
  doc.line(sigX2, y + 1, sigX2 + sigW, y + 1);

  // Labels
  doc.setFont('helvetica', 'bold'); doc.setFontSize(7.5); doc.setTextColor(74, 85, 104);
  doc.text('EMPLOYEE SIGNATURE', M, y + 6);
  doc.text('IT / HR AUTHORISED SIGNOFF', sigX2, y + 6);

  doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(15, 25, 35);
  doc.text(cas.employee_name, M, y + 12);
  doc.text('IT / HR Department — Exponent Bizolution', sigX2, y + 12);

  doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(138, 150, 168);
  doc.text('Date: ' + fmtDate(cas.start_date), M, y + 18);
  doc.text('Date: _______________', sigX2, y + 18);

  /* ── Footer on every page ── */
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFillColor(15, 25, 35);
    doc.rect(0, 284, W, 13, 'F');
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor(160, 170, 185);
    doc.text('CONFIDENTIAL — Exponent Bizolution IT Department', M, 291);
    doc.text(`Page ${i} of ${totalPages}`, W - M, 291, { align: 'right' });
  }

  doc.save(`${cas.type}_${cas.employee_name.replace(/\s+/g, '_')}.pdf`);
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload  = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function hexToRgb(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return [r, g, b];
}
