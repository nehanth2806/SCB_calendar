# Calendar

A lightweight calendar web app built with plain HTML, CSS and JavaScript. No build step, no dependencies.

## Features

- Month view with previous / next / today navigation
- Click a day to see, add and delete events
- Optional time for each event
- Events saved in your browser (`localStorage`)
- Responsive layout with automatic dark mode

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Deploy with GitHub Pages

1. Push this project to a GitHub repository.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
4. Your calendar will be live at `https://<your-username>.github.io/<repo-name>/`.

## Project structure

```
index.html   page markup
style.css    styles and theming
script.js    calendar logic and event storage
```

## License

MIT
