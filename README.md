# conner-marketing

Source for https://connermarketing.com/, a static site served by GitHub Pages from the repo root.

## Editing

- CSS and JavaScript: edit the readable files in `src/` (`style.css`, `nav.js`, `forms.js`, `audit.js`). The files of the same name in the repo root are minified build output. Do not edit them by hand.
- Business details used in structured data (name, address, phone, email): `src/business.json`.
- Nav and footer: `src/partials/nav.html` and `src/partials/footer.html`. The build writes them into every page between the `build:nav` and `build:footer` comments.
- Page content: edit the `index.html` files directly, outside those comments.

After any change in `src/`:

```bash
npm install
```

```bash
npm run build
```

Commit the regenerated files along with your change. `npm run check` exits with an error if the committed output is out of date.
