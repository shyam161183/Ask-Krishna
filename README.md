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

## Login, limits and the owner page
These switch on by themselves once a database is connected. Without one, the app runs openly as before.
1. In Vercel open the project, Storage, choose Neon, Free plan, nearest region, and connect it to this project. It adds `DATABASE_URL` for you.
2. In Settings, Environment Variables, add `ADMIN_PHONE` (your 10 digit mobile number) and `TEST_OTP` (a private 6 digit code you make up). Redeploy.
3. Open `/admin.html` on your site and log in with that number and code. Limits, spending, and single users are all there.
4. For real SMS codes, add `MC_CUSTOMER_ID`, `MC_PASSWORD` and `MC_EMAIL` from Message Central and redeploy. `TEST_OTP` then stops working. Keep `TEST_OTP` secret until then: anyone who knows it can log in with any number, including yours.

### Saved conversations
The app asks each person once, before their first question, in five languages. Only if they say yes are the text and the voice recordings saved, in the same Neon database. They are deleted after 90 days (change it on the owner page), or at once if the person taps Stop saving in About. A conversation where someone may be in crisis is never kept. Read, listen and delete on the owner page. The daily clean-up runs from `vercel.json`. **Have native speakers check the question in `account.js`, and a lawyer check it with your privacy policy.**

Optional: `SESSION_SECRET`, any long random text. If you ever change the database password without it, daily counts start again once and people are asked again about saving.

## Where things are
- `content.js`: the 27 verses with meanings in five languages. **Have a pandit and native speakers check this before launch.**
- `guide.js`: how the guide speaks, its limits, and the crisis reply in five languages. Have native speakers check those lines.
- `puja.js`, `puja-data.js`, `idols/`: the Daily puja screen, its mantras, gotras and photo credits, and the temple photographs. Keep the credits, because the photo licences require them. It opens from the home screen or at `/#puja`. **Have a pandit check `puja-data.js`.**
- `krishna.js`: the animated Krishna and lip movement.
- `api/`: the server. `listen`, `ask` and `speak` talk to Sarvam, `login` and `_otp` handle the mobile code, `admin` serves the owner page, `_db` holds the limits and prices, and `_save`, `saved` and `clean` handle saved conversations.
- `account.js`, `admin.html`: the login sheet and the owner page.
- `index.html`: the app. Raise `AUDIO_V` in `guide.js` after changing a mantra or voice.
