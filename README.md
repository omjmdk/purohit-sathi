# Purohit Sathi · ପୁରୋହିତ ସାଥୀ

A phone app for priests in Odisha, in English, Odia or both:

- **Bookings**: puja, date, time, family, address, dakshina, paid or due
- **Samagri lists** for puja, havan, bhoga (cooking) and other items, in 7 ready templates (Satyanarayan Pala, Griha Prabesha, Manabasa Laxmi Puja, Bratopanayana, Bahaghara, Shraddha, Rudrabhisheka). You can tick items off, add or remove items, and bhoga quantities scale with the number of guests.
- **Share with the family**: a red QR code with your name and mobile number. The family scans it to see the list on their phone, or opens a **PDF (red on white, English + Odia, Odia numerals)** to save or print. You can also send it on WhatsApp.
- **Panji from 2000 to 2226**: tithi, paksha, nakshatra, Odia month, sunrise/sunset and Rahu kala for 9 Odisha cities, plus Odia festivals (Ratha Yatra, Snana Purnima, Durga Puja, Kumar Purnima, Deepavali, the Sankrantis, Manabasa Gurubar and more), Ekadashi, Purnima and Amabasya. Everything is calculated on the phone, so no yearly data files are needed. Values are approximate.
- **Updates**: when you publish a new version, every phone shows "New version ready → Update", then a "What's new" note. Bookings, profile and license are kept.
- **Free trial** (30 days), then a **license key** tied to the priest's mobile number
- Works offline after the first visit and can be installed on the home screen. No server is needed.

Families receive the list as a PDF, picture, QR codes (with the list inside) or WhatsApp text. `client.html` only shows a polite message for old links.

---

## 1. Make your signing key (once)

You need **one** of these:

**A. With Node.js** (on your computer):
```bash
node keygen/keygen.mjs init
```
This creates `keygen/private-key.pem` (secret) and writes `js/license-public-key.js`.

**B. Without Node**: open `keygen/keygen.html` in Chrome on your computer and click **Create new key pair**. It downloads two files:
- `private-key.pem`: keep it secret and back it up
- `license-public-key.js`: copy it over `js/license-public-key.js`

> ⚠️ **Never upload `private-key.pem`** to GitHub, WhatsApp or email. Anyone who has it can make free licenses. `.gitignore` already blocks it. Keep a backup on a pen drive. If you lose it, keys you already sold keep working, but you can't make new ones for the same app version.

## 2. Set your details

Edit `js/config.js`:
- `trialDays`: free trial length (default 30)
- `sellerName`, `sellerWhatsApp` (e.g. `919876543210`), `priceText`: shown on the activation screen
- `publicUrl`: your GitHub Pages address (step 3)

## 3. Publish on GitHub Pages (free)

1. Create a new repository on github.com, e.g. `purohit-sathi`. GitHub Pages on a free account needs a **public** repository.
2. Upload every file in this folder **except** `private-key.pem` and `issued-keys.csv`. Make sure `js/license-public-key.js` is the new one from step 1.
3. In the repository, go to **Settings → Pages → Build and deployment**: Source **Deploy from a branch**, Branch **main**, folder **/ (root)**, then Save.
4. After about a minute the app is live at `https://YOUR-NAME.github.io/purohit-sathi/`. Put that address in `js/config.js` → `publicUrl`, and in `keygen/config.json` → `appUrl` (Node keygen) or the "App address" box (keygen.html).

Priests open the address in Chrome and choose **Add to Home screen**.

To keep the keygen tools private, you can leave the `keygen/` folder out of the public repo and keep it only on your computer. The app doesn't need it.

## 4. Sell / issue a license

The priest sends you the mobile number they entered in the app (the app has an "Ask for license on WhatsApp" button).

```bash
node keygen/keygen.mjs issue --phone 9876543210 --days 365 --name "Pt. Ramesh Mishra"
node keygen/keygen.mjs issue --phone 9876543210 --lifetime
node keygen/keygen.mjs list
node keygen/keygen.mjs verify PS1-... --phone 9876543210
```

Or use `keygen/keygen.html`: load `private-key.pem`, enter the mobile number, choose the validity, then **Make key → Copy WhatsApp message**.

You get a key (`PS1-…`) and a **one-tap activation link**. The priest taps the link, checks the number and presses **Activate**. A key only works with the mobile number it was made for.

## How the license works

- Keys are signed with your private key (ECDSA P-256). The app holds only the public key, so it can check keys but can't make them, and a changed key is rejected.
- Each key holds: the mobile number (as a hash), the issue date, the expiry date (or lifetime) and a serial number.
- When the trial or license ends, the app opens on the License screen. Bookings stay on the phone, and backup/restore stays available under Profile.
- **Limits:** this is an offline web app with no server. A technical person could clear the browser's data to restart the trial, or edit the code. For a priest-tools app, the phone-bound signed key is a fair balance. Stronger protection would need a server that checks each activation.

## 5. Release an update

1. Change the files you want on GitHub (upload the new ones over the old).
2. In `js/config.js`, raise `version` (e.g. `1.3.0` → `1.4.0`) and write the changes in `whatsNewEn` / `whatsNewOd`.
3. Commit. Phones check for a newer version when the app opens, every 6 hours, and when the priest taps **Profile → Check for updates**. They then show **Update**. Bookings, profile and license stay on the phone.

To add or change festivals, edit `LUNAR_FEST` / `SOLAR_FEST` in `js/panji.js`. Samagri lists live in `js/data.js`. Both reach the phones with the next update.

## Data and backup

Everything is stored on the phone (browser storage). Use **Profile → Save backup** now and then, and **Restore** on a new phone.

## Files

```
index.html          the app
client.html         polite message for old family links (family page removed in v1.4)
js/lists.js         Pt. Gatikrushna Mishra's puja / event lists (edit with keygen/master.html)
js/lock.js          splash screen + App lock
js/docs.js          PDF / picture maker
js/more.js          share, families, lock settings, backup, terms, install, help, settings
js/money.js         accounts, estimates / bills / receipts, reminders
js/config.js        your settings (trial days, seller, price, public URL)
js/data.js          puja templates and items (English + Odia); edit quantities here
js/license.js       trial + key checking
js/license-public-key.js   your public key (from step 1)
js/panji.js         approximate Panji calculations
js/qr.js            QR code generator (offline)
keygen/keygen.mjs   Node keygen (command line)
keygen/keygen.html  browser keygen (offline)
sw.js, manifest.webmanifest   offline + install support
fonts/              Noto Sans Oriya (SIL Open Font License)
```

Samagri quantities are starting defaults. Check them and change them in `js/data.js` to match local practice. Panji values are calculated approximately, so confirm important muhurta with a printed Panji.

## v1.5 · Rakshya Kavach (signed updates)

- `content.json` — puja/event lists and the notice to purohits. `revoked.json` — blocked license numbers.
- Both are published from the private OMJMDKS master app and are **digitally signed**. The app accepts them only if the
  signature matches `js/license-public-key.js`; changed or fake files are ignored and the built-in lists keep working.
- Do not edit these two files by hand.
- The pages use a Content Security Policy (no outside scripts) and the app warns about a changed license or a wrong phone date.
