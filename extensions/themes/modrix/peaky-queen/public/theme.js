export function mountSalon() {
    const all = (selector, scope = document) => [...scope.querySelectorAll(selector)];
    const one = selector => document.querySelector(selector);
    const header = one('.sc header');
    if (!header || header.dataset.mounted) return;
    header.dataset.mounted = 'true';
    const motion = matchMedia('(prefers-reduced-motion: no-preference)');
    const toggle = one('.sc-toggle');
    const nav = one('#sc-nav');
    const setMenu = open => {
        nav.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', open);
        toggle.textContent = open ? '×' : '☰';
    };
    toggle.onclick = () => setMenu(!nav.classList.contains('open'));
    nav.onclick = () => setMenu(false);
    header.onkeydown = e => { if (e.key === 'Escape') setMenu(false); };
    const slides = one('.sc-slides');
    if (slides) {
        const dots = all('.sc-dots [data-slide]');
        const pause = one('.sc-dots [data-pause]');
        const photos = all('img', slides);
        let current = 0, timer;
        function show(n) {
            current = n;
            photos.forEach((pic,i) => pic.classList.toggle('active', i === n));
            dots.forEach((dot,i) => dot.setAttribute('aria-pressed', i === n));
        }
        function play(enabled) {
            clearInterval(timer);
            timer = enabled ? setInterval(() => {
                if (!document.contains(slides)) return clearInterval(timer);
                if (!document.hidden && slides.getBoundingClientRect().bottom > 0) show((current+1)%photos.length);
            }, 7200) : null;
            pause.textContent = enabled ? 'Ⅱ' : '▶';
            pause.setAttribute('aria-label', enabled ? 'Pause slideshow' : 'Play slideshow');
        }
        show(0);
        slides.classList.add('playing');
        play(motion.matches);
        pause.onclick = () => play(!timer);
        dots.forEach((dot,i) => dot.onclick = () => { show(i); play(false); });
    }
    all('.sc-panes').forEach(row => all('figure',row).forEach(fig => {
        fig.tabIndex = 0;
        fig.onfocus = fig.onpointerenter = () => {
            all('figure',row).forEach(other => other.classList.toggle('selected', other === fig));
        };
    }));
    function tabs(buttons, panels) {
        all(buttons).forEach((btn,i) => btn.onclick = () => {
            all(buttons).forEach((item,j) => item.setAttribute('aria-pressed', i === j));
            all(panels).forEach((panel,j) => panel.hidden = i !== j);
        });
    }
    tabs('.sc-tabs button','.sc-change');
    tabs('[data-review]','.sc-review article');
    all('[data-review]').forEach((btn,i) => btn.addEventListener('click', () => {
        all('.sc-review > div + div > div').forEach((pic,j) => pic.hidden = i !== j);
    }));
    all('.sc-compare input').forEach(input => input.oninput = () => input.parentNode.style.setProperty('--cut', input.value+'%'));
    const form = one('.sc-book form');
    if (form) {
        const params = new URLSearchParams(location.search);
        const date = form.elements.namedItem('Date');
        const today = new Date();
        date.min = new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().slice(0,10);
        for (const field of ['Service','Stylist']) {
            const select = form.elements.namedItem(field);
            const value = params.get(field.toLowerCase()) || (field === 'Stylist' ? one('.sc-subhero h1')?.textContent : '');
            if ([...select.options].some(option => option.value === value)) select.value = value;
        }
        form.onsubmit = event => {
            event.preventDefault();
            const body = [...new FormData(form)].map(([key,value]) => key+' — '+value).join('\n');
            form.querySelector('output').textContent = 'Send the draft in your email app to request your visit. If it did not open, please call the studio.';
            location.href = form.action+'?subject=Salon%20appointment%20request&body='+encodeURIComponent(body);
        };
    }
    if (motion.matches && 'IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
            for (const {target,isIntersecting} of entries) {
                if (!isIntersecting) continue;
                target.classList.remove('sc-wait');
                target.classList.add('sc-arrived');
                observer.unobserve(target);
            }
        }, {rootMargin:'0px 0px 40px 0px'});
        all('.sc-head, .sc-steps article, .sc-panes, .sc-team a, .sc-review, .sc-book, .sc-trio, .sc-faq, .sc-story, .sc-reason > div').forEach(el => {
            if (el.getBoundingClientRect().top < innerHeight) return;
            el.classList.add('sc-wait');
            observer.observe(el);
        });
    }
    if (location.hash) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
}
