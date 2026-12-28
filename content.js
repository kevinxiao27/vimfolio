const EDUCATION = [
    {
        school: 'University of British Columbia',
        degree: 'Bachelors in Computer Science and Business, B.Comm',
        date: 'Expected May 2028',
        location: 'Vancouver, BC',
        gpa: '4.33',
        awards: [
            "Stuart Clark Gilmour Memorial Scholarship in Commerce ('26)",
            "Trek Excellence Scholarship ('24, '25, '26)",
            "Dean's List ('24, '25, '26)",
            "Sauder School of Business Scholarship ('25)",
            "CUS Junior Award ('25)",
            "John Young Memorial Prize in Economics ('24)",
        ],
        // Newest first.
        coursework: [
            { course: 'CPSC 448 – Directed Studies in Computer Science', grade: '98%', term: '2026W' },
            { course: 'CPSC 416 – Introduction to Software Engineering', grade: '94%', term: '2026W' },
            { course: 'CPSC 310 – Introduction to Software Engineering', grade: '96%', term: '2026W' },
            { course: 'CPSC 320 – Intermediate Algorithm Design and Analysis', grade: '96%', term: '2025W' },
            { course: 'CPSC 317 – Introduction to Computer Networking', grade: '100%', term: '2025W' },
            { course: 'CPSC 313 – Computer Hardware and Operating Systems', grade: '98%', term: '2025W' },
            { course: 'CPSC 304 – Introduction to Relational Databases', grade: '97%', term: '2025S' },
            { course: 'CPSC 213 – Introduction to Computer Systems', grade: '91%', term: '2024W' },
            { course: 'CPSC 221 – Basic Algorithms and Data Structures', grade: '94%', term: '2024S' },
            { course: 'CPSC 210 – Software Construction', grade: '99%', term: '2023W' },
            { course: 'CPSC 121 – Models of Computation', grade: '98%', term: '2023W' },
            { course: 'CPSC 110 – Computation, Programs, and Programming', grade: '99%', term: '2023W' },
        ],
    },
];

const EXPERIENCE = [
    {
        role: 'Incoming Engineering Intern',
        org: 'Perplexity',
        link: 'https://www.perplexity.ai/',
        date: 'Summer 2027',
        desc: [],
    },
    {
        role: 'Research Intern',
        org: 'Systopia Lab',
        link: 'https://systopia.cs.ubc.ca/',
        date: 'Sep 2026 – Present · Hybrid',
        desc: [
            'Extending Bubbles, a systematic concurrency-testing framework for Go distributed systems, to control and replay goroutine schedules and inter-node RPC delivery.',
            'Evaluating Bubbles against real-world Go systems to measure concurrency bug discovery, deterministic reproduction, integration friction, schedule-search effectiveness, and runtime overhead.',
        ],
    },
    {
        role: 'Software Engineering Intern',
        org: 'Tesla – FleetNet',
        link: 'https://www.tesla.com/',
        date: 'May 2026 – Aug 2026 · Palo Alto, CA',
        desc: [
            'Recovered $30K/month in Robotaxi revenue by eliminating a distributed billing race, deriving final payment details instead of relying on trip data produced by competing writers.',
            'Engineered production-faithful testing for 1B+ in-car assistant interactions by streaming Opus-in-Ogg over QUIC and encapsulating multi-turn vehicle/tool state machines to exercise production server paths.',
            'Designed an idempotent FSD trial-notification pipeline for 1.5M+ European vehicles, using an in-memory cache and telemetry snapshot backfills to reconcile missed eligibility transitions and support global rollout.',
            'Expanded WebRTC dashcam streaming to new fleet types and scaled TURN/ICE infrastructure to support 10,000+ concurrent sessions and 10+ TB/day of real-time video traffic.',
        ],
    },
    {
        role: 'Software Engineering Intern',
        org: 'DataVisor',
        link: 'https://www.datavisor.com/',
        date: 'Jan 2025 – Apr 2025 · Mountain View, CA',
        desc: [
            'Built a MySQL-backed coordination layer using serializable transactions to apply logical ClickHouse configuration changes exactly once across A/B clusters, ensuring consistent cross-region rollouts.',
            'Secured dashboard embedding for 5+ enterprise clients (1M+ users) by engineering a server-side JWT authentication system with Metabase and ZooKeeper integration.',
        ],
    },
];

