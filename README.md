# Engineering portfolio

A static website: plain HTML, CSS and a little JavaScript. No build step, nothing to install.

## Files

    index.html       About, Projects, Experience, Education, Skills
    contact.html     Email form and other contact links
    css/style.css    All styling (colors are at the top)
    js/contact.js    Sends the contact form
    images/          Project pictures

## Before you publish

1. **Fill in the placeholders.** Open each page and replace everything highlighted
   in yellow. In the code, search for `todo`, then delete the surrounding
   `<span class="todo">` and `</span>`.
2. **Email and LinkedIn.** In `contact.html`, replace `YOUR_EMAIL` and
   `YOUR_LINKEDIN`. Each appears in the link and in the visible text.
3. **Turn on the contact form.** Go to https://web3forms.com, enter the address
   that should receive messages, and copy the access key they email you into
   `contact.html` in place of `YOUR_ACCESS_KEY_HERE`. The key is meant to be
   public. The free plan covered 250 messages a month as of December 2026.
4. **Check the draft text.** The About paragraph and project descriptions were
   drafted from your code. Make sure they sound like you.

## Preview on your computer

    python -m http.server

Run that in this folder, then open http://localhost:8000.

## Publish with GitHub Pages

1. On GitHub, create a **public** repository named `sawyerrooney.github.io`.
2. Choose "uploading an existing file" (or Add file > Upload files) and drag in
   everything **inside** this folder, so `index.html` is at the top level.
3. Go to Settings > Pages. Under "Build and deployment", choose
   **Deploy from a branch**, then `main` and `/ (root)`, and Save.
4. Visit https://sawyerrooney.github.io. It can take up to 10 minutes.

## Common changes

- **Add a project:** copy one `<article class="card">...</article>` block in
  `index.html`. Put its picture in `images/` (1200 x 600 works best).
- **Add a job or school:** copy one `<div class="entry">...</div>` block.
- **Change the accent color:** edit `--accent` and `--accent-dark` in `css/style.css`.
- **Change the navigation:** edit it in both `index.html` and `contact.html`.
- **Add a resume:** save it as `resume.pdf` next to `index.html`, then add this
  beside the other buttons:
  `<a class="button button-outline" href="resume.pdf">Resume</a>`
