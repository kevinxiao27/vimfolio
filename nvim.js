// A read-only nvim with oil.nvim style directory buffers.

const Nvim = (() => {
    const $root = document.getElementById('nvim');
    const $winbar = document.getElementById('nvim-winbar');
    const $buffer = document.getElementById('nvim-buffer');
    const $mode = document.getElementById('nvim-mode');
    const $hints = document.getElementById('nvim-hints');
    const $pos = document.getElementById('nvim-pos');
    const $message = document.getElementById('nvim-message');
    const $command = document.getElementById('nvim-command');
    const $commandInput = document.getElementById('nvim-command-input');

    const HELP = [
        ['heading', 'Moving around'],
        ['j / k', 'down / up'],
        ['gg / G', 'first / last line'],
        ['{n}G', 'line n'],
        ['Ctrl-d / Ctrl-u', 'half a page down / up'],
        ['heading', 'Files'],
        ['-', 'open the parent directory'],
        ['Enter', 'open the file or directory under the cursor'],
        ['gx', 'open the link or app under the cursor'],
        ['heading', 'Commands'],
        [':e {file}', 'edit a file or directory'],
        [':set rnu', 'relative line numbers (:set nornu to undo)'],
        [':help', 'this page'],
        [':q', 'quit'],
    ];

    let view = null;      // { kind: 'intro' | 'dir' | 'file' | 'help', path, cursor }
    let beforeHelp = null;
    let cwd = START_DIR;
    let count = '';
    let pending = '';
    let relativeNumbers = false;
    let onQuit = () => {};

    // ── Buffers ──────────────────────────────────────

    function open(path, selected) {
        const node = lookup(path);
        if (node?.type === 'app') {
            showMessage(`Press gx to open ${baseName(path)}`);
            return;
        }
        if (!node) {
            showMessage(`E484: Can't open file ${tildePath(path)}`);
            return;
        }
        const names = node.type === 'dir' ? listEntries(node).map(([name]) => name) : [];
        show({ kind: node.type, path, cursor: Math.max(names.indexOf(selected), 0) });
    }

    function openParent() {
        if (view.kind === 'intro') open(cwd);
        else if (view.kind === 'help') show(beforeHelp);
        else if (view.path !== '/') open(parentPath(view.path), baseName(view.path));
    }

    function show(next) {
        view = next;
        count = pending = '';
        showMessage('');
        render();
        Router.update();
    }

    function openSelected() {
        if (view.kind === 'intro') open(cwd);
        else if (view.kind === 'dir') open(resolvePath(selected()[0], view.path));
        else moveTo(view.cursor + 1);
    }

    const selected = () => listEntries(lookup(view.path))[view.cursor];

    function openLink() {
        if (view.kind === 'dir' && selected()[1].type === 'app') {
            selected()[1].open([]);
            return;
        }
        const link = $buffer.querySelector('.line.cursor a');
        if (link) window.open(link.href, '_blank', 'noopener');
        else showMessage('No link on this line');
    }

    // ── Rendering ────────────────────────────────────

    function bufferLines() {
        if (view.kind === 'dir') {
            return listEntries(lookup(view.path)).map(([name, node]) => ({ html: entryHtml(name + (node.type === 'dir' ? '/' : ''), node) }));
        }
        if (view.kind === 'help') {
            return HELP.flatMap(([key, text], i) => key === 'heading'
                ? [...(i ? [{ html: '' }] : []), { html: `<span class="heading">${text}</span>` }]
                : [{ html: `<span class="help-key">${key}</span>${text}` }]);
        }
        return lookup(view.path).lines();
    }

    function render() {
        renderWinbar();
        $buffer.className = `buffer-${view.kind}`;
        if (view.kind === 'intro') {
            $buffer.innerHTML = `
                <div class="intro">
                    <p class="name">Kevin Xiao</p>
                    <p>CS + Business @ UBC</p>
                    <p>Incoming @ Perplexity · Prev @ Tesla</p>
                    <button class="intro-hint" data-key="-">press <kbd>-</kbd> to explore</button>
                </div>`;
        } else {
            $buffer.innerHTML = bufferLines().map(line => `
                <div class="line${line.hang ? ' hang' : ''}">
                    <span class="line-number"></span><span class="line-text">${line.html || '&nbsp;'}</span>
                </div>`).join('');
            $buffer.scrollTop = 0;
        }
        renderCursor();
        document.getElementById('terminal-title').textContent = 'nvim';
    }

    function renderWinbar() {
        $winbar.hidden = view.kind === 'intro';
        if (view.kind === 'help') {
            $winbar.textContent = 'help';
        } else if (view.kind === 'file') {
            const parent = parentPath(view.path);
            $winbar.innerHTML = `<button data-key="-">${tildePath(parent)}/</button><span>${baseName(view.path)}</span>`;
        } else if (view.kind === 'dir') {
            $winbar.textContent = view.path === '/' ? '/' : tildePath(view.path) + '/';
        }
    }

    function renderCursor() {
        const lines = $buffer.querySelectorAll('.line');
        lines.forEach((line, i) => {
            const current = i === view.cursor;
            line.classList.toggle('cursor', current);
            line.firstElementChild.textContent = relativeNumbers && !current ? Math.abs(i - view.cursor) : i + 1;
        });

        const current = lines[view.cursor];
        if (current) {
            const margin = 32;
            const top = current.offsetTop - margin;
            const bottom = current.offsetTop + current.offsetHeight + margin;
            if (top < $buffer.scrollTop) $buffer.scrollTop = top;
            else if (bottom > $buffer.scrollTop + $buffer.clientHeight) $buffer.scrollTop = bottom - $buffer.clientHeight;
        }

        $pos.textContent = count + pending || (lines.length ? `${view.cursor + 1}/${lines.length}` : '');
        const openKey = view.kind === 'dir' && selected()[1].type === 'app' ? 'gx' : 'Enter';
        $hints.innerHTML = {
            intro: '<button data-command="help">:help</button>',
            dir: `<button data-key="-">- up</button><button data-key="${openKey}">${openKey} open</button>`,
            file: '<button data-key="-">- files</button>',
            help: '<button data-key="-">- back</button>',
        }[view.kind] + '<button data-command="q">:q quit</button>';
    }

    function showMessage(text) {
        $message.textContent = text;
    }

    function moveTo(line) {
        const total = $buffer.querySelectorAll('.line').length;
        view.cursor = Math.max(0, Math.min(line, total - 1));
        renderCursor();
    }

    // Puts the section that mentions the text at the top of the window.
    function jumpTo(text) {
        const lines = [...$buffer.querySelectorAll('.line')];
        const match = lines.findIndex(line => line.textContent.includes(text));
        const heading = lines.findLastIndex((line, i) => i <= match && line.querySelector('.heading'));
        if (heading < 0) return;
        moveTo(heading);
        $buffer.scrollTop = lines[heading].offsetTop - 8;
    }

    // ── Commands ─────────────────────────────────────

    function openCommandLine() {
        showMessage('');
        $command.hidden = false;
        $commandInput.value = '';
        $commandInput.focus();
    }

    function closeCommandLine() {
        $command.hidden = true;
        document.getElementById('terminal').focus({ preventScroll: true });
    }

    function runCommand(input) {
        const [name, ...args] = input.trim().split(/\s+/);
        const arg = args.join(' ');
        if (!name) return;
        if (/^\d+$/.test(name)) return moveTo(Number(name) - 1);
        if (/^(q|quit|wq|x)!?$/.test(name) && view.kind === 'help') return show(beforeHelp);
        if (/^(q|quit|wq|x|qa|qall|wqa|xa)!?$/.test(name)) return quit();
        if (name === 'h' || name === 'help') return openHelp();
        if ((name === 'e' || name === 'edit') && arg) return open(resolvePath(arg, cwd));
        if (name === 'set' && /^(no)?(rnu|relativenumber)$/.test(arg)) {
            relativeNumbers = !arg.startsWith('no');
            return renderCursor();
        }
        if (name === 'w' || name === 'write') return showMessage("E45: 'readonly' option is set");
        showMessage(`E492: Not an editor command: ${input.trim()}`);
    }

    function openHelp() {
        if (view.kind === 'help') return;
        beforeHelp = view;
        show({ kind: 'help', cursor: 0 });
    }

    function quit() {
        $root.hidden = true;
        view = null;
        onQuit();
    }

    $command.addEventListener('submit', e => {
        e.preventDefault();
        closeCommandLine();
        runCommand($commandInput.value);
    });
    $commandInput.addEventListener('keydown', e => {
        const emptied = e.key === 'Backspace' && !$commandInput.value;
        if (e.key === 'Escape' || emptied || (e.ctrlKey && e.key === 'c')) {
            e.preventDefault();
            closeCommandLine();
        }
        e.stopPropagation();
    });
    $commandInput.addEventListener('blur', () => { $command.hidden = true; });

    // ── Input ────────────────────────────────────────

    function handleKey(e) {
        if (e.metaKey || e.altKey || ['Shift', 'Control'].includes(e.key)) return;

        if (e.ctrlKey) {
            const half = Math.max(1, Math.floor($buffer.clientHeight / 28 / 2));
            if (e.key === 'd') moveTo(view.cursor + half);
            else if (e.key === 'u') moveTo(view.cursor - half);
            else return;
            e.preventDefault();
            return;
        }
        if (e.key === 'Tab') return;
        if (e.key === 'Enter' && e.target.closest('button, a')) return;

        e.preventDefault();
        press(e.key);
    }

    function press(key) {
        showMessage('');
        if (/^[1-9]$/.test(key) || (key === '0' && count)) {
            count += key;
            return renderCursor();
        }

        const combo = pending + key;
        const n = Number(count);
        if (!pending && (key === 'g' || key === 'Z')) {
            pending = key;
            return renderCursor();
        }
        count = pending = '';

        switch (combo) {
            case 'j': case 'ArrowDown': return moveTo(view.cursor + (n || 1));
            case 'k': case 'ArrowUp': return moveTo(view.cursor - (n || 1));
            case 'gg': return moveTo((n || 1) - 1);
            case 'G': return moveTo(n ? n - 1 : Infinity);
            case 'gx': return openLink();
            case '-': return openParent();
            case 'Enter': return openSelected();
            case ':': return openCommandLine();
            case 'ZZ': case 'ZQ': return quit();
            case 'i': case 'a': case 'o': case 'I': case 'A': case 'O': case 'x': case 'p':
                showMessage("E21: Cannot make changes, 'modifiable' is off");
        }
        renderCursor();
    }

    $root.addEventListener('click', e => {
        const button = e.target.closest('button');
        if (button?.dataset.key === 'gx') return openLink();
        if (button?.dataset.key) return press(button.dataset.key);
        if (button?.dataset.command) return runCommand(button.dataset.command);

        const line = e.target.closest('.line');
        if (!line || e.target.closest('a') || !getSelection().isCollapsed) return;
        moveTo([...$buffer.children].indexOf(line));
        if (view.kind === 'dir') openSelected();
    });

    // ── Lifecycle ────────────────────────────────────

    function start({ path, from, quit: whenDone }) {
        cwd = from;
        onQuit = whenDone;
        $root.hidden = false;
        if (path) {
            view = { kind: 'intro', cursor: 0 };
            open(path);
        } else {
            show({ kind: 'intro', cursor: 0 });
        }
    }

    function kill() {
        $root.hidden = true;
        view = null;
    }

    return {
        start, kill, handleKey, jumpTo,
        isRunning: () => view !== null,
        path: () => view?.path,
    };
})();
