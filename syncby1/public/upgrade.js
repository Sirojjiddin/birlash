(() => {
  // AI Quiz: faqat mavzu va savollar soni ko'rinadi, qolgani yig'ilgan bo'limda
  const box = document.querySelector('#tabAi .ai-box');
  if (box) {
    const rest = [...box.children].filter(el => el.matches('.ai-prov,.ai-grid,.ai-file,label.sw') || (el.matches('.ai-cnt') && el.querySelector('#aiTime')));
    if (rest.length) {
      const more = document.createElement('details');
      more.className = 'ai-more';
      more.innerHTML = '<summary>Qo‘shimcha sozlamalar</summary>';
      rest[0].before(more);
      more.append(...rest);
    }
  }
  // Bosh sahifa: Hot apps
  const main = document.querySelector('#home .bl-main');
  if (!main) return;
  const apps = [['ai', 'AI Quiz', 'Savollarni AI tuzadi', '#6d46d9'], ['games', 'Birlash Games', 'Birga o‘ynang', '#b8406c'],
    ['quiz', 'Viktorina', 'O‘z savollaringiz', '#24709f'], ['att', 'Davomat', 'Kim kelganini belgilang', '#24775a']];
  const s = document.createElement('section');
  s.className = 'bl-card bl-hot';
  s.innerHTML = '<div class="bl-top"><h2>Hot apps</h2></div><div class="bl-apps">' + apps.map(([id, t, d, c]) =>
    `<button type="button" data-app="${id}" style="--c:${c}"><b>${t}</b><small>${d}</small></button>`).join('') + '</div>';
  s.onclick = e => {
    const b = e.target.closest('[data-app]'), nav = document.getElementById('sideMenu');
    if (b && nav) window.QUICK_OPEN?.(b.dataset.app, b.querySelector('b').textContent, nav);
  };
  main.querySelector('.bl-roles').after(s);
})();
