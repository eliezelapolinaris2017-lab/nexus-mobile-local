import { readings, installationReadings, refrigerantLog } from './field-readings.js';

export function renderFieldPdf(jsPDF, { profile = {}, client = {}, asset = {}, report }) {
  const pdf = new jsPDF({ unit: 'pt', format: 'letter', compress: true });
  const margin = 42;
  const width = pdf.internal.pageSize.getWidth() - margin * 2;
  let y = margin;
  pdf.setProperties({ title: 'Informe técnico · ' + report.date, author: profile.businessName || 'Nova Cloud' });

  function text(value, { size = 11, bold = false, x = margin, space = width } = {}) {
    pdf.setFont('helvetica', bold ? 'bold' : 'normal');
    pdf.setFontSize(size);
    pdf.setTextColor(...(bold ? [46, 34, 100] : [32, 42, 58]));
    for (const line of pdf.splitTextToSize(String(value), space)) {
      ensure(size + 6);
      pdf.text(line, x, y + size);
      y += size + 5;
    }
  }

  function ensure(height) {
    if (y + height <= 750) return;
    pdf.addPage();
    y = margin;
  }

  function section(title, values) {
    const entries = values.filter(([, value]) => value !== undefined && value !== '' && value !== null);
    if (!entries.length) return;
    ensure(42);
    y += 10;
    text(title, { size: 13, bold: true });
    for (const [label, value] of entries) text(label ? label + ': ' + value : value);
  }

  function image(data, maxWidth, maxHeight, x, top) {
    if (!/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(data || '')) return 0;
    const props = pdf.getImageProperties(data);
    const scale = Math.min(maxWidth / props.width, maxHeight / props.height);
    pdf.addImage(data, props.fileType, x, top, props.width * scale, props.height * scale, undefined, 'FAST');
    return props.height * scale;
  }

  let logoHeight = 0;
  try {
    logoHeight = image(profile.logoPdf || profile.logoDashboard || profile.logo, 58, 50, margin, y);
  } catch { /* The PDF remains available if an older logo cannot be rendered. */ }
  const headerX = logoHeight ? margin + 72 : margin;
  text(profile.businessName || 'Nova Cloud', { size: 20, bold: true, x: headerX, space: width - (headerX - margin) });
  const contact = [profile.phone, profile.email, profile.web].filter(Boolean).join(' · ');
  if (contact) text(contact, { size: 10, x: headerX, space: width - (headerX - margin) });
  y = Math.max(y, margin + logoHeight) + 14;
  text('Informe técnico HVAC', { size: 24, bold: true });
  text(report.type + ' · ' + report.date);

  section('Cliente y equipo', [
    ['Cliente', report.clientName || client.name], ['Dirección', asset.address],
    ['Ubicación', asset.location], ['Marca y modelo', [asset.brand, asset.model].filter(Boolean).join(' ')],
    ['Serie', asset.serial], ['Capacidad (BTU)', asset.btu], ['Refrigerante', asset.refrigerant],
    ['Código de avería', report.code],
  ]);
  section('Trabajo verificado', (report.checklist || []).map(item => ['', '• ' + item]));
  section('Diagnóstico y trabajo realizado', [['Síntomas', report.symptoms], ['Hallazgos', report.findings], ['Trabajo', report.work], ['Recomendaciones', report.recommendations]]);
  for (const [key, title] of [['before', 'Lecturas antes'], ['after', 'Lecturas después']]) {
    section(title, readings.map(([id, label]) => [label, report[key]?.[id]]));
  }
  section('Pruebas de instalación', installationReadings.map(([id, label]) => [label, report.installation?.[id]]));
  section('Movimiento de refrigerante', refrigerantLog.map(([id, label]) => [label, report.refrigerantLog?.[id]]));

  for (const [key, title] of [['photoBefore', 'Foto antes'], ['photoAfter', 'Foto después']]) {
    if (!report[key]) continue;
    ensure(226);
    text(title, { size: 13, bold: true });
    try { y += image(report[key], width, 195, margin, y + 4) + 16; }
    catch { text('Foto no disponible en este informe.'); }
  }

  const pages = pdf.getNumberOfPages();
  for (let page = 1; page <= pages; page++) {
    pdf.setPage(page);
    pdf.setFontSize(9);
    pdf.setTextColor(82, 94, 108);
    pdf.text(`Informe técnico • ${page} / ${pages}`, margin, 770);
  }
  return pdf;
}
