// Windows: open, close, minimize, maximize, focus and drag.

const Desktop = (() => {
    const apps = {};
    let topLayer = 10;
    let active = null;

    const isOpen = name => !apps[name].el.hidden;

    function register(name, { onFocus, onClose }) {
        const el = document.getElementById(name);
        apps[name] = { el, onFocus, onClose, running: false };

        el.addEventListener('pointerdown', () => raise(name));
        el.querySelector('.window-buttons').addEventListener('click', e => {
            const action = e.target.closest('button')?.dataset.action;
            if (action === 'close') close(name);
            if (action === 'minimize') hide(name);
            if (action === 'maximize') toggleMaximize(name);
        });

        const bar = el.querySelector('.title-bar');
        bar.addEventListener('dblclick', e => {
            if (!e.target.closest('button')) toggleMaximize(name);
        });
        bar.addEventListener('pointerdown', e => startDrag(e, el));
    }

    function raise(name) {
        if (active === name) return;
        active = name;
        apps[name].el.style.zIndex = ++topLayer;
        Object.entries(apps).forEach(([key, app]) => app.el.classList.toggle('active', key === name));
    }

    function open(name) {
        const app = apps[name];
        app.el.hidden = false;
        app.running = true;
        raise(name);
        app.onFocus();
        updateShortcuts();
    }

    function hide(name) {
        apps[name].el.hidden = true;
        if (active === name) {
            active = null;
            const next = Object.keys(apps)
                .filter(isOpen)
                .sort((a, b) => apps[b].el.style.zIndex - apps[a].el.style.zIndex)[0];
            if (next) open(next);
        }
        updateShortcuts();
        Router.update();
    }

    function close(name) {
        apps[name].running = false;
        apps[name].el.classList.remove('maximized');
        apps[name].el.removeAttribute('style');
        apps[name].onClose();
        hide(name);
    }

    function toggleMaximize(name) {
        apps[name].el.classList.toggle('maximized');
    }

    function updateShortcuts() {
        document.querySelectorAll('.shortcut').forEach(button => {
            button.classList.toggle('running', apps[button.dataset.opens].running);
        });
    }

    function startDrag(e, el) {
        if (e.button !== 0 || e.target.closest('button')) return;
        if (el.classList.contains('maximized') || matchMedia('(max-width: 720px) and (pointer: coarse)').matches) return;
        e.preventDefault();

        const area = el.parentElement.getBoundingClientRect();
        const rect = el.getBoundingClientRect();
        const offsetX = e.clientX - rect.left;
        const offsetY = e.clientY - rect.top;

        const move = ev => {
            const left = ev.clientX - offsetX - area.left;
            const top = ev.clientY - offsetY - area.top;
            el.style.left = `${Math.min(Math.max(left, 120 - rect.width), area.width - 120)}px`;
            el.style.top = `${Math.min(Math.max(top, 0), area.height - 44)}px`;
        };
        const stop = () => {
            removeEventListener('pointermove', move);
            removeEventListener('pointerup', stop);
            removeEventListener('pointercancel', stop);
        };
        addEventListener('pointermove', move);
        addEventListener('pointerup', stop);
        addEventListener('pointercancel', stop);
    }

    return { register, open, close, isOpen, active: () => active };
})();
