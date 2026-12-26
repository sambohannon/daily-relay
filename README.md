# The Daily Relay

Make a newspaper in your browser. Pick a name, choose the sections, and put your own story above the fold. The finished edition is one HTML file you can send to a friend.

**[Try the editor in your browser](https://sambohannon.github.io/daily-relay/)** · [Download a copy](https://github.com/sambohannon/daily-relay/raw/refs/heads/main/index.html)

No account, installation, or API key required.

![The illustrated front page, with a lead story and four shorter briefs](preview.png)

## Make it yours

1. Click **Customize** in the top right. Change the name, tagline, typeface, and accent. Under **Sections**, add your own, rename them inline, reorder with the arrows, or uncheck a section to hide it.
2. Choose **Remove sample stories** to start with a blank paper. The original articles are fictional.
3. Open **Sources** to add a public RSS or Atom feed, or **Add your own story** to write a headline and summary for a link.
4. **Apply changes** saves this edition in your browser. **Download HTML** exports the current design and visible stories. You can download directly from the editor.

Click **Switch to real news** and choose **Replace samples with news from all five starter feeds**, then **Apply changes**. Click a headline to read the text supplied by the publisher. Some feeds only supply excerpts. **Read original** opens the publisher’s site, including any sign-in or subscription requirements.

For an edition saved before the article reader was added, choose **Sources → Refresh all feeds → Apply changes**. For a file import, reimport the file. Article text is cached locally in IndexedDB. Shared HTML copies include previews and original links only.

### Sources

Choose a starter feed or paste a public HTTPS feed URL. Pick a section, click **Add feed**, then **Apply changes**. The feed brings in its first 15 linked stories at most. Use a source's dropdown to move its stories to a different section. **Refresh** replaces that source's stories, keeping the previous selection on failure. **Remove** drops the source and its stories from the draft.

Some publishers block cross-origin browser requests. Save their feed as XML and use **Import a feed file instead** for a one-time snapshot. The size limit is 4 MB. No proxy or background refresh is used.

### Privacy and sharing

The editor contacts feed publishers when you add or refresh a URL. Use public feeds only. Subscription addresses stay in browser storage; exported editions contain visible story links and text, so review them before sharing. Bookmarks and reading history stay in browser storage. Storage for files opened from disk varies by browser, so download a copy to keep your work.

## Build from your own data (optional)

Copy `sample.json` to `my-paper.json`. Replace the fictional entries with your articles, remove the `sample` flag, and set the edition date. Run with Python 3.9+:

```sh
python3 press.py my-paper.json
```

Open `newspaper.html`. The first entry is the lead. Available section IDs: `news`, `linux`, `ai`, `hardware`, `out`, `coming`, `tools`, `security`, `music`, `fun`, `dev`.

To change the app itself, edit `paper.html`, `editor.js`, `sources.js`, or `engraving.js` and run `python3 press.py` to regenerate the public `index.html`. Keep private content out of `sample.json` and `index.html` — both are tracked.

## Roadmap

- Pin a lead story.
- Add print layouts and a choice of front-page illustrations.
