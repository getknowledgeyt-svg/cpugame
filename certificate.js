(() => {
  function duration(seconds, tenths = false) {
    const units = Math.round(seconds * 10);
    const minutes = Math.floor(units / 600);
    const rest = String(Math.floor(units / 10) % 60).padStart(2, '0');
    return `${minutes}:${rest}${tenths ? '.' + units % 10 : ''}`;
  }

  const number = (value) => value.toLocaleString('en-US');
  const pageWidth = 595;
  const pageHeight = 842;

  function coverFigures(run) {
    return [
      ['Final score', number(run.score)],
      ['Defeated', number(run.kills)],
      ['Accuracy', `${run.accuracy}%`]
    ];
  }

  function detailFigures(run) {
    return [
      ['Active wave time', duration(run.totalTime)],
      ['Shots hit / fired', `${number(run.shotsHit)} / ${number(run.shotsFired)}`],
      ['Final HP', `${run.health} / ${run.maxHealth}`]
    ];
  }

  function completionText(run) {
    return `All ${run.waves.length} waves cleared within the time limit.`;
  }

  function completionDate(run) {
    return new Intl.DateTimeFormat('en-GB', {
      day: 'numeric', month: 'long', year: 'numeric'
    }).format(run.completedAt);
  }

  function sizeName(name, measure) {
    const maxWidth = 450;
    const oneLineSize = Math.min(52, 52 * maxWidth / measure(name, 52));
    if (oneLineSize >= 30) return { lines: [name], size: oneLineSize };

    const letters = typeof Intl.Segmenter === 'function'
      ? Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(name), ({ segment }) => segment)
      : Array.from(name);
    const middle = Math.floor(letters.length / 2);
    let split = middle;
    for (let offset = 0; offset < letters.length / 4; offset++) {
      if (/^\s$/.test(letters[middle - offset])) {
        split = middle - offset;
        break;
      }
      if (/^\s$/.test(letters[middle + offset])) {
        split = middle + offset;
        break;
      }
    }
    const lines = [letters.slice(0, split).join('').trim(), letters.slice(split).join('').trim()];
    const width = Math.max(...lines.map((line) => measure(line, 30)));
    return { lines, size: Math.min(30, 30 * maxWidth / width) };
  }

  function nameFont(size) {
    return `italic ${size}px "Times New Roman", Georgia, serif`;
  }

  function measureName(ctx, name, size) {
    ctx.font = nameFont(size);
    return ctx.measureText(name).width;
  }

  function drawName(ctx, name, centerY) {
    const { lines, size } = sizeName(name, (line, fontSize) => measureName(ctx, line, fontSize));
    ctx.save();
    ctx.font = nameFont(size);
    ctx.fillStyle = '#7b5817';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    lines.forEach((line, index) => {
      ctx.fillText(line, pageWidth / 2, centerY + (index - (lines.length - 1) / 2) * size * 1.1);
    });
    ctx.restore();
  }

  function drawArt(canvas, scale = 2) {
    canvas.width = Math.round(pageWidth * scale);
    canvas.height = Math.round(pageHeight * scale);
    const ctx = canvas.getContext('2d');
    ctx.scale(canvas.width / pageWidth, canvas.height / pageHeight);
    ctx.fillStyle = '#fffefa';
    ctx.fillRect(0, 0, pageWidth, pageHeight);

    const gold = '#a78236';
    const pale = '#cbb476';
    const center = pageWidth / 2;
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.1;
    ctx.strokeRect(18, 20, 559, 802);
    ctx.strokeStyle = pale;
    ctx.strokeRect(25, 27, 545, 788);
    ctx.strokeRect(29, 31, 537, 780);

    const tendrils = new Path2D('M1 66C19 70 20 51 10 50C0 49 3 62 12 59M3 43C24 39 31 15 57 11C64 10 70 13 68 20C66 26 56 25 54 20M13 52C28 50 22 34 32 28C44 21 54 34 62 29M6 28C16 17 9 8 1 11M25 6C34 11 40 9 45 2');
    function corner(x, y, flipX, flipY) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(flipX, flipY);
      ctx.strokeStyle = gold;
      ctx.lineWidth = 1.2;
      ctx.stroke(tendrils);
      ctx.strokeStyle = pale;
      ctx.rotate(Math.PI / 4);
      for (let i = 0; i < 5; i++) {
        const offset = 8 + i * 9;
        ctx.beginPath();
        ctx.ellipse(offset, -4, 7, 2.5, -0.55, 0, Math.PI * 2);
        ctx.ellipse(offset, 5, 7, 2.5, 0.55, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = gold;
        ctx.fillRect(offset - 1, -1, 2, 2);
      }
      ctx.restore();
    }

    corner(32, 34, 1, 1);
    corner(pageWidth - 32, 34, -1, 1);
    corner(32, pageHeight - 34, 1, -1);
    corner(pageWidth - 32, pageHeight - 34, -1, -1);

    ctx.save();
    ctx.translate(center, 99);
    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.4;
    ctx.stroke(new Path2D('M0 -23L23 -12V2C23 15 11 25 0 30C-11 25 -23 15 -23 2V-12ZM-10 -5H-4M4 -5H10M-10 7H-4M4 7H10M0 -14V-9M0 11V16'));
    ctx.restore();

    ctx.fillStyle = '#d7bd77';
    ctx.fill(new Path2D('M177 262H418L405 276L418 290H177L190 276Z'));

    ctx.strokeStyle = pale;
    ctx.lineWidth = 0.8;
    for (const y of [448, 546, 629]) {
      ctx.beginPath();
      ctx.moveTo(107, y);
      ctx.lineTo(488, y);
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(center, 692);
    ctx.fillStyle = '#5f461c';
    ctx.fill(new Path2D('M-26 22L-51 68L-30 62L-20 74L4 32ZM26 22L51 68L30 62L20 74L-4 32Z'));
    ctx.fillStyle = '#cca954';
    ctx.fill(new Path2D('M-23 25L-42 66L-33 63L-15 27ZM23 25L42 66L33 63L15 27Z'));
    const seal = ctx.createLinearGradient(-45, 33, 42, -34);
    seal.addColorStop(0, '#a57c30');
    seal.addColorStop(0.45, '#f5dfa1');
    seal.addColorStop(1, '#b48a36');
    ctx.fillStyle = seal;
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, 2 * Math.PI);
    ctx.fill();
    ctx.strokeStyle = '#7a561b';
    ctx.lineWidth = 1.2;
    for (const radius of [35, 31]) {
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, 2 * Math.PI);
      ctx.stroke();
    }
    ctx.fillStyle = '#443014';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('CGS', 0, 6);
    ctx.restore();
  }

  function renderPage(page, run) {
    const art = page.querySelector('#certificate-art');
    drawArt(art);
    const ctx = art.getContext('2d');
    const name = sizeName(run.playerName, (line, size) => measureName(ctx, line, size));
    const recipient = page.querySelector('#certificate-recipient');
    recipient.textContent = name.lines.join('\n');
    recipient.style.setProperty('--certificate-name-size', name.size / pageWidth * 100 + 'cqi');
    page.querySelector('#certificate-citation').textContent = completionText(run);
    page.querySelector('#certificate-metadata').textContent = `${run.theme} arena · ${completionDate(run)}`;

    const figures = [
      ['#certificate-figures', coverFigures(run)],
      ['#certificate-record-summary', detailFigures(run)]
    ];
    for (const [selector, values] of figures) {
      const groups = values.map(([label, value]) => {
        const group = document.createElement('div');
        const term = document.createElement('dt');
        const description = document.createElement('dd');
        term.textContent = label;
        description.textContent = value;
        group.append(term, description);
        return group;
      });
      page.querySelector(selector).replaceChildren(...groups);
    }

    const rows = run.waves.map((wave) => {
      const row = document.createElement('tr');
      const title = document.createElement('th');
      title.scope = 'row';
      title.textContent = wave.boss ? `${wave.number} · ${wave.boss}` : String(wave.number);
      row.append(title);
      for (const value of [duration(wave.seconds, true), number(wave.kills), number(wave.score)]) {
        const cell = document.createElement('td');
        cell.textContent = value;
        row.append(cell);
      }
      return row;
    });
    page.querySelector('#certificate-wave-record').replaceChildren(...rows);
  }

  function writeCover(run, write) {
    write('CPU GO Shoot', 148, 19);
    write('CERTIFICATE', 236, 56);
    write('OF COMPLETION', 282, 16);
    write('Presented to', 351, 17);
    write(completionText(run), 481, 18);
    write(`${run.theme} arena  /  ${completionDate(run)}`, 515, 15, 'regular', '#524338');
    coverFigures(run).forEach(([label, value], index) => {
      const x = 139 + index * 158.5;
      write(label, 578, 14, 'regular', '#524338', x);
      write(value, 605, 23, 'bold', '#211f1c', x);
    });
    write('Timed Mode  ·  3 minutes per wave', 784, 15, 'regular', '#524338');
  }

  async function createPdf(run) {
    const { PDFDocument, StandardFonts, rgb } = window.PDFLib;
    const pdf = await PDFDocument.create();
    pdf.setTitle('CPU GO Shoot (CGS) - Timed Mode Certificate');
    pdf.setCreator('CPU GO Shoot');
    pdf.setCreationDate(run.completedAt);
    const regular = await pdf.embedFont(StandardFonts.Helvetica);
    const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
    const ink = rgb(0.035, 0.075, 0.125);
    const muted = rgb(0.28, 0.34, 0.42);
    const teal = rgb(0.01, 0.37, 0.39);
    const line = rgb(0.81, 0.86, 0.88);
    const width = pageWidth;
    const height = pageHeight;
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
      write(page, 'CPU GO SHOOT / CGS', 73, 783, 12, bold, teal);
      rule(page, margin, width - margin, 46);
      write(page, section, margin, 29, 9, regular, muted);
      right(page, `${pageNumber} / 3`, width - margin, 29, 9);
      return page;
    }

    const cover = pdf.addPage([width, height]);
    const canvas = document.createElement('canvas');
    drawArt(canvas);
    const art = await pdf.embedPng(canvas.toDataURL('image/png'));
    cover.drawImage(art, { x: 0, y: 0, width, height });
    const serif = {
      regular: await pdf.embedFont(StandardFonts.TimesRoman),
      bold: await pdf.embedFont(StandardFonts.TimesRomanBold)
    };
    writeCover(run, (text, y, size, style = 'regular', hex = '#211f1c', midpoint = width / 2) => {
      const font = serif[style];
      const color = rgb(...hex.slice(1).match(/../g).map((channel) => parseInt(channel, 16) / 255));
      write(cover, text, midpoint - font.widthOfTextAtSize(text, size) / 2, height - y, size, font, color);
    });
    const italic = await pdf.embedFont(StandardFonts.TimesRomanItalic);
    const gold = rgb(0.48, 0.35, 0.09);
    const supported = new Set(italic.getCharacterSet());
    if (Array.from(run.playerName).every((letter) => supported.has(letter.codePointAt(0)))) {
      const { lines, size } = sizeName(run.playerName, (line, fontSize) => italic.widthOfTextAtSize(line, fontSize));
      lines.forEach((line, index) => {
        const y = height - 400 - size * 0.28 - (index - (lines.length - 1) / 2) * size * 1.1;
        const x = (width - italic.widthOfTextAtSize(line, size)) / 2;
        write(cover, line, x, y, size, italic, gold);
      });
    } else {
      const nameLayer = document.createElement('canvas');
      nameLayer.width = width * 2;
      nameLayer.height = 160;
      const ctx = nameLayer.getContext('2d');
      ctx.scale(2, 2);
      drawName(ctx, run.playerName, 40);
      const nameImage = await pdf.embedPng(nameLayer.toDataURL('image/png'));
      cover.drawImage(nameImage, { x: 0, y: height - 440, width, height: 80 });
    }

    const record = addPage('Run record', 2);
    write(record, 'Run record', margin, 720, 30, bold);
    write(record, `${run.theme} arena  /  ${run.completedAt.toISOString().slice(0, 19).replace('T', ' ')} UTC`,
      margin, 649, 10, regular, muted);
    rule(record, margin, width - margin, 631);

    const summary = [...coverFigures(run), ...detailFigures(run)];
    summary.forEach(([label, value], index) => {
      const x = margin + (index % 3) * 171;
      const y = 604 - Math.floor(index / 3) * 55;
      write(record, label, x, y, 9, bold, muted);
      write(record, value, x, y - 25, 21, bold);
    });

    write(record, 'Wave record', margin, 491, 17, bold);
    write(record, 'WAVE', margin, 466, 9, bold, teal);
    right(record, 'TIME', 298, 466, 9, bold);
    right(record, 'DEFEATED', 416, 466, 9, bold);
    right(record, 'POINTS', width - margin, 466, 9, bold);
    run.waves.forEach((wave, index) => {
      const y = 446 - index * 22;
      rule(record, margin, width - margin, y + 13);
      write(record, String(wave.number).padStart(2, '0'), margin, y, 11, bold);
      if (wave.boss) write(record, wave.boss, 79, y, 9, bold, teal);
      right(record, duration(wave.seconds, true), 298, y);
      right(record, number(wave.kills), 416, y);
      right(record, number(wave.score), width - margin, y);
    });

    const breakdown = addPage('Defeated enemies', 3);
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

    return new File([await pdf.save()], 'cgs-certificate.pdf', { type: 'application/pdf' });
  }

  async function createStory(run) {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#191a1c';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const paper = document.createElement('canvas');
    drawArt(paper);
    const width = 960;
    const height = width * pageHeight / pageWidth;
    ctx.translate((canvas.width - width) / 2, (canvas.height - height) / 2);
    ctx.scale(width / pageWidth, width / pageWidth);
    ctx.drawImage(paper, 0, 0, pageWidth, pageHeight);
    ctx.textAlign = 'center';
    writeCover(run, (text, y, size, style = 'regular', color = '#211f1c', midpoint = pageWidth / 2) => {
      ctx.font = `${style === 'regular' ? 'normal' : style} ${size}px "Times New Roman", Georgia, serif`;
      ctx.fillStyle = color;
      ctx.fillText(text, midpoint, y);
    });
    drawName(ctx, run.playerName, 400);

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('Could not generate the Story image.');
    return new File([blob], 'cgs-story.png', { type: 'image/png' });
  }

  window.CGSCertificate = { renderPage, createPdf, createStory };
})();
