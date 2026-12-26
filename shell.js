// The shell the terminal starts in.

const Shell = (() => {
    const $shell = document.getElementById('shell');
    const $output = document.getElementById('shell-output');
    const $form = document.getElementById('shell-form');
    const $prompt = document.getElementById('shell-prompt');
    const $input = document.getElementById('shell-input');
    const $ghost = document.getElementById('shell-ghost');
    const $title = document.getElementById('terminal-title');

    const touch = matchMedia('(hover: none) and (pointer: coarse)');

    let cwd = START_DIR;
    let previousDir = START_DIR;
    let history = [];
    let historyIndex = 0;
    let fromLink = false; // nvim was opened by a link, so leaving it returns to the same spot
    let scrollBefore = 0;

    // ── Output ───────────────────────────────────────

    function print(content, className = '') {
        const line = document.createElement('div');
        line.className = `shell-line ${className}`;
        if (typeof content === 'string') line.textContent = content || '\u00a0';
        else line.innerHTML = content.html || '&nbsp;';
        $output.append(line);
    }

    const promptHtml = () => `<span class="prompt-user">kevin@portfolio </span><span class="prompt-path">${tildePath(cwd)}</span> $`;

    function prompt() {
        $prompt.innerHTML = promptHtml();
        $title.textContent = `kevin@portfolio: ${tildePath(cwd)}`;
        $shell.scrollTop = $shell.scrollHeight;
    }

    // ── Commands ─────────────────────────────────────

    const commands = {
        help() {
            [
                ['whoami', 'about me'],
                ['ls [-la] [dir]', 'list files (also ll and lt)'],
                ['cd [dir]', 'change directory'],
                ['cat <file>', 'print a file'],
                ['nvim [file]', 'open the editor'],
                ['open Blog.app', 'open the blog'],
                ['pwd', 'print the current directory'],
                ['clear', 'clear the screen'],
                ['exit', 'close the terminal'],
            ].forEach(([usage, text]) => print({
                html: `<span class="help-key">${escapeHtml(usage)}</span>${text}`,
            }));
        },

        whoami() { buildWhoamiLines().forEach(line => print(line)); },

        pwd() { print(cwd); },

        clear() { $output.replaceChildren(); },

        exit() { Desktop.close('terminal'); },

        cd(args) {
            const path = args[0] === '-' ? previousDir : resolvePath(args[0] ?? '~', cwd);
            const node = lookup(path);
            if (!node) return print(`cd: ${args[0]}: No such file or directory`, 'error');
            if (node.type === 'app') return print(`cd: ${appHint(baseName(path))}`, 'error');
            if (node.type !== 'dir') return print(`cd: ${args[0]}: Not a directory`, 'error');
            previousDir = cwd;
            cwd = path;
        },

        // ls, ll and lt match my eza aliases.
        ls(args) {
            const flags = args.filter(arg => /^-[^-]/.test(arg)).join('').replaceAll('-', '');
            const unknown = flags.match(/[^alh1]/);
            if (unknown) return print(`ls: unknown option -${unknown[0]}`, 'error');
            forEachTarget('ls', args, (name, node) => {
                const entries = node.type === 'dir' ? listEntries(node) : [[name, node]];
                if (flags.includes('l')) entries.forEach(entry => print({ html: longEntry(...entry) }, 'listing'));
                else if (flags.includes('1')) entries.forEach(entry => print({ html: entryHtml(...entry) }));
                else print({ html: entries.map(entry => entryHtml(...entry)).join('') }, 'columns');
            });
        },

        ll(args) {
            forEachTarget('ll', args, (name, node) => {
                const entries = node.type === 'dir' ? listEntries(node) : [[name, node]];
                entries.forEach(entry => print({ html: longEntry(...entry, true) }, 'listing'));
            });
        },

        lt(args) {
            forEachTarget('lt', args, (name, node) => {
                print({ html: entryHtml(name, node) });
                if (node.type === 'dir') printTree(node, '', 2);
            });
        },

        open(args) {
            const byName = args[0] === '-a';
            const target = byName ? args[1] : args[0];
            if (!target) return print('usage: open <file>', 'error');
            const path = resolvePath(byName ? `${START_DIR}/${target.replace(/\.app$/i, '')}.app` : target, cwd);

            // Names are case-insensitive, as on a Mac.
            const parent = lookup(parentPath(path));
            const match = parent?.type === 'dir' && listEntries(parent)
                .find(([name]) => name.toLowerCase() === baseName(path).toLowerCase());
            if (!match) return print(`open: ${target}: No such file or application`, 'error');
            if (match[1].type === 'app') match[1].open(args);
            else commands.nvim([resolvePath(match[0], parentPath(path))]);
        },

        cat(args) {
            if (!args.length) return print('usage: cat <file>', 'error');
            args.forEach(arg => {
                const node = lookup(resolvePath(arg, cwd));
                if (!node) print(`cat: ${arg}: No such file or directory`, 'error');
                else if (node.type === 'dir') print(`cat: ${arg}: Is a directory`, 'error');
                else if (node.type === 'app') print(`cat: ${appHint(baseName(resolvePath(arg, cwd)))}`, 'error');
                else node.lines().forEach(line => print({ html: line.html }, line.hang ? 'hang' : ''));
            });
        },

        nvim(args) {
            const path = args[0] && resolvePath(args[0], cwd);
            if (path && !lookup(path)) return print(`nvim: ${args[0]}: No such file or directory`, 'error');
            if (path && lookup(path).type === 'app') return print(`nvim: ${appHint(baseName(path))}`, 'error');
            fromLink = false;
            scrollBefore = $shell.scrollTop;
            $shell.hidden = true;
            Nvim.start({ path, from: cwd, quit: resume });
            focus();
        },
    };
    commands.vim = commands.vi = commands.nvim;

    function forEachTarget(command, args, show) {
        const targets = args.filter(arg => !arg.startsWith('-'));
        (targets.length ? targets : ['.']).forEach(target => {
            const node = lookup(resolvePath(target, cwd));
            if (!node) return print(`${command}: ${target}: No such file or directory`, 'error');
            if (targets.length > 1 && node.type === 'dir') print(`${target}:`);
            show(target, node);
        });
    }

    function longEntry(name, node, octal = false) {
        const isFile = node.type === 'file';
        const mode = (octal ? (isFile ? '0644 ' : '0755 ') : '') + (isFile ? '.rw-r--r--' : 'drwxr-xr-x');
        const size = (isFile ? fileSize(node) : '-').padStart(5);
        return `<span class="ls-meta">${mode} ${size}<span class="ls-owner"> kevin ${LAST_UPDATED}</span>${octal ? ' --' : ''}</span> ${entryHtml(name, node)}`;
    }

    function printTree(node, indent, depth) {
        const entries = listEntries(node);
        entries.forEach(([name, child], i) => {
            const last = i === entries.length - 1;
            print({ html: `<span class="ls-meta">${indent}${last ? '└──' : '├──'}</span> ${entryHtml(name, child)}` });
            if (child.type === 'dir' && depth > 1) printTree(child, indent + (last ? '    ' : '│   '), depth - 1);
        });
    }

    const appHint = name => `${name} is an application. Run: open ${name}`;

    function run(line) {
        const [name, ...args] = line.replace(/(^|\s)#.*$/, '').trim().split(/\s+/);
        if (!name) return;

        if (Object.hasOwn(commands, name)) return commands[name](args);

        const node = lookup(resolvePath(name, cwd));
        if (name.includes('/')) {
            if (!node) print(`${name}: No such file or directory`, 'error');
            else if (node.type === 'app') print(appHint(baseName(resolvePath(name, cwd))), 'error');
            else print(`${name}: ${node.type === 'dir' ? 'Is a directory' : 'Permission denied'}`, 'error');
        } else if (/^blog(\.app)?$/i.test(name)) {
            print(`${name}: command not found. Did you mean open Blog.app?`, 'error');
        } else {
            print(`${name}: command not found. Type help for a list.`, 'error');
        }
    }

    function complete() {
        const words = $input.value.split(' ');
        const word = words.at(-1);
        const slash = word.lastIndexOf('/') + 1;
        const base = word.slice(0, slash);
        const stem = word.slice(slash);

        let options;
        if (words.length === 1 && !base) {
            options = Object.keys(commands).map(name => name + ' ');
        } else {
            const node = lookup(resolvePath(base || '.', cwd));
            options = node?.type === 'dir'
                ? Object.entries(node.children).map(([name, child]) => name + (child.type === 'dir' ? '/' : ' '))
                : [];
        }
        options = options.filter(option => option.startsWith(stem));
        if (!options.length) return;

        let shared = options[0];
        while (!options.every(option => option.startsWith(shared))) shared = shared.slice(0, -1);
        if (shared === stem && options.length > 1) {
            print({ html: promptHtml() + ' ' + escapeHtml($input.value) });
            print({ html: options.map(option => `<span>${option.trim()}</span>`).join('') }, 'columns');
            $shell.scrollTop = $shell.scrollHeight;
        }
        setInput([...words.slice(0, -1), base + shared].join(' '));
    }

    // ── Input ────────────────────────────────────────

    function setInput(value) {
        $input.value = value;
        $input.setSelectionRange(value.length, value.length);
        syncInput();
    }

    // The input hugs its text so the ghost comment can sit right after it.
    function syncInput() {
        const showGhost = $ghost.textContent && $input.value === 'nvim';
        $ghost.hidden = !showGhost;
        $input.style.width = showGhost ? `${$input.value.length + 1}ch` : '';
    }

    $form.addEventListener('submit', e => {
        e.preventDefault();
        const line = $input.value;
        print({ html: promptHtml() + ' ' + escapeHtml(line) });
        const $command = $output.lastElementChild;
        if (line.trim()) history.push(line);
        historyIndex = history.length;
        $ghost.textContent = '';
        setInput('');
        run(line);
        if (!Nvim.isRunning()) prompt();
        // whoami is taller than most windows, so start it at the top.
        if (line.trim() === 'whoami') $shell.scrollTop += $command.getBoundingClientRect().top - $shell.getBoundingClientRect().top - 14;
    });

    $input.addEventListener('input', syncInput);
    $input.addEventListener('keydown', e => {
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault();
            historyIndex = Math.max(0, Math.min(history.length, historyIndex + (e.key === 'ArrowUp' ? -1 : 1)));
            setInput(history[historyIndex] ?? '');
        } else if (e.key === 'Tab' && !e.shiftKey && $input.value) {
            e.preventDefault();
            complete();
        } else if (e.ctrlKey && e.key === 'l') {
            e.preventDefault();
            commands.clear();
        } else if (e.ctrlKey && e.key === 'c' && $input.selectionStart === $input.selectionEnd) {
            e.preventDefault();
            print({ html: promptHtml() + ' ' + escapeHtml($input.value) + '^C' });
            setInput('');
            prompt();
        }
    });

    $shell.addEventListener('click', e => {
        if (getSelection().isCollapsed && !e.target.closest('a')) $input.focus({ preventScroll: true });
    });

    // Typing anywhere goes to the terminal while it is the active window.
    document.addEventListener('keydown', e => {
        if (Desktop.active() !== 'terminal' || !Desktop.isOpen('terminal')) return;
        if (e.target.closest('input') || e.target.closest('.shortcut, .window-buttons')) return;
        if (Nvim.isRunning()) return Nvim.handleKey(e);
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        if (e.key === 'Enter' && !e.target.closest('a')) {
            e.preventDefault();
            $input.focus({ preventScroll: true });
            $form.requestSubmit();
        } else if (e.key.length === 1) {
            $input.focus({ preventScroll: true });
        }
    });

    // ── Lifecycle ────────────────────────────────────

    function focus() {
        if (Nvim.isRunning()) document.getElementById('terminal').focus({ preventScroll: true });
        else if (!touch.matches) $input.focus({ preventScroll: true });
    }

    function resume() {
        $shell.hidden = false;
        prompt();
        if (fromLink) $shell.scrollTop = scrollBefore;
        focus();
        Router.update();
    }

    function reset() {
        Nvim.kill();
        $shell.hidden = false;
        $output.replaceChildren();
        cwd = previousDir = START_DIR;
        history = [];
        historyIndex = 0;
        $ghost.textContent = touch.matches ? '# tap to begin' : '# press enter to begin';
        setInput('nvim');
        prompt();
        Router.update();
    }

    // Opens a path from a link such as #/projects, at a section if there is one.
    function edit(path, section) {
        if (Nvim.path() !== path) {
            const linked = fromLink || !Nvim.isRunning();
            const scroll = Nvim.isRunning() ? scrollBefore : $shell.scrollTop;
            $ghost.textContent = '';
            setInput('');
            if (Nvim.isRunning()) Nvim.kill();
            commands.nvim([path]);
            fromLink = linked;
            scrollBefore = scroll;
        }
        if (section) Nvim.jumpTo(section);
    }

    // The browser's back button, once there is no file left in the address.
    function back() {
        if (!fromLink) return edit();
        Nvim.kill();
        resume();
    }

    return { focus, reset, edit, back };
})();