const LEADERSHIP = [
    {
        role: 'Teaching Assistant – Computer Hardware and Operating Systems (CPSC 313)',
        org: 'University of British Columbia',
        link: 'https://www.ubc.ca/',
        date: 'Sep 2026 · Vancouver, BC',
        desc: [
            'Taught 300+ students computer systems and operating systems concepts through labs and office hours, covering pipelining, caches, threads, and processes.',
        ],
    },
    {
        role: 'Lead Software Engineer',
        org: 'UBC BizTech',
        link: 'https://www.ubcbiztech.com/',
        date: 'May 2025 – Apr 2026 · Vancouver, BC',
        desc: [
            'Enabled 10k+ networking interactions via custom NFC hardware integration, contributing to Club of the Year and Conference of the Year awards and driving a 30% YoY increase in attendee retention.',
            'Led and mentored 10 engineers in delivering full-stack projects, conducting code reviews and guiding technical design, development, and deployment.',
        ],
        more: {
            title: 'Development Team End of Year Recap, 2024–2025',
            link: 'https://ubcbiztech.medium.com/development-team-end-of-year-recap-ubc-biztech-2024-2025-61778666510a',
        },
    },
    {
        role: 'Teaching Assistant – Object-Oriented Programming (CPSC 210)',
        org: 'University of British Columbia',
        link: 'https://www.cs.ubc.ca/course-section/cpsc-210-101-2023w',
        date: 'Sep 2024 – Dec 2024 · Vancouver, BC',
        desc: [
            'Facilitated learning for 500+ students in Object-Oriented Design and Java; conducted code reviews and labs to reinforce abstraction, polymorphism, and design patterns.',
        ],
    },
];

// Newest first. The position becomes the number in the file name.
const PROJECTS = [
    {
        name: 'PSync – Decentralized File Synchronization System',
        date: 'Dec 2025',
        desc: [
            'Developed P2P file sync daemon in Go with WebRTC and vector clock-based gossip protocol, achieving ≤ 50ms sync and 40x faster performance than cloud-based alternatives with zero server-side storage.',
            'Implemented SHA-256 Merkle tree reconciliation in Go for efficient comparison and deterministic conflict resolution, enabling efficient sync across 10K+ files with causal consistency guarantees.',
        ],
        link: 'https://github.com/kevinxiao27/psync',
    },
    {
        name: 'Nerve – Real-Time Emergency Dispatch Dashboard',
        date: 'Mar 2025',
        desc: [
            'Placed 2nd, winning $2000 prize out of 60+ teams, including the CDL & Venture Founder prize.',
            'Built a React dashboard for emergency responders with live video streaming and TensorFlow sentiment analysis.',
        ],
        link: 'https://devpost.com/software/nerve-1vlr0m',
    },
];

function escapeHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function extractDomain(url) {
    const { hostname, pathname } = new URL(url);
    return hostname + pathname.replace(/\/$/, '');
}

function appendDescriptionLines(lines, descriptions) {
    descriptions.forEach(description => {
        lines.push({ html: `<span class="prompt">▸</span> ${escapeHtml(description)}`, hang: true });
    });
}

// ── Content Lines ────────────────────────────────────

function buildExperienceLines() {
    const lines = [];
    EXPERIENCE.forEach((exp, i) => {
        if (i > 0) {
            lines.push({ html: '' });
            lines.push({ html: '<span class="divider-line">────────────────────────────────────────</span>' });
            lines.push({ html: '' });
        }
        lines.push({ html: `<span class="heading">${escapeHtml(exp.role)}</span>` });
        lines.push({ html: `<span class="subheading"><a class="link" href="${exp.link}" target="_blank" rel="noopener">${escapeHtml(exp.org)}</a>${exp.date ? ` · ${escapeHtml(exp.date)}` : ''}</span>` });
        if (exp.desc.length > 0) {
            lines.push({ html: '' });
            appendDescriptionLines(lines, exp.desc);
        }
    });
    return lines;
}

