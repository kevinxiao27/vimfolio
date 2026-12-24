This is a draft for checking how a post looks. It only shows up when the blog is started with `open Blog.app --args --drafts`. Everything before the first chapter is listed as Intro.

## Structure

A second-level heading starts a chapter and gets a roman numeral in the sidebar.

### Sections

A third-level heading is a numbered section. The count starts again in each chapter, and sections stay out of the sidebar so it remains short.

### Notes

A note is written the way most Markdown tools write footnotes.[^1] The text of the note can sit anywhere in the file, and numbers follow the order in which notes are first mentioned.[^order]

When two notes are mentioned close together, the second one moves down to make room for the first.

[^1]: Put `[^1]` in the text, then start a line with `[^1]:` followed by the note.
[^order]: This one is named `order` in the file and is shown as 2. Notes can hold *emphasis* and [links](https://www.markdownguide.org/extended-syntax/#footnotes).

## Text

Paragraphs are set at a width meant for long reading. *Emphasis*, **strong text**, `inline code` and [links](https://commonmark.org/help/) work as usual.

> A quotation is set in italics with a thin rule on its left.

- Lists keep the same size as the text around them.
- Images go in the `posts` folder and are linked by file name.

```go
func main() {
	fmt.Println("code blocks scroll sideways when a line is too long")
}
```

## Publishing

Add the Markdown file to `posts`, then add its name, title and date to `posts/index.json`. Leave out `draft` when it is ready for readers.[^3]

[^3]: The files are public either way, so a draft is hidden from the list but not private.
