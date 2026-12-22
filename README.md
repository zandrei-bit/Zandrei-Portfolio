# Zandrei Dunque — Portfolio

**Live site: https://zandrei-bit.github.io/Zandrei-Portfolio/**

Personal portfolio of **Zandrei Carl M. Dunque**, a 4th-year Computer Engineering student from Tagbilaran City, Bohol, Philippines. I work where hardware meets software: web apps, sensor-driven IoT systems and desktop tools, plus video editing on the side.

The site is a single page built from scratch with **HTML, CSS and JavaScript**. It has no framework and no build step.

## What's inside

| Section | Contents |
|---|---|
| **About** | Background, education and interests |
| **Skills** | Languages, tools and platforms, specializations |
| **Projects** | 11 projects with filters for web, software, and hardware & IoT |
| **Demos** | Video walkthroughs of selected projects |
| **Certificates** | 17 certificates and awards, filterable by type |
| **Contact** | Email, phone and location |

### Featured projects

| Project | Area | Built with |
|---|---|---|
| Fire Alarm System: fire detection with real-time alerts through Telegram | Hardware & IoT | Arduino, sensors |
| Carpark System Online: smart parking with LED display and live slot status | Hardware & IoT | ESP32, sensors |
| 16 Segment Logic: digital logic driving a 16-segment display | Hardware | Electronics |
| Multilevel Preemptive Scheduler: CPU scheduling simulator with a GUI | Software | Python |
| Python Root Finder: solves equations and graphs the results | Software | Python, numerical methods |
| Library Management System: book tracking, users and lending | Software | Java Swing, database |
| Rental House System: console reservation and booking system | Software | C++ |
| Laboratory System: role-based portals for admins, teachers and students | Web | Java, JavaScript, database |
| JSP Web Application: multi-page app with dynamic routing | Web | Java, JSP |
| Arithmetic Calculator | Web | Java, HTML, CSS |
| About Me Page | Web | HTML, CSS |

## Features

- **Responsive** on phones, tablets and desktops, including phones turned sideways
- **Light and dark themes** that remember your choice; all text meets WCAG contrast
- **Image viewer** for projects and certificates, with a thumbnail strip, keyboard arrows, swipe and a full-size view
- **Video player** for the project demos
- **Fast loading**: WebP images sized per screen, lazy loading, fonts that don't block the first paint, and cache headers
- **Smooth animations** that stay on the GPU, pause when off screen and respect "reduce motion"
- Counts of projects, demos and certificates update automatically from the page

## Run it locally

Open `index.html` in a browser, or serve the folder so everything behaves as it does online:

```bash
python -m http.server 8000
```

Then visit http://localhost:8000.

## Project structure

```
index.html            the whole page
assets/css/           main.css (layout and components), effects.css (animations)
assets/js/            main.js (menu, filters, viewer, player), effects.js (hero effects)
assets/images/        source photos; optimized/ holds the WebP files the site uses
assets/videos/        demo videos
scripts/              Python scripts that generate the WebP images and thumbnails
netlify.toml          hosting settings and cache headers
```

## Regenerating images

The scripts in `scripts/` rebuild the optimized images from the source photos. They need Python 3 with Pillow; the demo thumbnails also need OpenCV.

```bash
pip install pillow opencv-python
python scripts/optimize_images.py        # compressed WebP copies of the photos
python scripts/make_thumbnails.py        # project thumbnails
python scripts/make_demo_thumbnails.py   # demo video thumbnails
python scripts/make_cert_small.py        # small certificate thumbnails
python scripts/make_share_card.py        # image shown when the link is shared
```

## Deploying

The site is published with **GitHub Pages** from the `main` branch, so every push updates the live site within a minute or two. The empty `.nojekyll` file makes Pages serve the files as they are. `netlify.toml` also lets it deploy to Netlify unchanged.

## Contact

- Email: carldunque2003@gmail.com
- GitHub: [@zandrei-bit](https://github.com/zandrei-bit)