function buildLeadershipLines() {
    const lines = [];
    LEADERSHIP.forEach((entry, i) => {
        if (i > 0) {
            lines.push({ html: '' });
            lines.push({ html: '<span class="divider-line">────────────────────────────────────────</span>' });
            lines.push({ html: '' });
        }
        lines.push({ html: `<span class="heading">${escapeHtml(entry.role)}</span>` });
        lines.push({ html: `<span class="subheading"><a class="link" href="${entry.link}" target="_blank" rel="noopener">${escapeHtml(entry.org)}</a> · ${escapeHtml(entry.date)}</span>` });
        lines.push({ html: '' });
        appendDescriptionLines(lines, entry.desc);
        if (entry.more) {
            lines.push({ html: '' });
            lines.push({ html: `<span class="prompt">&gt;</span> <a class="link" href="${entry.more.link}" target="_blank" rel="noopener">${escapeHtml(entry.more.title)}</a>`, hang: true });
        }
    });
    return lines;
}

function buildEducationLines() {
    const lines = [];
    EDUCATION.forEach((edu, i) => {
        if (i > 0) {
            lines.push({ html: '' });
            lines.push({ html: '<span class="divider-line">────────────────────────────────────────</span>' });
            lines.push({ html: '' });
        }
        lines.push({ html: `<span class="heading">${escapeHtml(edu.degree)}</span>` });
        lines.push({ html: `<span class="subheading">${escapeHtml(edu.school)} · ${escapeHtml(edu.date)}</span>` });
        lines.push({ html: `<span class="subheading">${escapeHtml(edu.location)} · GPA: ${escapeHtml(edu.gpa)}</span>` });
        lines.push({ html: '' });
        lines.push({ html: '<span class="prompt">Awards and Scholarships:</span>' });
        edu.awards.forEach(award => {
            lines.push({ html: `<span class="prompt">-</span> ${escapeHtml(award)}` });
        });
        lines.push({ html: '' });
        lines.push({ html: '<span class="prompt">Relevant Coursework</span>' });
        edu.coursework.forEach(({ course, grade, term }) => {
            lines.push({ html: `<span class="prompt">▸</span> ${escapeHtml(course)} (${grade}) <span class="subheading">· ${term}</span>`, hang: true });
        });
    });
    return lines;
}

function buildProjectLines(proj) {
    const lines = [
        { html: `<span class="heading">${escapeHtml(proj.name)}</span>` },
        { html: `<span class="subheading">${escapeHtml(proj.date)}</span>` },
        { html: '' },
    ];
    appendDescriptionLines(lines, proj.desc);
    lines.push({ html: '' });
    [proj.link, proj.prod].filter(Boolean).forEach(link => {
        lines.push({ html: `<span class="prompt">&gt;</span> <a class="link" href="${link}" target="_blank" rel="noopener">${extractDomain(link)}</a>` });
    });
    return lines;
}

function buildLinkLines() {
    return [
        { html: '<span class="prompt">&gt;</span> <a class="link" href="https://github.com/kevinxiao27" target="_blank" rel="noopener">github.com/kevinxiao27</a>' },
        { html: '<span class="prompt">&gt;</span> <a class="link" href="https://www.linkedin.com/in/kevxiao/" target="_blank" rel="noopener">linkedin.com/in/kevxiao</a>' },
        { html: '<span class="prompt">&gt;</span> <a class="link" href="mailto:kevin.xiao27@gmail.com">kevin.xiao27@gmail.com</a>' },
        { html: '' },
        { html: 'Favicon and crow icon by <a class="link" href="https://kezrijadi.dev/" target="_blank" rel="noopener">Kezia Rijadi</a>' },
    ];
}

