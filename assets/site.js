// Arabic / English toggle. No tracking, no outside requests.
// The page opens in Arabic; #en in the address opens it in English.
{
  const root = document.documentElement;
  const btn = document.getElementById('langBtn');
  const titles = {
    ar: 'Tut Studios | استوديوهات توت الإبداعية',
    en: 'Tut Studios | Creative production platform built for Arabic'
  };

  const apply = (lang) => {
    const en = lang === 'en';
    root.classList.toggle('en', en);
    root.lang = en ? 'en' : 'ar';
    root.dir = en ? 'ltr' : 'rtl';
    document.title = titles[en ? 'en' : 'ar'];
    btn.textContent = en ? 'العربية' : 'English';
    btn.lang = en ? 'ar' : 'en';
    btn.setAttribute('aria-label', en ? 'عرض الصفحة بالعربية' : 'View this page in English');
    try { localStorage.setItem('tut-lang', root.lang); } catch (e) { /* storage not available */ }
  };

  let start = 'ar';
  try { start = localStorage.getItem('tut-lang') || 'ar'; } catch (e) { /* ignore */ }
  if (location.hash === '#en') start = 'en';
  if (location.hash === '#ar') start = 'ar';

  root.classList.add('js');
  btn.hidden = false;
  apply(start);

  btn.addEventListener('click', () => apply(root.lang === 'en' ? 'ar' : 'en'));
}
