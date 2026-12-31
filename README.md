# Sannidhi

Ask Krishna: tell him a problem by voice or text and hear an answer from the Gita. Built for phones. Voice, listening and the AI replies all run on one Sarvam key.

## Put it live
1. Make a new **private** GitHub repo and upload everything in this folder, keeping the `api` folder as it is.
2. In Vercel choose Add New, Project, pick the repo. Framework: Other. Leave the build settings empty.
3. In Settings, Environment Variables, add `SARVAM_API_KEY`. Never put the key in GitHub.
4. Deploy (or Redeploy if you added the key later).
5. Open the link in Safari on your iPhone, allow the mic, then Share, Add to Home Screen.

## The voice
Krishna has one voice, Ratan late night at natural pace, for replies and verses. It is set in one line, `VOICE`, in `guide.js`. Visitors see no settings. Open the site with `#owner` at the end of the address to show the sliders icon: reply language, text only, and usage for that device.

## Languages
Leave "Krishna replies in" on "The language I speak" and Krishna replies in whatever you speak: Telugu, Hindi, English, Kannada or Tamil. You can switch mid-conversation.

## Optional setting
- `DAILY_LIMIT`: requests per visitor per day, default 1000. It is a light brake that can reset, so keep auto top-up off in Sarvam until there is a login.

## Where things are
- `content.js`: the 27 verses with meanings in five languages. **Have a pandit and native speakers check this before launch.**
- `guide.js`: how the guide speaks, its limits, and the crisis reply in five languages. Have native speakers check those lines.
- `puja.js`, `puja-data.js`, `idols/`: the Daily puja screen, its mantras, gotras and photo credits, and the temple photographs. Keep the credits, because the photo licences require them. It opens from the home screen or at `/#puja`. **Have a pandit check `puja-data.js`.**
- `krishna.js`: the animated Krishna and lip movement.
- `api/`: the three server functions that talk to Sarvam (listen, ask, speak).
- `index.html`: the app. Raise `V` near the top of the script after changing a mantra or voice.
