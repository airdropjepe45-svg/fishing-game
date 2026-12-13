// Painting the fish: one body builder, twelve recipes. A pike is long
// and duck-billed with pale beans along its flank, a carp is deep and
// scaled, a sturgeon carries a row of bone plates — the species data
// says which, and this file draws it at any size, hooked or in the creel.

function seeded(text) {
  let n = 7;
  for (const c of text) n = (n * 31 + c.charCodeAt(0)) >>> 0;
  return () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 4294967296; };
}

/** Half the body's depth at t (0 nose, 1 tail joint), by snout and build. */
function profile(species, t) {
  const swell = species.body > 0.42 ? 0.42 : species.snout === 'duckbill' ? 0.55 : 0.36;
  const rise = Math.pow(Math.min(1, t / swell), species.snout === 'duckbill' ? 0.55 : 0.8);
  const fall = t <= swell ? 1 : Math.pow(1 - (t - swell) / (1 - swell), 0.62);
  const nose = species.snout === 'lips' || species.snout === 'round' ? 0.34 : 0.1;
  return Math.max(t === 0 ? nose * 0.4 : 0, Math.min(rise, 1) * (0.16 + 0.84 * fall));
}

export function paintFish(ctx, species, x, y, length, options = {}) {
  const { angle = 0, flip = 1, bend = 0, silhouette = null, alpha = 1, mouthOpen = 0 } = options;
  const L = length, D = L * species.body;
  const art = silhouette
    ? { back: silhouette, flank: silhouette, belly: silhouette, mark: silhouette, fin: silhouette }
    : species.art;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(flip, 1);
  ctx.globalAlpha = alpha;

  const spine = (t) => bend * L * 0.3 * Math.pow(t - 0.32, 2) - bend * L * 0.03;
  const px = (t) => -L / 2 + t * L * 0.84;
  const half = (t) => (D / 2) * profile(species, t);

  const bodyPath = () => {
    ctx.beginPath();
    for (let i = 0; i <= 28; i++) {
      const t = i / 28;
      const yy = spine(t) - half(t);
      if (i === 0) ctx.moveTo(px(t), yy); else ctx.lineTo(px(t), yy);
    }
    for (let i = 28; i >= 0; i--) {
      const t = i / 28;
      ctx.lineTo(px(t), spine(t) + half(t) * 0.94);
    }
    ctx.closePath();
  };

  // ---- fins behind the body -------------------------------------------
  ctx.fillStyle = art.fin;
  const tailX = px(1), tailY = spine(1);
  const upper = species.snout === 'shovel' ? 1.35 : 1;      // a sturgeon's shark tail
  const tall = Math.max(D, L * 0.17);
  ctx.beginPath();
  ctx.moveTo(tailX - L * 0.02, tailY - D * 0.08);
  ctx.quadraticCurveTo(tailX + L * 0.08, tailY - tall * 0.34 * upper, tailX + L * 0.155, tailY - tall * 0.44 * upper);
  ctx.quadraticCurveTo(tailX + L * 0.1, tailY - tall * 0.08, tailX + L * 0.115, tailY + tall * 0.02);
  ctx.quadraticCurveTo(tailX + L * 0.1, tailY + tall * 0.12, tailX + L * 0.145, tailY + tall * 0.4);
  ctx.quadraticCurveTo(tailX + L * 0.06, tailY + tall * 0.24, tailX - L * 0.02, tailY + D * 0.08);
  ctx.closePath(); ctx.fill();

  const dorsalAt = species.snout === 'duckbill' || species.snout === 'shovel' ? 0.78 : 0.46;
  const fin = (t, w, h, down = 1) => {
    ctx.beginPath();
    ctx.moveTo(px(t), spine(t) - down * half(t) * 0.92);
    ctx.quadraticCurveTo(px(t + w * 0.4), spine(t) - down * (half(t) + h), px(t + w), spine(t + w) - down * half(t + w) * 0.9);
    ctx.closePath(); ctx.fill();
  };
  fin(dorsalAt, 0.2, D * (species.body > 0.42 ? 0.34 : 0.26));
  if (species.snout !== 'shovel') fin(0.68, 0.13, D * 0.2, -1);   // anal fin
  fin(0.4, 0.1, D * 0.16, -1);                                    // pelvic

  // ---- the body, back to belly ----------------------------------------
  bodyPath();
  const grad = ctx.createLinearGradient(0, -D / 2, 0, D / 2);
  grad.addColorStop(0, art.back);
  grad.addColorStop(0.42, art.flank);
  grad.addColorStop(0.78, art.belly);
  grad.addColorStop(1, art.belly);
  ctx.fillStyle = grad;
  ctx.fill();

  if (!silhouette) {
    ctx.save();
    bodyPath(); ctx.clip();
    paintPattern(ctx, species, L, D, px, spine, half);
    // Wet light along the back, shade under the belly.
    ctx.fillStyle = 'rgba(255,250,220,0.35)';
    ctx.beginPath(); ctx.ellipse(-L * 0.05, -D * 0.34, L * 0.34, D * 0.13, -0.05, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(10,40,50,0.18)';
    ctx.beginPath(); ctx.ellipse(0, D * 0.48, L * 0.4, D * 0.16, 0, 0, 7); ctx.fill();
    ctx.restore();
  }

  bodyPath();
  ctx.strokeStyle = silhouette ?? 'rgba(16,42,46,0.55)';
  ctx.lineWidth = Math.max(1.2, L * 0.006);
  ctx.stroke();

  if (!silhouette) {
    // Pectoral fin, gill curve, mouth, eye — the face of the fish.
    ctx.fillStyle = art.fin;
    ctx.save();
    ctx.translate(px(0.24), spine(0.24) + D * 0.14);
    ctx.rotate(0.65);
    ctx.beginPath(); ctx.ellipse(L * 0.045, 0, L * 0.06, D * 0.1, 0, 0, 7); ctx.fill();
    ctx.restore();

    ctx.strokeStyle = 'rgba(16,42,46,0.5)';
    ctx.lineWidth = Math.max(1.4, L * 0.008);
    ctx.beginPath();
    ctx.arc(px(0.1), spine(0.2), D * 0.42, -1.05, 1.05);
    ctx.stroke();

    const mouthY = spine(0) + D * 0.06;
    ctx.strokeStyle = 'rgba(20,30,28,0.85)';
    ctx.lineWidth = Math.max(1.6, L * 0.009);
    ctx.beginPath();
    ctx.moveTo(-L / 2, mouthY);
    ctx.quadraticCurveTo(px(0.07), mouthY + D * (0.05 + mouthOpen * 0.22), px(0.15), mouthY + D * 0.02);
    ctx.stroke();
    if (mouthOpen > 0.3) {
      ctx.fillStyle = '#5d2a24';
      ctx.beginPath();
      ctx.ellipse(-L / 2 + L * 0.035, mouthY + D * 0.07, L * 0.04, D * 0.11 * mouthOpen, 0.2, 0, 7);
      ctx.fill();
    }
    if (species.snout === 'whiskers' || species.snout === 'lips') {
      ctx.strokeStyle = 'rgba(30,38,36,0.8)';
      ctx.lineWidth = Math.max(1.2, L * 0.006);
      const long = species.snout === 'whiskers' ? 0.12 : 0.05;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(-L / 2 + L * 0.02, mouthY + s * D * 0.05);
        ctx.quadraticCurveTo(-L / 2 - L * long * 0.5, mouthY + s * D * 0.22,
          -L / 2 - L * long, mouthY + s * D * 0.3);
        ctx.stroke();
      }
    }
    const eyeX = px(species.snout === 'duckbill' ? 0.17 : 0.11);
    const eyeY = spine(0.12) - D * 0.14;
    const r = Math.max(2, L * 0.0125);
    ctx.fillStyle = '#e9d98a'; ctx.beginPath(); ctx.arc(eyeX, eyeY, r * 1.35, 0, 7); ctx.fill();
    ctx.fillStyle = '#14201e'; ctx.beginPath(); ctx.arc(eyeX, eyeY, r, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath(); ctx.arc(eyeX - r * 0.3, eyeY - r * 0.35, r * 0.32, 0, 7); ctx.fill();
  }
  ctx.restore();
}

/** The markings that name the species, clipped inside the body. */
function paintPattern(ctx, species, L, D, px, spine, half) {
  const art = species.art;
  const rnd = seeded(species.id);
  ctx.fillStyle = art.mark;
  ctx.strokeStyle = art.mark;
  const spots = (n, r, colour, band = [-0.4, 0.35]) => {
    ctx.fillStyle = colour;
    for (let i = 0; i < n; i++) {
      const t = 0.14 + rnd() * 0.84;
      const yy = spine(t) + (band[0] + rnd() * (band[1] - band[0])) * D;
      if (Math.abs(yy - spine(t)) > half(t) * 0.92) continue;
      ctx.beginPath(); ctx.ellipse(px(t), yy, r * (0.7 + rnd() * 0.7), r * 0.62, 0.2, 0, 7); ctx.fill();
    }
  };
  switch (species.pattern) {
    case 'bars': case 'faintbars': {
      ctx.globalAlpha = species.pattern === 'bars' ? 0.75 : 0.35;
      for (let i = 0; i < 7; i++) {
        const t = 0.2 + i * 0.11;
        ctx.beginPath();
        ctx.ellipse(px(t), spine(t), L * 0.022, half(t) * 1.05, 0.12, 0, 7);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      break;
    }
    case 'beans':                                    // the pike's pale beans
      for (let row = 0; row < 5; row++) {
        ctx.fillStyle = art.mark;
        for (let i = 0; i < 17; i++) {
          const t = 0.18 + i * 0.048 + (row % 2) * 0.024;
          const yy = spine(t) + (row - 2) * D * 0.17;
          if (Math.abs(yy - spine(t)) > half(t) * 0.9) continue;
          ctx.beginPath(); ctx.ellipse(px(t), yy, L * 0.011, D * 0.045, 0.3, 0, 7); ctx.fill();
        }
      }
      break;
    case 'scales': {
      ctx.lineWidth = Math.max(1.2, L * 0.005);
      ctx.globalAlpha = 0.55;
      for (let row = 0; row < 6; row++) {
        for (let i = 0; i < 15; i++) {
          const t = 0.18 + i * 0.055 + (row % 2) * 0.027;
          const yy = spine(t) + (row - 2.5) * D * 0.16;
          ctx.beginPath(); ctx.arc(px(t), yy, L * 0.03, -1.2, 1.2); ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      break;
    }
    case 'stripe':
      ctx.globalAlpha = 0.8;
      ctx.beginPath();
      for (let i = 0; i <= 20; i++) { const t = 0.12 + (i / 20) * 0.86; const yy = spine(t) + D * 0.02; i ? ctx.lineTo(px(t), yy) : ctx.moveTo(px(t), yy); }
      ctx.lineWidth = D * 0.13; ctx.stroke();
      ctx.globalAlpha = 1;
      break;
    case 'rainbow':
      ctx.fillStyle = 'rgba(196,90,90,0.75)';
      ctx.beginPath(); ctx.ellipse(0, 0, L * 0.42, D * 0.14, 0, 0, 7); ctx.fill();
      spots(70, L * 0.008, '#2c3a3c');
      break;
    case 'spots':
      spots(46, L * 0.011, '#3a2c1c');
      spots(22, L * 0.009, art.mark);
      break;
    case 'speckle':
      spots(80, L * 0.009, art.mark);
      spots(40, L * 0.008, '#e8c26a');
      break;
    case 'mottle':
      ctx.globalAlpha = 0.4; spots(40, L * 0.024, art.mark, [-0.45, 0.05]); ctx.globalAlpha = 1;
      break;
    case 'gill':
      ctx.fillStyle = '#22303a';
      ctx.beginPath(); ctx.ellipse(px(0.2), spine(0.2) - D * 0.08, L * 0.035, D * 0.16, 0.2, 0, 7); ctx.fill();
      ctx.globalAlpha = 0.35; spots(30, L * 0.012, '#3d5a66'); ctx.globalAlpha = 1;
      break;
    case 'scutes':                                   // bone plates down the side
      for (let i = 0; i < 12; i++) {
        const t = 0.16 + i * 0.072;
        const yy = spine(t);
        ctx.fillStyle = art.mark;
        ctx.beginPath();
        ctx.moveTo(px(t) - L * 0.02, yy); ctx.lineTo(px(t), yy - D * 0.12);
        ctx.lineTo(px(t) + L * 0.02, yy); ctx.lineTo(px(t), yy + D * 0.12);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(70,66,52,0.8)';
        ctx.beginPath(); ctx.arc(px(t), yy, L * 0.008, 0, 7); ctx.fill();
      }
      break;
    default:
      ctx.globalAlpha = 0.25; spots(18, L * 0.012, art.mark); ctx.globalAlpha = 1;
  }
}
