// What only Vorgath needs: the red circle where his leap will land, the ring
// warning of his chains, and the chains themselves whirling around him.

const MARK = '#ff2e4c';
const WARN = '#ff8a9a';
const IRON = '#a9b4c6';
const IRON_DARK = '#5f6a7e';
const HOT = '#ff3b4f';
const HOT_LIGHT = '#ffd166';
const SQUASH = 0.5; // circles on the ground are seen from above at an angle
const HAND_HEIGHT = 22; // px above his feet: where the chains start
const CHAINS = 2;

/** Dotted ellipse on the ground. */
function ring(ctx, x, y, radius, step = 0.18) {
  for (let a = 0; a < Math.PI * 2; a += step) {
    ctx.fillRect(Math.round(x + Math.cos(a) * radius), Math.round(y + Math.sin(a) * radius * SQUASH), 2, 1);
  }
}

function filledEllipse(ctx, x, y, radius) {
  ctx.beginPath();
  ctx.ellipse(x, y, radius, radius * SQUASH, 0, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * How high an enemy is drawn above its shadow: Vorgath rises in an arc over
 * his leap, highest halfway. Anything else stays on the ground, including
 * the biting chest, whose lunge is also called 'leap'.
 * @param {object} e     enemy
 * @param {number} peak  px at the top of the arc
 */
export function leapHeight(e, peak) {
  const leap = e.state === 'leap' ? e.def.attacks?.leap : null;
  if (!leap?.flight) return 0;
  const t = 1 - Math.max(0, e.stateTimer) / leap.flight;
  return Math.round(Math.sin(t * Math.PI) * peak);
}

export function createBeastPass() {
  /** The landing spot: a red circle that fills up until he lands. */
  function drawLeapMark(ctx, e, view, time) {
    const leap = e.def.attacks.leap;
    const total = leap.windup + leap.flight;
    const elapsed = e.state === 'leapWindup' ? leap.windup - e.stateTimer : leap.windup + leap.flight - e.stateTimer;
    const t = Math.min(1, Math.max(0, elapsed / total));
    const x = Math.round(e.targetX) - view.x;
    const y = Math.round(e.targetY) - view.y;
    ctx.fillStyle = MARK;
    ctx.globalAlpha = 0.18;
    filledEllipse(ctx, x, y, leap.radius);
    ctx.globalAlpha = 0.3;
    filledEllipse(ctx, x, y, Math.max(1, leap.radius * t));
    ctx.globalAlpha = 0.55 + 0.35 * Math.sin(time * 24);
    ring(ctx, x, y, leap.radius);
    ctx.globalAlpha = 1;
  }

  /** Before the whirl: a pulsing ring at the chains' reach. */
  function drawChainWarning(ctx, e, x, y, time) {
    const radius = e.def.attacks.chains.radius;
    ctx.fillStyle = MARK;
    ctx.globalAlpha = 0.12;
    filledEllipse(ctx, x, y, radius);
    ctx.fillStyle = WARN;
    ctx.globalAlpha = 0.6 + 0.35 * Math.sin(time * 22);
    ring(ctx, x, y, radius + Math.round(Math.sin(time * 12)), 0.14);
    ctx.globalAlpha = 1;
  }

  /** The whirl: two chains sweeping around him, links from his hands outwards. */
  function drawChains(ctx, e, x, y, time) {
    const chains = e.def.attacks.chains;
    const radius = chains.radius;
    const light = e.glowing ? HOT_LIGHT : IRON;
    const dark = e.glowing ? HOT : IRON_DARK;
    ctx.fillStyle = WARN;
    ctx.globalAlpha = 0.4;
    ring(ctx, x, y, radius, 0.2);
    ctx.globalAlpha = 1;
    for (let c = 0; c < CHAINS; c++) {
      const angle = time * 9 + (c * Math.PI * 2) / CHAINS;
      const dx = Math.cos(angle);
      const dy = Math.sin(angle) * SQUASH;
      // The chain rises from his hands to the ground as it swings out.
      for (let d = 6, i = 0; d <= radius; d += 4, i++) {
        const lift = HAND_HEIGHT * (1 - d / radius) * 0.6;
        const lx = Math.round(x + dx * d);
        const ly = Math.round(y - lift + dy * d);
        ctx.fillStyle = i % 2 ? dark : light;
        ctx.fillRect(lx - 1, ly - 1, 3, 3);
      }
      // A heavy iron weight at the end, with a short trail.
      const ex = Math.round(x + dx * radius);
      const ey = Math.round(y + dy * radius);
      ctx.fillStyle = dark;
      ctx.fillRect(ex - 3, ey - 3, 6, 5);
      ctx.fillStyle = light;
      ctx.fillRect(ex - 2, ey - 3, 3, 2);
      ctx.globalAlpha = 0.35;
      for (let k = 1; k <= 3; k++) {
        const a = angle - k * 0.22;
        ctx.fillRect(Math.round(x + Math.cos(a) * radius) - 1, Math.round(y + Math.sin(a) * radius * SQUASH) - 1, 3, 2);
      }
      ctx.globalAlpha = 1;
    }
  }

  return {
    /** On the ground, under everyone: the leap's landing mark. */
    drawGround(ctx, beast, view, time) {
      if (!beast) return;
      if (beast.state === 'leapWindup' || beast.state === 'leap') drawLeapMark(ctx, beast, view, time);
    },

    /**
     * Over the actors and the Blood Moon's red light, so they stay readable:
     * the chains' warning ring and the whirl itself.
     */
    drawAir(ctx, beast, view, alpha, time) {
      if (!beast || (beast.state !== 'chains' && beast.state !== 'chainsWindup')) return;
      const x = Math.round(beast.prevX + (beast.x - beast.prevX) * alpha) - view.x;
      const y = Math.round(beast.prevY + (beast.y - beast.prevY) * alpha) - view.y;
      if (beast.state === 'chainsWindup') drawChainWarning(ctx, beast, x, y, time);
      else drawChains(ctx, beast, x, y, time);
    },
  };
}
