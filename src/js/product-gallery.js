let refreshGallery;

export function updateProductGallery(product) {
  refreshGallery?.(product);
}

function isPlainClick(event) {
  return event.button === 0 && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey;
}

function bindSwipe(element, canSwipe, onSwipe) {
  let start;
  let lastSwipe;
  element.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' || !event.isPrimary || !canSwipe()) return;
    start = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });
  element.addEventListener('pointercancel', () => { start = undefined; });
  element.addEventListener('pointerup', (event) => {
    if (event.pointerId !== start?.id) return;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    start = undefined;
    if (Math.abs(x) < 45 || Math.abs(x) < 1.4 * Math.abs(y)) return;
    lastSwipe = { id: event.pointerId, time: performance.now() };
    onSwipe(x < 0 ? 1 : -1);
  });
  element.addEventListener('click', (event) => {
    if (!lastSwipe || !event.detail || event.pointerId !== lastSwipe.id || performance.now() - lastSwipe.time > 350) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);
}

function bringIntoView(list, thumbnail) {
  const viewport = list.getBoundingClientRect();
  const bounds = thumbnail.getBoundingClientRect();
  list.scrollLeft += Math.min(0, bounds.left - viewport.left) + Math.max(0, bounds.right - viewport.right);
  list.scrollTop += Math.min(0, bounds.top - viewport.top) + Math.max(0, bounds.bottom - viewport.bottom);
}

function setImage(image, caption, photo) {
  if (image.getAttribute('src') !== photo.src) image.src = photo.src;
  image.alt = photo.alt;
  caption.textContent = photo.caption;
  caption.hidden = !photo.caption;
}

