# Sannidhi

Krishna guide (voice or text, grounded in the Gita) and a daily puja with names and gotras. Voice, listening and the AI replies all run on one Sarvam key.

## Put it live
1. Make a new **private** GitHub repo and upload everything in this folder, keeping the `api` folder as it is.
2. In Vercel choose Add New, Project, pick the repo. Framework: Other. Leave the build settings empty.
3. In Settings, Environment Variables, add `SARVAM_API_KEY`. Never put the key in GitHub.
4. Deploy (or Redeploy if you added the key later).
5. Open the link in Safari on your iPhone, allow the mic, then Share, Add to Home Screen.

## Choosing the voice
Open the app, tap Voice, pick one and tap Hear it. To use any other voice from Sarvam's catalogue, choose "Another Sarvam voice" and paste its ID. The same screen shows usage and an estimated cost for that device. Sarvam's own dashboard is the final word on credits. To change the default for everyone, move your favourite to the top of `VOICES` in `guide.js`.

## Languages
Leave the menu on "My language" and Krishna replies in whatever you speak: Telugu, Hindi, English, Kannada or Tamil. You can switch mid-conversation.

## Optional setting
- `DAILY_LIMIT`: requests per visitor per day, default 1000. It is a light brake that can reset, so keep auto top-up off in Sarvam until there is a login.

## Where things are
- `content.js`: every verse, mantra and gotra. **Have a pandit check this file before launch.**
- `guide.js`: how the guide speaks, its limits, and the crisis reply in five languages. Have native speakers check those lines.
- `krishna.js`: the animated Krishna and lip movement.
- `api/`: the three server functions that talk to Sarvam (listen, ask, speak).
- `index.html`: the app. Raise `V` near the top of the script after changing a mantra or voice.
