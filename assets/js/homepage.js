(() => {
  const theme = document.getElementById('themeToggle');
  const preference = window.matchMedia('(prefers-color-scheme: dark)');
  const root = document.documentElement;
  let explicit = ['dark', 'light'].includes(root.dataset.theme);
  const dark = () => root.dataset.theme === 'dark' || (!explicit && preference.matches);
  function syncTheme() {
    theme.setAttribute('aria-pressed', String(dark()));
    theme.title = dark() ? 'Switch to light mode' : 'Switch to dark mode';
    document.querySelector('meta[name="theme-color"]').content = dark() ? '#111316' : '#fafafa';
  }
  theme.addEventListener('click', () => {
    root.dataset.theme = dark() ? 'light' : 'dark';
    explicit = true;
    try { localStorage.setItem('theme', root.dataset.theme); } catch (_) {}
    syncTheme();
  });
  if (preference.addEventListener) preference.addEventListener('change', syncTheme);
  syncTheme();

  const greetings = [
    'print("Hello, world!")\n> Hi, human 👋',
    'seed = 42\n> Luck initialized.',
    'loss.backward()\n> Coffee required.',
    'p(good_day) = 0.999\n> Calibrated optimism.',
    'assert you.are_awesome\n> Test passed.',
    'gradient_ascent(life)\n> Keep going ↑',
    'print("你好！")\n> Thanks for stopping by.'
  ];
  let runs = 0;
  const sparkles = document.querySelector('.sparkles');
  function greet() {
    const output = document.getElementById('greetingOutput');
    output.textContent = greetings[runs % greetings.length];
    runs += 1;
    document.getElementById('greetingCount').textContent = String(runs).padStart(2, '0');
    sparkles.classList.remove('play');
    void sparkles.offsetWidth;
    sparkles.classList.add('play');
  }
  document.getElementById('avatarHi').addEventListener('click', greet);
  document.getElementById('greetingButton').addEventListener('click', greet);

  // Keep the original ClustrMaps embed. Load only when the visible panel is
  // approached, and show an explicit status if a browser or provider blocks it.
  const panel = document.getElementById('visitorPanel');
  const mount = document.getElementById('clustrmaps-mount');
  const status = document.getElementById('mapStatus');
  const loadButton = document.getElementById('mapLoad');
  let loading = false, loaded = false, timeout, observer;
  function settle(success) {
    loading = false;
    loaded = success;
    clearTimeout(timeout);
    if (observer) observer.disconnect();
    loadButton.disabled = false;
    loadButton.hidden = success;
    mount.classList.toggle('has-map', success);
    mount.dataset.label = success ? '' : 'Map unavailable';
    status.textContent = success ? 'Live visitor map · ClustrMaps' : 'ClustrMaps could not load the map. Try again later.';
    loadButton.textContent = 'Retry map';
  }
  function inspectMap() {
    const widget = mount.querySelector('#clustrmaps-widget-v2, img, iframe, canvas, svg');
    if (widget && widget.getBoundingClientRect().height > 12) settle(true);
  }
  function loadMap() {
    if (loading || loaded) return;
    if (location.protocol === 'file:') {
      status.textContent = 'The live map may require a hosted page; loading from ClustrMaps…';
    } else {
      status.textContent = 'Loading live visitor map from ClustrMaps…';
    }
    loading = true;
    mount.dataset.label = 'Loading map…';
    loadButton.disabled = true;
    loadButton.textContent = 'Loading…';
    mount.replaceChildren();
    const script = document.createElement('script');
    script.id = 'clustrmaps';
    script.async = true;
    const bg = dark() ? '171a20' : 'ffffff';
    const fg = dark() ? 'c3c8d0' : '646c78';
    script.src = 'https://cdn.clustrmaps.com/map_v2.js?cl=385b99&co=' + bg + '&cmo=6487cc&cmn=b3c6ec&ct=' + fg + '&w=a&t=n&d=HVWYF2PFgGFRHKYzV_s0j4i6jvtqi_41aWYsytB0HE8';
    script.onload = inspectMap;
    script.onerror = () => { script.remove(); settle(false); };
    observer = new MutationObserver(inspectMap);
    observer.observe(mount, {childList:true, subtree:true, attributes:true});
    mount.appendChild(script);
    timeout = window.setTimeout(() => { inspectMap(); if (loading) settle(false); }, 10000);
  }
  loadButton.addEventListener('click', loadMap);
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) { io.disconnect(); loadMap(); }
    }, { threshold:.1 });
    io.observe(panel);
  } else {
    loadMap();
  }
  document.getElementById('copyrightYear').textContent = String(new Date().getFullYear());
})();
