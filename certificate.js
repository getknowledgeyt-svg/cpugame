(() => {
  function duration(seconds, tenths = false) {
    const units = Math.round(seconds * 10);
    const minutes = Math.floor(units / 600);
    const rest = String(Math.floor(units / 10) % 60).padStart(2, '0');
    return `${minutes}:${rest}${tenths ? '.' + units % 10 : ''}`;
  }

  const number = (value) => value.toLocaleString('en-US');

  async function createPdf(run) {
    const { PDFDocument, StandardFonts, rgb } = window.PDFLib;
    const pdf = await PDFDocument.create();
    pdf.setTitle('Vector Arena - Timed Mode Certificate');
    pdf.setCreator('Vector Arena');
    pdf.setCreationDate(run.completedAt);
    const regular = await pdf.embedFont(StandardFonts.Helvetica);
    const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
    const ink = rgb(0.035, 0.075, 0.125);
    const muted = rgb(0.28, 0.34, 0.42);
    const teal = rgb(0.01, 0.37, 0.39);
    const line = rgb(0.81, 0.86, 0.88);
    const width = 595;
    const height = 842;
    const margin = 44;

    function write(page, text, x, y, size = 11, font = regular, color = ink) {
      page.drawText(String(text), { x, y, size, font, color });
    }

    function right(page, text, x, y, size = 11, font = regular) {
      write(page, text, x - font.widthOfTextAtSize(String(text), size), y, size, font);
    }

    function rule(page, left, end, y) {
      page.drawLine({ start: { x: left, y }, end: { x: end, y }, thickness: 0.7, color: line });
    }

    function addPage(section, pageNumber) {
      const page = pdf.addPage([width, height]);
      page.drawRectangle({ x: margin, y: 787, width: 20, height: 4, color: teal });
      write(page, 'VECTOR ARENA', 73, 783, 12, bold, teal);
      rule(page, margin, width - margin, 46);
      write(page, section, margin, 29, 9, regular, muted);
      right(page, `${pageNumber} / 2`, width - margin, 29, 9);
      return page;
    }

    const cover = addPage('Timed mode certificate', 1);
    write(cover, 'CERTIFICATE OF COMPLETION', margin, 738, 12, bold, teal);
    write(cover, 'Timed Mode', margin, 694, 38, bold);
    write(cover, `All ${run.waves.length} waves cleared | 3 minutes per wave`, margin, 669, 13, regular, muted);
    write(cover, `${run.theme} arena  /  ${run.completedAt.toISOString().slice(0, 19).replace('T', ' ')} UTC`,
      margin, 649, 10, regular, muted);
    rule(cover, margin, width - margin, 631);

    const summary = [
      ['FINAL SCORE', number(run.score)], ['DEFEATED', number(run.kills)], ['ACCURACY', `${run.accuracy}%`],
      ['ACTIVE WAVE TIME', duration(run.totalTime)], ['SHOTS HIT / FIRED', `${number(run.shotsHit)} / ${number(run.shotsFired)}`],
      ['FINAL HP', `${run.health} / ${run.maxHealth}`]
    ];
    summary.forEach(([label, value], index) => {
      const x = margin + (index % 3) * 171;
      const y = 604 - Math.floor(index / 3) * 55;
      write(cover, label, x, y, 9, bold, muted);
      write(cover, value, x, y - 25, 21, bold);
    });

    write(cover, 'Wave record', margin, 491, 17, bold);
    write(cover, 'WAVE', margin, 466, 9, bold, teal);
    right(cover, 'TIME', 298, 466, 9, bold);
    right(cover, 'DEFEATED', 416, 466, 9, bold);
    right(cover, 'POINTS', width - margin, 466, 9, bold);
    run.waves.forEach((wave, index) => {
      const y = 446 - index * 22;
      rule(cover, margin, width - margin, y + 13);
      write(cover, String(wave.number).padStart(2, '0'), margin, y, 11, bold);
      if (wave.boss) write(cover, wave.boss, 79, y, 9, bold, teal);
      right(cover, duration(wave.seconds, true), 298, y);
      right(cover, number(wave.kills), 416, y);
      right(cover, number(wave.score), width - margin, y);
    });

    const breakdown = addPage('Defeated enemies', 2);
    write(breakdown, 'Defeated enemies', margin, 732, 28, bold);
    write(breakdown, `${number(run.kills)} total across ${run.photos.length} unique targets`, margin, 706, 12, regular, muted);
    const thumbs = await Promise.all(run.photos.map(({ image }) => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 80;
      const context = canvas.getContext('2d');
      const scale = 80 / Math.max(image.width, image.height);
      const w = image.width * scale;
      const h = image.height * scale;
      context.fillStyle = '#e5edef';
      context.fillRect(0, 0, 80, 80);
      context.drawImage(image, (80 - w) / 2, (80 - h) / 2, w, h);
      return pdf.embedJpg(canvas.toDataURL('image/jpeg', 0.9));
    }));
    run.photos.forEach(({ title, count }, index) => {
      const x = margin + (index % 2) * 260;
      const y = 630 - Math.floor(index / 2) * 78;
      rule(breakdown, x, x + 227, y + 55);
      breakdown.drawImage(thumbs[index], { x, y, width: 42, height: 42 });
      if (title && /^[\x20-\x7e]+$/.test(title)) write(breakdown, title, x + 54, y + 15, 10, bold);
      right(breakdown, number(count), x + 227, y + 13, 16, bold);
    });

    return new File([await pdf.save()], 'vector-arena-certificate.pdf', { type: 'application/pdf' });
  }

  async function createStory(run) {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');
    const cyan = '#52ecdf';
    const light = '#effaff';
    const muted = '#a1b5c5';
    ctx.fillStyle = '#08141b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    function text(value, x, y, size, color = light, weight = 700) {
      ctx.font = `${weight} ${size}px Arial, sans-serif`;
      ctx.fillStyle = color;
      ctx.fillText(value, x, y);
    }

    ctx.fillStyle = cyan;
    ctx.fillRect(96, 270, 52, 8);
    text('VECTOR ARENA', 164, 285, 34, cyan);
    text('TIMED MODE', 96, 500, 35, muted);
    text('All 15 waves', 96, 625, 112);
    text('cleared', 96, 745, 112, cyan);
    text(`${run.theme} arena  /  ${run.completedAt.toISOString().slice(0, 10)}`, 96, 840, 36, muted, 400);

    const figures = [
      ['FINAL SCORE', number(run.score)], ['DEFEATED', number(run.kills)],
      ['ACCURACY', `${run.accuracy}%`], ['WAVE TIME', duration(run.totalTime)]
    ];
    figures.forEach(([label, value], index) => {
      const x = 96 + (index % 2) * 466;
      const y = 1000 + Math.floor(index / 2) * 240;
      ctx.fillStyle = '#314a53';
      ctx.fillRect(x, y, 416, 2);
      text(label, x, y + 56, 27, muted);
      text(value, x, y + 153, 76);
    });

    text('3 MINUTES PER WAVE', 96, 1590, 31, cyan);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('Could not generate the Story image.');
    return new File([blob], 'vector-arena-story.png', { type: 'image/png' });
  }

  window.VectorArenaCertificate = { createPdf, createStory };
})();
