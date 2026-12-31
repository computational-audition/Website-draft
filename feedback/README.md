# Feedback page

Collaborators look at PsyNet's new website and leave comments on it: <https://computational-audition.github.io/Website-draft/feedback/>

The pages in it are the real ones, before and after the redesign. There is no server. Comments stay in the reviewer's browser until they press "Download feedback" and send you the file.

## Read the feedback

1. Open the page, choose "Open feedback files" at the bottom right and pick all files at once, or drag them onto the page.
2. "All pages" lists every comment. A click on one opens its page at the right place. The names above the list show one person's comments only.
3. Reply if you like. "Download feedback" then saves everything, with your replies, in one file. You can hand that file, or the original ones, to a coding agent.

Opening a file twice doesn't double its comments.

A link can open a certain page: `feedback/#demos/index.html`, or `feedback/#before/demos/index.html` for the version before.

## Update the pages

```bash
python feedback/update.py ~/Projects/psynet-gh
```

This builds the branch that is checked out there and puts it under "After". Run it in the Python environment that you develop PsyNet in. `--old master` renews "Before", `--pictures` retakes the pictures of the pages that participants see, and `--help` explains the rest. It prints the commands that publish the result.

Comments survive an update: each one looks for its element or its text again, and says so if that is gone.

## Files

- `index.html`, `feedback.css`, `feedback.js`: the page and everything it does
- `places.js`: the pages under "Start here", with a sentence on what to look at. Edit it to ask for something else
- `pages.js`: all pages with new text or pictures. `update.py` finds them by comparing "Before" and "After", and leaves out the pages that only have the new look
- `new/`, `old/`: the two versions of the site, written by `update.py`. Don't edit them
- `participants/`: pictures of demos before and after, and the script that takes them
- `version.json`: the commits that the two versions come from

## What is in a feedback file

`reviewing` has the PsyNet commit that the comments are about. Each of the `comments` has:

- `author`, `text`, `created` and `replies`
- `page` (the path of the page), `file` (its source in the PsyNet repository, if it has one), `view` (`new` or `old`) and `device`
- `target`, what the comment points at: `kind` and `text` in words, `quote` for selected text, the `section` that it is in, a CSS `selector`, and `at`, the place inside the element as shares of its width and height. `type` is `page` for a comment on the whole page

The homepage has no `file`. Its source is `docs/_templates/home.html`.
