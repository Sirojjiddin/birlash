// http (lokal Wi-Fi) manzilda navigator.clipboard yo'q: nusxalash uchun zaxira usul
if (!navigator.clipboard) Object.defineProperty(navigator, 'clipboard', { value: { writeText(text) {
  const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0';
  document.body.append(t); t.select();
  const ok = document.execCommand('copy'); t.remove();
  return ok ? Promise.resolve() : Promise.reject(new Error('copy'));
} } });
