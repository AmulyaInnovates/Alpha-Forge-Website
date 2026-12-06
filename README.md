<div align="center">

<img src="docs/banner.png" alt="Alpha Forge" width="100%">

<br>

[![Live site](https://img.shields.io/badge/live-alpha--forge.dev-3b8de0?style=for-the-badge)](https://alpha-forge.dev)
[![Free course](https://img.shields.io/badge/Zero%20to%20ALPHA-30%20free%20lessons-ff7a9a?style=for-the-badge)](https://alpha-forge.dev/zero-to-alpha.html)
[![Join the community](https://img.shields.io/badge/WhatsApp-join%20the%20group-25D366?style=for-the-badge&logo=whatsapp&logoColor=white)](https://chat.whatsapp.com/FHyFXh0AJqaDEqmsNK2axZ)

![HTML](https://img.shields.io/badge/stack-HTML%20%2B%20CSS%20%2B%20JS-e0b070?style=flat-square)
![No build step](https://img.shields.io/badge/build%20step-none-black?style=flat-square)
![Dependencies](https://img.shields.io/badge/dependencies-0-black?style=flat-square)
![License](https://img.shields.io/badge/license-Apache--2.0-black?style=flat-square)

**[Visit the site](https://alpha-forge.dev)** &nbsp;·&nbsp; **[Start the course](https://alpha-forge.dev/zero-to-alpha.html)** &nbsp;·&nbsp; **[See events](https://alpha-forge.dev/events.html)**

</div>

---

## About

Alpha Forge is a student-led tech community from India, founded by Amulya Gupta. On the site it describes itself as a community of 1000+ builders. This repo is the source of [alpha-forge.dev](https://alpha-forge.dev): plain HTML, CSS and JavaScript with no build step and no dependencies.

Alpha Forge is a community, not a registered company.

<div align="center">
<img src="docs/home-dark.png" alt="Alpha Forge home page, dark theme" width="49%">
<img src="docs/home-light.png" alt="Alpha Forge home page, light theme" width="49%">
</div>

## Features

| | |
|---|---|
| **Zero to ALPHA** | A free 30-lesson AI course. Every lesson has a video and PDF notes. 16 of the 30 lessons also have a practice file. |
| **Events page** | What is coming up and what the community has already done. |
| **Loader** | A playful loading screen before the site shows up. |
| **Light and dark** | Follows the system setting. Toggle it from the nav. |
| **Mobile first** | Designed on a phone first, then scaled up. Nothing blocks scrolling. |
| **Open to all** | Joining the WhatsApp group is never required to use any page. |

## Screenshots

<div align="center">
<img src="docs/zero-to-alpha.png" alt="Zero to ALPHA course page" width="49%">
<img src="docs/events.png" alt="Events page" width="49%">
<br><br>
<img src="docs/mobile-home.png" alt="Home on mobile, dark" width="24%">
<img src="docs/mobile-zta.png" alt="Zero to ALPHA on mobile, light" width="24%">
</div>

## Real vs demo

| Real | Demo only |
|---|---|
| The 30 lesson videos and PDFs | XP, levels and badges |
| Practice files in `lessons/labs` | The boss quizzes |
| Session screenshots in `stills` (attendee names blurred) | The in-browser coding challenges |
| Event dates and the group link | |

Progress is saved in the visitor's browser (`localStorage`) only. There is no backend and there are no accounts.

## Project structure

```
.
├── index.html            Home
├── events.html           Upcoming and past events
├── zero-to-alpha.html    The 30-lesson course
├── style.css, af.css,    Styles (theme, buttons, course)
│   buttons.css, taste.css, zta.css
├── af.js, app.js,        Behaviour (loader, theme toggle, course logic)
│   fx.js, fx3d.js, zta.js
├── data.js, game.js      Lesson and event data, demo XP and quizzes
├── lessons/              Lesson videos (mp4), notes (pdf)
│   └── labs/             Practice files
├── stills/               Session screenshots, names blurred
├── docs/                 README images
└── logo.jpeg
```

## Run locally

```bash
git clone https://github.com/AmulyaInnovates/Alpha-Forge-Website.git
cd Alpha-Forge-Website
python3 -m http.server 8000
```

Open http://localhost:8000. Opening `index.html` directly also works for most pages, but a local server is better for the videos.

The repo is about 180 MB because the lesson videos are included.

## Community

Come build with us: [join the WhatsApp group](https://chat.whatsapp.com/FHyFXh0AJqaDEqmsNK2axZ).

## Previous version

The earlier Vite and TypeScript site is kept on the [`old-vite-site`](https://github.com/AmulyaInnovates/Alpha-Forge-Website/tree/old-vite-site) branch.

## License

[Apache License 2.0](LICENSE).

<div align="center"><sub>Made by students, for students.</sub></div>
