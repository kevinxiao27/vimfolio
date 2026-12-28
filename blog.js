// The blog. Posts are Markdown files in posts/, listed in posts/index.json.

const Blog = (() => {
    const $view = document.getElementById('blog-view');
    const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV'];

    let slug = '';
    let shown = null;      // slug on screen, null when nothing has been rendered
    let showDrafts = false;
    let sections = [];     // [{ heading, button }]
    let parser = null;
    const viewCounts = new Map(); // slug → count, fetched when the site loads

    // ── Opening ──────────────────────────────────────

    function launch(args) {
        const drafts = args.includes('--drafts');
        if (drafts && !showDrafts) shown = null;
        showDrafts ||= drafts;
        open(drafts ? '' : slug);
    }

    function open(nextSlug) {
        slug = nextSlug;
        Desktop.open('blog');
        Router.update();
        if (shown !== slug) load();
    }

    async function load() {
        const wanted = shown = slug;
        try {
            const posts = await getPosts();
            const post = posts.find(p => p.slug === wanted);
            const markdown = post && await fetchFile(`${wanted}.md`).then(r => r.text());
            if (post) parser ??= await loadParser();
            if (wanted !== slug) return;
            if (post) {
                renderPost(post, markdown);
                if (!post.draft) Analytics.hit(`/blog/${post.slug}`, post.title);
            }
            else renderList(posts.filter(p => showDrafts || !p.draft), wanted && 'That post does not exist.');
        } catch (error) {
            console.error(error);
            if (wanted !== slug) return;
            renderList([], 'The blog could not be loaded. Check your connection and open it again.');
            shown = null;
        }
        $view.scrollTop = 0;
    }

    async function fetchFile(name) {
        const response = await fetch(`posts/${name}`);
        if (!response.ok) throw new Error(`posts/${name}: ${response.status}`);
        return response;
    }

    async function getPosts() {
        const posts = await fetchFile('index.json').then(r => r.json());
        return posts.sort((a, b) => b.date.localeCompare(a.date));
    }

    // Markdown plus footnotes: text[^1] and, on its own line, [^1]: the note.
    async function loadParser() {
        const { Marked } = await import('https://cdn.jsdelivr.net/npm/marked@15.0.12/lib/marked.esm.js');
        return new Marked({
            extensions: [
                {
                    name: 'note',
                    level: 'block',
                    start: src => src.match(/^\[\^[^\]]+\]:/m)?.index,
                    tokenizer(src) {
                        const match = src.match(/^\[\^([^\]]+)\]:[ \t]*(.+(?:\n(?!\[\^)(?!\s*\n).+)*)(?:\n|$)/);
                        if (match) return { type: 'note', raw: match[0], id: match[1], tokens: this.lexer.inlineTokens(match[2]) };
                    },
                    renderer(token) {
                        return `<aside data-note="${escapeHtml(token.id)}">${this.parser.parseInline(token.tokens)}</aside>`;
                    },
                },
                {
                    name: 'noteRef',
                    level: 'inline',
                    start: src => src.indexOf('[^'),
                    tokenizer(src) {
                        const match = src.match(/^\[\^([^\]]+)\]/);
                        if (match) return { type: 'noteRef', raw: match[0], id: match[1] };
                    },
                    renderer: token => `<button class="note-ref" data-ref="${escapeHtml(token.id)}"></button>`,
                },
            ],
        });
    }

    // ── View counts ──────────────────────────────────

    async function prefetchViews() {
        const posts = await getPosts().catch(() => []);
        posts.filter(post => !post.draft).forEach(async post => {
            const count = await Analytics.views(`/blog/${post.slug}`);
            if (!count) return;
            viewCounts.set(post.slug, count);
            // A post opened by a direct link can be on screen before its count arrives.
            const $views = shown === post.slug && $view.querySelector('.post-views');
            if ($views) $views.textContent = viewsText(post);
        });
    }

    // ── Rendering ────────────────────────────────────

    function renderList(posts, message) {
        sections = [];
        $view.innerHTML = `
            <div class="blog-layout">
                <nav class="blog-sidebar" aria-label="Blog">
                    <button class="blog-back" data-close><span>←</span>Desktop</button>
                </nav>
                <article class="blog-article">
                    <h1>Blog</h1>
                    ${posts.length ? `<ul class="post-list">${posts.map(post => `
                        <li><button data-slug="${escapeHtml(post.slug)}">
                            <span>${escapeHtml(post.title)}${seriesLine(post)}</span>
                            <span class="post-date">${post.draft ? 'Draft' : formatDate(post.date)}</span>
                        </button></li>`).join('')}</ul>`
                    : `<p class="blog-empty">${message || 'Coming soon.'}</p>`}
                </article>
            </div>`;
    }

    function renderPost(post, markdown) {
        $view.innerHTML = `
            <div class="blog-layout">
                <nav class="blog-sidebar" aria-label="Contents">
                    <button class="blog-back" data-slug=""><span>←</span>All posts</button>
                    <p class="contents-label">Contents</p>
                </nav>
                <article class="blog-article">
                    ${headerImage(post)}
                    <h1>${escapeHtml(post.title)}</h1>
                    <p class="post-date">${post.draft ? 'Draft' : formatDate(post.date)}<span class="post-views">${viewsText(post)}</span>${seriesLine(post)}</p>
                    ${parser.parse(markdown)}
                </article>
                <aside class="blog-notes" aria-label="Notes"></aside>
            </div>`;

        $view.querySelectorAll('article img').forEach(img => {
            img.src = new URL(img.getAttribute('src'), new URL('posts/', document.baseURI));
            img.addEventListener('load', placeNotes);
        });
        $view.querySelectorAll('article a[href^="http"]').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });

        buildContents();
        buildNotes();
        placeNotes();
        markCurrentSection();
    }

    function buildContents() {
        const sidebar = $view.querySelector('.blog-sidebar');
        const chapters = [...$view.querySelectorAll('article h2')];
        const intro = $view.querySelector('.post-date + h2') ? [] : [$view.querySelector('h1')];
        sections = [...intro, ...chapters].map(heading => {
            const i = chapters.indexOf(heading) + 1; // 0 for the intro
            const button = document.createElement('button');
            button.className = 'contents-item';
            button.innerHTML = `<span>${i ? (ROMAN[i - 1] ?? i) + '.' : ''}</span><span>${i ? heading.innerHTML : 'Intro'}</span>`;
            button.querySelectorAll('.note-ref').forEach(ref => ref.remove());
            button.addEventListener('click', () => scrollTo(heading));
            sidebar.append(button);
            return { heading, button };
        });

        let number = 0;
        $view.querySelectorAll('article h2, article h3').forEach(heading => {
            if (heading.tagName === 'H2') number = 0;
            else heading.insertAdjacentHTML('afterbegin', `<span class="number">${++number}.</span>`);
        });
    }

    function buildNotes() {
        const aside = $view.querySelector('.blog-notes');
        const texts = new Map([...$view.querySelectorAll('article [data-note]')].map(el => [el.dataset.note, el]));
        const notes = new Map();

        $view.querySelectorAll('.note-ref').forEach(ref => {
            const id = ref.dataset.ref;
            const text = texts.get(id);
            if (!text) return ref.replaceWith(`[^${id}]`);

            if (!notes.has(id)) {
                const number = String(notes.size + 1);
                const note = document.createElement('div');
                note.className = 'note';
                note.innerHTML = `
                    <div class="note-number">${number.padStart(2, '0')}</div>
                    <div>${text.innerHTML}</div>
                    <button class="note-back">Back to text ↑</button>`;
                note.querySelector('.note-back').addEventListener('click', () => { scrollTo(ref); flash(ref); });
                note.ref = ref;
                aside.append(note);
                notes.set(id, { note, number });
            }
            const { note, number } = notes.get(id);
            ref.textContent = number;
            ref.setAttribute('aria-label', `Note ${number}`);
            ref.addEventListener('click', () => { scrollTo(note, true); flash(note); });
        });
        texts.forEach(text => text.remove());

        if (!notes.size) return aside.remove();
        const button = document.createElement('button');
        button.className = 'contents-item contents-notes';
        button.innerHTML = '<span>→</span><span>Notes</span>';
        button.addEventListener('click', () => scrollTo(aside.firstElementChild));
        $view.querySelector('.blog-sidebar').append(button);
    }

    // Lines each note up with its reference, pushed down if the one above is in the way.
    function placeNotes() {
        const aside = $view.querySelector('.blog-notes');
        if (!aside) return;
        const top = aside.getBoundingClientRect().top;
        let free = 0;
        aside.querySelectorAll('.note').forEach(note => {
            const y = Math.max(note.ref.getBoundingClientRect().top - top - 4, free);
            note.style.top = `${y}px`;
            free = y + note.offsetHeight + 20;
        });
        aside.style.minHeight = getComputedStyle(aside.firstElementChild).position === 'absolute' ? `${free}px` : '';
    }

    function markCurrentSection() {
        if (!sections.length) return;
        const line = $view.getBoundingClientRect().top + 140;
        const atEnd = $view.scrollTop > 0 && $view.scrollTop + $view.clientHeight >= $view.scrollHeight - 2;
        const passed = sections.filter(({ heading }) => heading.getBoundingClientRect().top < line);
        const current = atEnd ? sections.at(-1) : passed.at(-1) ?? sections[0];
        sections.forEach(section => {
            section.button.classList.toggle('current', section === current);
            section.button.toggleAttribute('aria-current', section === current);
        });
    }

    function scrollTo(el, onlyIfHidden = false) {
        const view = $view.getBoundingClientRect();
        const rect = el.getBoundingClientRect();
        if (onlyIfHidden && rect.top >= view.top && rect.bottom <= view.bottom) return;
        const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
        $view.scrollBy({ top: rect.top - view.top - 60, behavior: smooth ? 'smooth' : 'auto' });
    }

    function flash(el) {
        el.classList.add('flash');
        setTimeout(() => el.classList.remove('flash'), 1500);
    }

    function headerImage({ header }) {
        return header ? `<figure class="post-header">
                        <img src="${escapeHtml(header.src)}" alt="${escapeHtml(header.alt)}">
                        <figcaption><a href="${escapeHtml(header.source)}">${escapeHtml(header.credit)}</a></figcaption>
                    </figure>` : '';
    }

    function seriesLine(post) {
        return post.series ? ` <span class="post-series">${escapeHtml(post.series)}</span>` : '';
    }

    function viewsText({ slug }) {
        const count = viewCounts.get(slug);
        return count ? ` · ${escapeHtml(count)} ${count === '1' ? 'view' : 'views'}` : '';
    }

    function formatDate(date) {
        return new Date(date + 'T00:00').toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
    }

    // ── Events ───────────────────────────────────────

    $view.addEventListener('click', e => {
        const button = e.target.closest('button');
        if (button?.dataset.slug !== undefined) open(button.dataset.slug);
        else if (button && 'close' in button.dataset) Desktop.close('blog');
    });
    $view.addEventListener('scroll', markCurrentSection, { passive: true });
    new ResizeObserver(placeNotes).observe($view);
    document.fonts.addEventListener('loadingdone', placeNotes);

    function reset() {
        slug = '';
        shown = null;
        showDrafts = false;
        $view.replaceChildren();
    }

    prefetchViews();

    return {
        launch, open, reset,
        focus: () => $view.focus({ preventScroll: true }),
        hash: () => (slug ? `#/blog/${slug}` : '#/blog'),
    };
})();
