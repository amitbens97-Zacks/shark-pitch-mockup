// The card people share: drawn on a canvas (1080x1350) from the same shark drawings on the page.
// It holds the first name and the closing line only. No numbers and no business details.
const W = 1080;
const H = 1350;

const load = (src) =>
  new Promise((ok, bad) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = bad;
    i.src = src;
  });

async function sharkImage(svg) {
  const s = svg.cloneNode(true);
  s.setAttribute('viewBox', '0 -16 240 320');
  s.style.overflow = 'visible';
  s.setAttribute('width', '480');
  s.setAttribute('height', '640');
  s.removeAttribute('class');
  const xml = new XMLSerializer().serializeToString(s);
  return load(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`);
}

function wrap(ctx, text, max) {
  const out = [];
  let line = '';
  for (const w of text.split(/\s+/)) {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width > max && line) {
      out.push(line);
      line = w;
    } else line = t;
  }
  return line ? [...out, line] : out;
}

// With a link, so the friend has where to try. In the system: the signup link of whoever shares.
export const shareText = (count) => `הצגתי את העסק שלי מול 3 כרישים ב-FlowBiz${count ? `, ו-${count} מתוך 3 בפנים` : ', וכמעט שכנעתי אותם'}. כמה יהיו בפנים אצלך?\n${location.origin}${location.pathname}`;

export async function shareCard({ svgs, ins, name, line }) {
  await document.fonts?.ready;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d');
  x.direction = 'rtl';
  x.textAlign = 'center';
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#3472d8');
  g.addColorStop(0.55, '#16398c');
  g.addColorStop(1, '#101b3d');
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(255,255,255,.10)';
  for (const [a, b] of [[120, 260], [430, 650], [760, 960]]) {
    x.beginPath();
    x.moveTo(a + 60, 0);
    x.lineTo(a - 60, 980);
    x.lineTo(b + 40, 980);
    x.closePath();
    x.fill();
  }
  const count = ins.filter(Boolean).length;
  x.fillStyle = '#fff';
  x.font = '700 46px Rubik, Arial';
  x.fillText(name ? `${name} מול הכרישים` : 'מול הכרישים', W / 2, 104);
  x.fillStyle = '#f2c14e';
  x.font = '900 112px Rubik, Arial';
  x.fillText(`${count} מתוך 3 בפנים`, W / 2, 226);

  const imgs = await Promise.all(svgs.map(sharkImage));
  // The panel is laid out right to left, like on the page.
  imgs.forEach((im, i) => x.drawImage(im, W - 350 * (i + 1) - 15, 330, 350, 467));
  x.font = '900 38px Rubik, Arial';
  ins.forEach((ok, i) => {
    x.save();
    x.translate(W - 350 * i - 190, 318);
    x.rotate([0.07, -0.04, -0.08][i]);
    x.fillStyle = ok ? '#e8b44a' : '#fff';
    x.strokeStyle = '#111a35';
    x.lineWidth = 6;
    x.beginPath();
    x.roundRect(-122, -38, 244, 68, 16);
    x.fill();
    x.stroke();
    x.fillStyle = '#111a35';
    x.fillText(ok ? 'אני בפנים!' : 'תנאי אחד', 0, 10);
    x.restore();
  });

  x.fillStyle = '#fffefb';
  x.beginPath();
  x.roundRect(60, 840, W - 120, 270, 34);
  x.fill();
  x.fillStyle = '#2d3e66';
  let size = 50;
  let rows;
  do {
    x.font = `800 ${size}px Rubik, Arial`;
    rows = wrap(x, line, W - 220);
    size -= 4;
  } while (rows.length > 3 && size > 30);
  rows.forEach((r, i) => x.fillText(r, W / 2, 975 + 18 + (i - (rows.length - 1) / 2) * 66));

  x.fillStyle = '#fff';
  x.font = '700 42px Rubik, Arial';
  x.fillText('וכמה כרישים יהיו בפנים אצלך?', W / 2, 1194);
  x.fillStyle = '#fffefb';
  x.beginPath();
  x.roundRect(W / 2 - 150, 1226, 300, 94, 24);
  x.fill();
  try {
    const logo = await load('assets/flowbiz-logo-md.png');
    const h = 76;
    const w = (logo.width / logo.height) * h;
    x.drawImage(logo, W / 2 - w / 2, 1235, w, h);
  } catch {}
  const blob = await new Promise((ok) => c.toBlob(ok, 'image/png'));
  return { blob, url: URL.createObjectURL(blob) };
}
