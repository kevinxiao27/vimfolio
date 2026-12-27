## VIM-FOLIO
A portfolio that looks like a small desktop, built with plain HTML, CSS and JavaScript. There is no build step, and GitHub Pages serves the files as they are.

The terminal starts in `~/portfolio` with `nvim` typed in. It has `ls` (plus `ll` and `lt`), `cd`, `cat` and a read-only nvim with oil style file navigation (`-`, `j`/`k`, `<enter>`). `open Blog.app` opens the blog, and so does its desktop shortcut.

### Run it locally
```
python3 -m http.server
```

### Add a post
1. Write `posts/my-post.md`. `##` starts a chapter, `###` a numbered section, and `[^1]` a note in the margin.
2. Add `{ "slug": "my-post", "title": "My post", "date": "2027-01-31" }` to `posts/index.json`. Add `"draft": true` to keep it off the list; `open Blog.app --args --drafts` shows drafts. Add `"series": "My series, part 1"` to show that line by the date, and `"header": { "src", "alt", "credit", "source" }` for an image above the title.

Everything else on the site is in `content.js`.

The file icons are three glyphs from [Nerd Fonts](https://github.com/ryanoasis/nerd-fonts), in `fonts/icons.woff2`. The terminal icon is the [kitty](https://github.com/kovidgoyal/kitty) logo, unmodified (logo by Václav Vančura, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); kitty is GPL-3.0).
