# The Daily Relay

Make a newspaper in your browser. Pick a name, choose the sections, and put your own story above the fold. The finished edition is one HTML file you can send to a friend.

**[Try the editor in your browser](https://sambohannon.github.io/daily-relay/)** · [Download a copy](https://github.com/sambohannon/daily-relay/raw/refs/heads/main/index.html)

No account, installation, or API key required.

![The illustrated front page, with a lead story and four shorter briefs](preview.png)

## Make it yours

1. Click **Customize** in the top right. Change the name, tagline, typeface, and accent. Uncheck any sections you want to hide.
2. Choose **Remove sample stories** to start with a blank paper. The original articles are fictional.
3. Open **Add your own story**. Paste a public link, write a headline and summary, pick a section, then click **Add to front page**. The newest addition leads.
4. **Apply changes** saves this edition in your browser. **Download HTML** exports the current design and visible stories. You can download directly from the editor.

Search, filter by publication, bookmark a piece, or switch to night mode. Click a headline to read its summary and follow the original link.

### Privacy and sharing

The editor runs locally. It does not fetch articles, upload changes, or sync between devices. Links open external sites when clicked. Anyone who receives an export can read its included links and text. Use public URLs and check your copy before sharing. Bookmarks and reading history stay in browser storage. Storage for files opened from disk varies by browser, so download a copy to keep your work.

## Build from your own data (optional)

Copy `sample.json` to `my-paper.json`. Replace the fictional entries with your articles, remove the `sample` flag, and set the edition date. Run with Python 3.9+:

```sh
python3 press.py my-paper.json
```

Open `newspaper.html`. The first entry is the lead. Available section IDs: `news`, `linux`, `ai`, `hardware`, `out`, `coming`, `tools`, `security`, `music`, `fun`, `dev`.

To change the app itself, edit `paper.html`, `editor.js`, or `engraving.js` and run `python3 press.py` to regenerate the public `index.html`. Keep private content out of `sample.json` and `index.html` — both are tracked.

## Roadmap

- Import RSS and Atom feeds.
- Reorder sections and pin a lead story.
- Add print layouts and a choice of front-page illustrations.
