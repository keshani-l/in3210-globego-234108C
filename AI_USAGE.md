# AI Usage

**GlobeGo | IN3210 Assignment 2 | Index 234108C**

## How I used AI

I used OpenAI Codex to review GlobeGo against the assignment requirements, identify issues, and run TypeScript, ESLint, Jest, and browser checks. I also used it to help implement and revise parts of the app, improve the interface, and prepare the documentation. I tested the main flow myself on my phone.

## One change I requested

I tried the AI-assisted arrow animation on the sign-in screen. The arrow was meant to follow the pointer or touch along the dashed border, but its movement did not feel right. I asked Codex to remove the interactive tracking and return to a simple automatic loop. I chose that behaviour because the arrow is decorative and should stay out of the way while someone signs in.

## How I verified the app

Codex ran TypeScript, ESLint, and Jest. All 58 tests passed. It also checked the app in Chrome with controlled API responses. On my phone, I confirmed that the session and favourite survived a restart, Home and Favourites remained available offline, and the country list refreshed after reconnecting. See [TESTING.md](TESTING.md) for the verification details.