export function initProductGallery() {
  const gallery = document.querySelector('[data-product-gallery]');
  const viewer = document.querySelector('[data-gallery-dialog]');
  if (!gallery || typeof viewer?.showModal !== 'function') return;

  const inline = gallery.querySelector('[data-gallery-thumbs]');
  const open = gallery.querySelector('[data-gallery-open]');
  const mainImage = open.querySelector('img');
  const mainCaption = gallery.querySelector('[data-gallery-caption]');
  const status = gallery.querySelector('[data-gallery-status]');
  const modalThumbs = viewer.querySelector('[data-gallery-viewer-thumbs]');
  const viewport = viewer.querySelector('[data-gallery-viewport]');
  const viewerImage = viewport.querySelector('[data-gallery-viewer-image]');
  const viewerCaption = viewer.querySelector('[data-gallery-viewer-caption]');
  const counter = viewer.querySelector('[data-gallery-count]');
  const previous = viewer.querySelector('[data-gallery-prev]');
  const next = viewer.querySelector('[data-gallery-next]');
  const zoom = viewer.querySelector('[data-gallery-zoom]');
  const zoomIn = zoom.querySelector('[data-gallery-zoom-in]');
  const zoomOut = zoom.querySelector('[data-gallery-zoom-out]');
  const close = viewer.querySelector('[data-gallery-close]');
  const productName = gallery.dataset.productName;
  const address = (source) => new URL(source, document.baseURI).href;

  let photos = [...inline.children].map((link) => ({
    src: link.getAttribute('href'),
    preview: link.querySelector('img').getAttribute('src'),
    alt: link.dataset.alt,
    caption: link.dataset.caption,
  }));
  const original = { src: gallery.dataset.baseImage, preview: gallery.dataset.baseImage, alt: gallery.dataset.baseAlt, caption: '' };
  const example = photos.find((photo) => photo.caption);
  let current = 0;
  let zoomed = false;
  let interacted = false;

  function setZoom(value) {
    zoomed = value;
    viewport.classList.toggle('is-zoomed', value);
    if (value) viewport.tabIndex = 0;
    else viewport.removeAttribute('tabindex');
    zoom.setAttribute('aria-label', value ? 'Fotoğrafı uzaklaştır' : 'Fotoğrafı yakınlaştır');
    zoomIn.hidden = value;
    zoomOut.hidden = !value;
    viewport.scrollTo(
      value ? (viewport.scrollWidth - viewport.clientWidth) / 2 : 0,
      value ? (viewport.scrollHeight - viewport.clientHeight) / 2 : 0,
    );
  }

  function select(index) {
    const selected = (index + photos.length) % photos.length;
    if (current !== selected) setZoom(false);
    current = selected;
    const photo = photos[current];
    const position = `${current + 1} / ${photos.length}`;
    open.href = photo.src;
    open.setAttribute('aria-label', `Fotoğrafı büyüt: ${photo.alt}`);
    setImage(mainImage, mainCaption, photo);
    status.textContent = viewer.open ? '' : `Ürün fotoğrafı ${position}`;

    for (const list of [inline, modalThumbs]) {
      list.querySelector('[aria-current]')?.removeAttribute('aria-current');
      const thumbnail = list.children[current];
      thumbnail.setAttribute('aria-current', 'true');
      if (!list.hidden && (list === inline || viewer.open)) bringIntoView(list, thumbnail);
    }

    if (viewer.open) {
      setImage(viewerImage, viewerCaption, photo);
      counter.textContent = position;
    }
  }

  function syncControls() {
    const single = photos.length === 1;
    inline.hidden = single;
    modalThumbs.hidden = single;
    previous.hidden = single;
    next.hidden = single;
  }

  function replaceThumbnails() {
    const active = document.activeElement;
    const list = active?.parentElement;
    const buttons = photos.map(({ src, preview, caption }, index) => {
      const link = document.createElement('a');
      link.className = 'pdp__thumb';
      link.href = src;
      link.dataset.galleryPhoto = '';
      link.setAttribute('aria-label', caption || `Fotoğraf ${index + 1}`);
      const thumbnail = document.createElement('img');
      thumbnail.width = 64;
      thumbnail.height = 64;
      thumbnail.loading = 'lazy';
      thumbnail.decoding = 'async';
      thumbnail.src = preview;
      thumbnail.alt = '';
      link.append(thumbnail);
      return link;
    });
    inline.replaceChildren(...buttons);
    modalThumbs.replaceChildren(...buttons.map((button) => button.cloneNode(true)));
    syncControls();
    if (list === inline || list === modalThumbs) {
      const focus = list.hidden ? (viewer.open ? close : open) : list.children[current];
      focus?.focus({ preventScroll: true });
    } else if (photos.length === 1 && (active === previous || active === next)) {
      close.focus({ preventScroll: true });
    }
  }

  refreshGallery = (product) => {
    if (product.id !== gallery.dataset.productGallery) return;
    const sources = product.images?.length ? product.images : [product.image];
    const updated = new Map();
    for (const [index, src] of sources.entries()) {
      const key = address(src);
      if (example && key === address(example.src)) updated.set(key, example);
      else if (key === address(original.src)) updated.set(key, original);
      else updated.set(key, { src, preview: src, alt: `${productName} · Fotoğraf ${index + 1}`, caption: '' });
    }
    if (example) updated.set(address(example.src), example);
    const newPhotos = [...updated.values()];
    if (newPhotos.length === photos.length && newPhotos.every((photo, i) => photo.src === photos[i].src)) return;

    const oldSource = address(photos[current].src);
    photos = newPhotos;
    current = interacted ? Math.max(0, photos.findIndex((photo) => address(photo.src) === oldSource)) : 0;
    setZoom(false);
    replaceThumbnails();
    select(current);
  };

  open.setAttribute('aria-haspopup', 'dialog');
  modalThumbs.replaceChildren(...[...inline.children].map((link) => link.cloneNode(true)));
  syncControls();

  for (const list of [inline, modalThumbs]) {
    list.addEventListener('click', (event) => {
      const thumbnail = event.target.closest('[data-gallery-photo]');
      if (!thumbnail || !isPlainClick(event)) return;
      event.preventDefault();
      interacted = true;
      select([...list.children].indexOf(thumbnail));
    });
  }

  bindSwipe(open, () => photos.length > 1, (direction) => {
    interacted = true;
    select(current + direction);
  });
  bindSwipe(viewport, () => photos.length > 1 && !zoomed, (direction) => select(current + direction));
  open.addEventListener('click', (event) => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    interacted = true;
    viewer.showModal();
    select(current);
  });
  previous.addEventListener('click', () => select(current - 1));
  next.addEventListener('click', () => select(current + 1));
  zoom.addEventListener('click', () => setZoom(!zoomed));
  close.addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', (event) => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => {
    setZoom(false);
    open.focus({ preventScroll: true });
  });
  viewer.addEventListener('keydown', (event) => {
    if (photos.length === 1 || (zoomed && event.target === viewport)) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    select(current + (event.key === 'ArrowRight' ? 1 : -1));
  });
}