// What whoami prints.
const PORTRAIT = `

                                       @@@@@@
                                      @@@@@@@@%%@@@@@@@@@
                                  @@@@@@@@@@@@@@@@@@@@@@@@@%
                            @@@@@%@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
                          @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
                         @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@%@@@@@@@@
                        @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@%@@@@@@@@
                       @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
                       @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
                      @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
                    @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
                   @@@@@@@@@@@@@@@@@@@@@@@@@@%%%@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
                  @@@@@@@@@@@@@%%%%%@@@@%@@@@###@@@%##@@@@@@@@@%%@@@@@#%@@@@@@@@@
                  @@@@@@@@@@@@@@%#*%@%%%%@@@@%#*@@%#*+#*%@@@@@@%+#@@@@@@@@@@@@@@
                 @@@%@@@@@@@@@@@@@@@@@%%#%%#*####%%#-#%**@@@@@%+=.*@@@%@@@@@@@@@@
                 @@@@%@@@@@@@@@@@@@@@@@%@%@@@@@%@@@%#@@%*%@@@@*.+--+*###@@@@@@@@@
                 @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@*=*@@@%%%=*%::..::.-**@@@@@@@@
                   @@@@@@@@@@@@@%%%@@@@@@@@@%@@@%*@-#@@@@@%:.+%=-...-...-*@@@@@@@
                   @@@@%%@@@@@@@%%#@@%@@%%%%@@@%==#@@@@@@*...#--..::-.....+#@@@@
                   @@@@%%@@@@@@@@@%@@@@@@@%%@@@#==-:-###:...=+-:...........+#@@
                   @@@@@@@@@@@@@@@@@@@@@@@@@@@@--:.:=--...:+*-..............+@@
                   @@@@@@@%+=+%@@@@@@@@%@%@@@@*.........-===.:----:::.......+@
                    @@@@@:....:.=#@@@@@%%@%%%@...........:=++*%@@@@@@#+....#@@
                    @@@@:......=+.-=@@@@@@%*#=.......:::::=---::.:-+*+-..=+=#
                    @@@@............:*@@@@@*%=.......:---::-=++****+-....@@@
                    @@@@........*=....:%@@@#%:.......::..::..--:=*#:.....-:*
                     @@@*.......-=::...:%@%%*::..:::::........-=++-.........*
                     @@@@-.......:-+....=%%#-..:::-::.........:--:..........:
                     @@@@@........=#....:=#*:..:-:::............:-:..........=
                      @@@@@:.......%-...:-=#-..:-:::.............::..........:
                      @@@@@@*............:-+:..:--...............--=-:.......=
                      @@@@@@@@=...........:::..:=-..............=---.........#
       @@@@@@         #@@@@@@@@@#-.......:::-..:-:.............=:..=+===+:..+
       @@@%%%%%%%%@@@@@%@@@@@@@@@@@##%*-:-::-..::.............+=.....::.-%*
       @@%%######*#@@@@%%@@@@@%-:..::++=--::.:::::..........:*=..........+
       @@%%#******+#@@#=+%@@@@%=-::::-++==:....-::..........-+:..:=====:-%
       @@###***+++++%@#=-=#@@@#----::-+**=-....::::.........-+:=..:.:.-:+
      @%%##***++++++@@%*===*#%+----:.-+*#*=-....:::.:.........=+.......+
  @@@@%####*++++=++#@%%*+++***=----:..-*##*+=:..::-:............=+**=+*@
@@@@%%%####***+++++%######***##-:::....:*%#**+-:::::..............:---=@
@@%%%%#**********+++++**%@@#**#%*.......:+###*+=-::::.................=
@%####*******#***++++===+*%@#*##%%=.......-==+*#*+=---................-
%%###*****++**#*******+==+*%@***#%%%+......:---=****+=:...............:
%##**+**++*****#*******++++*@%***#%%%#.......:::-==+**+-::-...........-
%##*++*#*+++*********+++++++%@#***#%%%%=......:::::--+**+==+=:.......:*
###**++*##*++******+++++++++*%#*****#%%%%*:....:::::---====+*#=.....:+
#******+**********+++*+++++++****+++*%##@@@%#......::--::::-+@@@@@*
****++**++*+++***+=+*#%##*+=+++#**++*%##%%%@%............*@@@@@@%%% @@%@@@@@@@@@
***+===++++====+*#*%@%**##%*++++#*++*%#####%%+..........%@@@%%##%%%%#%%%#%@%@%@@@@
###****+==++++++++#@*+**%#=*%*+=+##++#%***#%%#.........%@@@#######*#######%%%%%%@@@
%%%%%%%#*+==+++***%@####@%**++**++#%+#****###%#*-.......@@%#******#***#*#@%###%@@@@
%##**##%#*====+*##*+++++*#%*++=+*++*@#+***####%%%%%#+=..=@##******++++*%@####
#*+++*##%#*===++++**++=+++*%%++==++*%*++****#####%%%###=.%##****++++*#@####%
###***###%%*===+++++**++++++%%*+==+#**********########%#=*%*+***++*%@#**##%
####****###%#+==++++++****+++#@%*=+*+**************####%#*@@#**++#@%**#*#%
###****####%%#*==++++++***++++*%@#*+******************#%%*%%#**+#@#*##*%%
#*********###%#+=++++*+++***++++%@%*********++**++****###:%%#***@%****#%
***********##%#*==++++**+++***++#@**********+++++****#%%=.:@##*#@##**#`.slice(1);

