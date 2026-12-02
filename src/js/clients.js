// Müşteri logo şeridi: kayma CSS ile kesintisiz akar; imleç üzerine gelince akış yumuşakça yavaşlar (durmaz),
// imleç ayrılınca eski hızına döner. Dokunmatik cihazda ve hareket azaltmada hiçbir şey yapmaz.

const SLOW = 0.22;   // üzerine gelince hız oranı
const EASE = 0.075;  // kare başına yaklaşma oranı (yumuşak ivmelenme)

export function initClients() {
  const marquee = document.querySelector('.clients__marquee');
  const track = marquee && marquee.querySelector('.clients__track');
  if (!track || typeof track.getAnimations !== 'function') return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;

  let anim = null;
  let rate = 1;
  let target = 1;
  let raf = 0;

  const step = () => {
    rate += (target - rate) * EASE;
    if (Math.abs(target - rate) < 0.004) rate = target;
    if (anim) anim.updatePlaybackRate(rate);
    raf = rate === target ? 0 : requestAnimationFrame(step);
  };
  const go = (to) => {
    anim = anim || track.getAnimations()[0];
    if (!anim) return;
    target = to;
    if (!raf) raf = requestAnimationFrame(step);
  };

  marquee.addEventListener('pointerenter', () => go(SLOW));
  marquee.addEventListener('pointerleave', () => go(1));
}
