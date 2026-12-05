# Alpha Forge

Website for Alpha Forge, a student-led tech community from India, founded by Amulya Gupta.

Plain HTML, CSS and JavaScript. No build step and no dependencies.

## Pages
- `index.html`: home, events recap, how the community works
- `events.html`: upcoming and past events
- `zero-to-alpha.html`: Zero to ALPHA, a free 30-lesson AI course with a video, PDF notes and practice file for each lesson

## What is real and what is a demo
Real: the 30 lesson videos and PDFs, the practice files in `lessons/labs`, the session screenshots in `stills` (attendee names blurred), event dates and the group link.

Demo only: XP, levels, badges, the boss quizzes and the in-browser coding challenges. Progress is stored in the visitor's browser (localStorage) only. There is no backend and no accounts.

## Run locally
Open `index.html`, or serve the folder:

    python3 -m http.server 8000

## Notes
- Alpha Forge is a community, not a registered company.
- Joining the WhatsApp group is never required to use any page.
- Light and dark themes follow the system setting and can be toggled in the nav.