function buildWhoamiLines() {
    return [
        { html: `Hey there, my name is Kevin, and I'm a student at the <a class="link" href="#/education.md">University of British Columbia</a>. Most of my experience is in <a class="link" href="#/blog/an-introduction-to-distributed-systems">Distributed Systems</a>: I previously worked at <a class="link" href="#/experience.md:Tesla">Tesla</a> on network and platform infrastructure for robotaxi/fleet management, and now do research in <a class="link" href="#/experience.md:Systopia">UBC's Systopia lab</a>. I've had experience in leadership and strongly believe in education, having served as <a class="link" href="#/leadership.md:BizTech">UBC BizTech's development lead</a> and a <a class="link" href="#/leadership.md:CPSC%20313">teaching assistant</a> for two undergraduate computer science courses.` },
        { html: '' },
        { html: `Right now I'm self-learning machine learning, selected topics in computer architecture, and even more papers in distributed systems. If you would like to chat, message me on <a class="link" href="https://www.linkedin.com/in/kevxiao/" target="_blank" rel="noopener">LinkedIn</a>.` },
        { html: '' },
        { html: `<div class="ascii-art" role="img" aria-label="Portrait of Kevin smiling, in a winter jacket">${PORTRAIT}</div>` },
    ];
}

// ── File System ──────────────────────────────────────

const LAST_UPDATED = ' 6 Dec  2026';

const HOME = '/home/kevin';
const START_DIR = HOME + '/portfolio';

const dir = children => ({ type: 'dir', children });
const file = lines => ({ type: 'file', lines });

const ROOT = dir({
    home: dir({
        kevin: dir({
            portfolio: dir({
                'education.md': file(buildEducationLines),
                'experience.md': file(buildExperienceLines),
                'leadership.md': file(buildLeadershipLines),
                projects: dir(Object.fromEntries(PROJECTS.map((proj, i) => [
                    `${i}-${proj.name.split(' ')[0].toLowerCase()}.md`,
                    file(() => buildProjectLines(proj)),
                ]))),
                'links.md': file(buildLinkLines),
                'Blog.app': { type: 'app', open: args => Blog.launch(args) },
            }),
        }),
    }),
});

function resolvePath(path, cwd) {
    const full = path === '~' || path.startsWith('~/') ? HOME + path.slice(1)
        : path.startsWith('/') ? path
        : cwd + '/' + path;
    const parts = [];
    full.split('/').forEach(part => {
        if (part === '..') parts.pop();
        else if (part && part !== '.') parts.push(part);
    });
    return '/' + parts.join('/');
}

function lookup(path) {
    return path.split('/').filter(Boolean).reduce(
        (node, name) => (node?.type === 'dir' && Object.hasOwn(node.children, name) ? node.children[name] : undefined),
        ROOT,
    );
}

// Directories first, then by file type, then by name.
function listEntries(node) {
    const rank = ([name, child]) => (child.type === 'dir' ? '' : name.slice(name.lastIndexOf('.')));
    return Object.entries(node.children).sort((a, b) =>
        rank(a).localeCompare(rank(b)) || a[0].localeCompare(b[0]));
}

// Nerd Font icons, the ones eza uses.
const ICONS = { dir: '\ue5ff', file: '\uf48a', app: '\uf179' };

function entryHtml(name, node) {
    return `<span class="entry entry-${node.type}"><span class="icon" aria-hidden="true">${ICONS[node.type]}</span>${escapeHtml(name)}</span>`;
}

function tildePath(path) {
    return path === HOME || path.startsWith(HOME + '/') ? '~' + path.slice(HOME.length) : path;
}

const parentPath = path => resolvePath('..', path);
const baseName = path => path.slice(path.lastIndexOf('/') + 1);

function fileSize(node) {
    const size = node.lines().reduce((n, line) => n + line.html.replace(/<[^>]+>/g, '').length + 1, 0);
    return size < 1000 ? String(size) : `${(size / 1000).toFixed(1)}k`;
}
