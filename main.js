// Links: #/ is the file list, #/education.md a file, #/experience.md:Tesla a section of it,
// #/blog the blog, #/blog/slug a post.

const Router = (() => {
    let applying = true; // until the first link has been read

    function current() {
        if (Desktop.active() === 'blog') return Blog.hash();
        const path = Nvim.path();
        if (path === START_DIR) return '#/';
        if (path?.startsWith(START_DIR + '/')) return '#/' + path.slice(START_DIR.length + 1);
        return '';
    }

    function update() {
        if (applying) return;
        const hash = current();
        track();
        if (hash === location.hash) return;
        try {
            history.pushState(null, '', hash || location.pathname + location.search);
        } catch {
            // Sandboxed previews don't allow history changes.
        }
    }

    // Posts are counted by the blog, once they have loaded.
    function track() {
        const path = current().slice(1) || '/';
        if (!path.startsWith('/blog/')) Analytics.hit(path, path === '/' ? 'Home' : path.slice(1));
    }

    function apply() {
        const [link, section] = decodeURIComponent(location.hash).split(':');
        const path = link.match(/^#\/(.*)$/)?.[1]
            .replace(/^projects\.md$/, 'projects')
            .replace(/^about-me\.md$/, 'education.md');
        applying = true;
        if (path === undefined) {
            if (Desktop.active() === 'blog') Desktop.close('blog');
            else if (Nvim.isRunning()) Shell.back();
        } else if (path === 'blog' || path.startsWith('blog/')) {
            Blog.open(path.slice(5));
        } else if (lookup(resolvePath(path, START_DIR))) {
            Desktop.open('terminal');
            Shell.edit(resolvePath(path, START_DIR), section);
        }
        applying = false;
        track();
    }

    addEventListener('popstate', apply);
    return { update, apply };
})();

Desktop.register('terminal', { onFocus: Shell.focus, onClose: Shell.reset });
Desktop.register('blog', { onFocus: Blog.focus, onClose: Blog.reset });

document.getElementById('shortcuts').addEventListener('click', e => {
    const name = e.target.closest('.shortcut')?.dataset.opens;
    if (name === 'blog') Blog.launch([]);
    else if (name) Desktop.open(name);
});

function updateClock() {
    const now = new Date();
    const $clock = document.getElementById('clock');
    $clock.dateTime = now.toISOString();
    $clock.textContent = now.toLocaleString(undefined, {
        weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
    });
}
updateClock();
setInterval(updateClock, 10_000);

Shell.reset();
Desktop.open('terminal');
Router.apply();
