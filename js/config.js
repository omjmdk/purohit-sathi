// Purohit Sathi — app settings you can change before publishing.
self.PS_CONFIG = {
  appNameEn: 'Purohit Sathi',
  appNameOd: 'ପୁରୋହିତ ସାଥୀ',
  // When you publish an update on GitHub, raise this number AND the ?v= numbers in index.html (e.g. 1.3.0 -> 1.4.0)
  // and write what changed below. Phones see "Update available" and then "What's new".
  version: '1.8.1',
  whatsNewEn: [
    'Headline strip on Home: a scrolling Odia line with today\'s Panji, Rahu kala, your pujas today and tomorrow, coming festivals and news from OMJMDKS. Tap it to pause; turn it off in Settings',
    'Sankalpa sheet: open any booking → "Sankalpa sheet" for that day\'s month, paksha, tithi, nakshatra, samvat with the family\'s gotra and members',
    'Family details: add gotra and family members with rashi and nakshatra (Profile → Families)',
    'Muhurta helper: good days for marriage, griha pravesh, upanayana, namakarana and vehicle (Panji → Muhurta helper)',
    'Combined list: add up the items of several bookings into one list for the market (Lists → Combined list)',
    'Safer data: the backup now also keeps your license and settings, shows what is inside before restoring, and checks the file is not damaged; the phone keeps automatic daily copies (Backup & restore)',
    'Privacy: family mobile numbers stay hidden until you tap them',
    'Festival greeting cards now have beautiful festival pictures — Lord Jagannath, Surya Dev, Maa Saraswati, Lord Shiva, Maa Dakhinakali and more for 22 festivals. The whole picture shows with your name, photo and number. Maha Shivaratri and Suna Besha are added to the Panji',
    '🎁 Pavitra Dhanu Sankranti offer: OMJMDKS gives 30 extra free days — your free trial is now 60 days (for everyone who started by 31 January 2027). Your new end date is on the Home screen',
    'New: Festival greeting cards in Odia — choose a festival from the Panji, a design (Maa Dakhinakali, Sri Ganesh or Suka) and WhatsApp chat or Status size. Your photo, name and mobile go on every card (Profile → Festival greeting cards)',
    'Fixed: in long lists the note and UPI QR no longer cover the items; the last row no longer hides behind the "Get the app" QR',
    'Join button: tell OMJMDKS you use the app with one WhatsApp message (optional) · 👁 Show/Hide button when typing your App lock PIN',
    '🛡 Rakshya Kavach: puja lists and notices from OMJMDKS now arrive by themselves and are digitally signed — changed or fake files are rejected. Stronger protection against changing the phone date and against copied licenses',
    'Your own mobile number is now checked (10 digits, starting 6–9), so lists and cards always show a correct number',
    '🔊 Listen icon: hear any list read aloud (tap again to stop). Families also get it on the page that opens from the QR. Sound stops when the list is closed',
    'New app icon also for phones that installed the app earlier (Chrome asks once to update the icon)',
    'Share: one QR code now opens the whole list in the PDF design on the family\'s phone, with a Download PDF button',
    'New app icon, splash screen with Maa Dakhinakali, and optional App lock (PIN, pattern or fingerprint)',
    'Pt. Gatikrushna Mishra\'s own lists: Ganesh, Lakshmi, Saraswati, Kartikeswar, Biswakarma, Homa, Barshika, Shuddhi, Pala, Marjana, Hanuman Chalisa, weddings, Abhisheka, Nirbandha, Griha Pratishtha, Shubha, Yajna, Shani Mela, Chandi Path',
    'Change any quantity per booking (with Reset) or set your own default',
    'Family name and a valid mobile are needed for each booking; every family gets an ID (YJ-0001). The family\'s number never appears on anything you share',
    'Share the list as a PDF file, picture, print or QR codes with the list inside; Listen button reads it aloud',
    'Dakshina & accounts, estimates, bills & receipts, Barshika reminders, backup to WhatsApp/Drive, feedback & referral'
  ],
  whatsNewOd: [
    'ହୋମରେ ଶିରୋନାମା ପଟି: ଆଜିର ପାଞ୍ଜି, ରାହୁକାଳ, ଆଜି ଓ କାଲିର ପୂଜା, ଆଗାମୀ ପର୍ବ ଓ OMJMDKS ଖବର ଘୁରି ଦେଖାଏ। ଛୁଇଁଲେ ଅଟକେ; ସେଟିଂସରେ ବନ୍ଦ କରିପାରିବେ',
    'ସଙ୍କଳ୍ପ ପତ୍ର: ଯେକୌଣସି ବୁକିଂ ଖୋଲି "ସଙ୍କଳ୍ପ ପତ୍ର" — ସେଦିନର ମାସ, ପକ୍ଷ, ତିଥି, ନକ୍ଷତ୍ର, ସମ୍ବତ ସହ ପରିବାରର ଗୋତ୍ର ଓ ସଦସ୍ୟ',
    'ପରିବାର ବିବରଣୀ: ଗୋତ୍ର ଓ ପରିବାର ସଦସ୍ୟଙ୍କ ରାଶି, ନକ୍ଷତ୍ର ଯୋଡ଼ନ୍ତୁ (ପ୍ରୋଫାଇଲ → ଯଜମାନ ତାଲିକା)',
    'ଶୁଭ ମୁହୂର୍ତ୍ତ ସହାୟକ: ବିବାହ, ଗୃହପ୍ରବେଶ, ଉପନୟନ, ନାମକରଣ ଓ ଗାଡ଼ି ପାଇଁ ଶୁଭ ଦିନ (ପାଞ୍ଜି → ଶୁଭ ମୁହୂର୍ତ୍ତ)',
    'ମିଳିତ ତାଲିକା: ଅନେକ ବୁକିଂର ସାମଗ୍ରୀ ଯୋଗ କରି ବଜାର ପାଇଁ ଗୋଟିଏ ତାଲିକା (ତାଲିକା → ମିଳିତ ତାଲିକା)',
    'ସୁରକ୍ଷିତ ତଥ୍ୟ: ବ୍ୟାକଅପରେ ଲାଇସେନ୍ସ ଓ ସେଟିଂସ ମଧ୍ୟ ରହେ, ଫେରାଇବା ପୂର୍ବରୁ ଭିତରେ କ\'ଣ ଅଛି ଦେଖାଏ ଓ ଫାଇଲ ଖରାପ କି ନାହିଁ ଯାଞ୍ଚ କରେ; ଫୋନ ପ୍ରତିଦିନ ସ୍ୱୟଂଚାଳିତ ନକଲ ରଖେ',
    'ଗୋପନୀୟତା: ଯଜମାନଙ୍କ ମୋବାଇଲ ନମ୍ବର ଛୁଇଁଲେ ହିଁ ଦେଖାଯାଏ',
    'ପର୍ବ ଶୁଭେଚ୍ଛା କାର୍ଡରେ ଏବେ ସୁନ୍ଦର ପର୍ବ ଛବି — ମହାପ୍ରଭୁ ଜଗନ୍ନାଥ, ସୂର୍ଯ୍ୟଦେବ, ମା\' ସରସ୍ୱତୀ, ମହାଦେବ, ମା\' ଦକ୍ଷିଣାକାଳୀ ଆଦି ୨୨ଟି ପର୍ବ ପାଇଁ। ସମ୍ପୂର୍ଣ୍ଣ ଛବି ସହ ଆପଣଙ୍କ ନାମ, ଫଟୋ ଓ ନମ୍ବର। ପାଞ୍ଜିରେ ମହାଶିବରାତ୍ରି ଓ ସୁନା ବେଶ ଯୋଡ଼ାଗଲା',
    '🎁 ପବିତ୍ର ଧନୁ ସଙ୍କ୍ରାନ୍ତି ଉପହାର: OMJMDKS ପକ୍ଷରୁ ଆଉ ୩୦ ଦିନ ମାଗଣା — ଆପଣଙ୍କ ମାଗଣା ପରୀକ୍ଷା ଏବେ ୬୦ ଦିନ (୩୧ ଜାନୁଆରୀ ୨୦୨୭ ସୁଦ୍ଧା ଆରମ୍ଭ କରିଥିବା ସମସ୍ତଙ୍କ ପାଇଁ)। ନୂଆ ଶେଷ ତାରିଖ ହୋମ୍ ପୃଷ୍ଠାରେ ଅଛି',
    'ନୂଆ: ଓଡ଼ିଆ ପର୍ବ ଶୁଭେଚ୍ଛା କାର୍ଡ — ପାଞ୍ଜିରୁ ପର୍ବ, ଡିଜାଇନ (ମା\' ଦକ୍ଷିଣାକାଳୀ, ଶ୍ରୀଗଣେଶ ବା ଶୁକ) ଓ ହ୍ୱାଟସଆପ ଚାଟ ବା ଷ୍ଟାଟସ ଆକାର ବାଛନ୍ତୁ। ପ୍ରତି କାର୍ଡରେ ଆପଣଙ୍କ ଫଟୋ, ନାମ ଓ ମୋବାଇଲ (ପ୍ରୋଫାଇଲ → ପର୍ବ ଶୁଭେଚ୍ଛା କାର୍ଡ)',
    'ସଂଶୋଧନ: ଲମ୍ବା ତାଲିକାରେ ସୂଚନା ଓ UPI QR ଆଉ ଜିନିଷ ଉପରେ ପଡ଼େ ନାହିଁ; ଶେଷ ଧାଡ଼ି "Get the app" QR ପଛରେ ଲୁଚେ ନାହିଁ',
    'ଯୋଗ ଦିଅନ୍ତୁ ବଟନ: ଗୋଟିଏ ହ୍ୱାଟସଆପ ମେସେଜରେ OMJMDKS କୁ ଜଣାନ୍ତୁ (ଇଚ୍ଛାଧୀନ) · ଆପ୍ ଲକ୍ PIN ଲେଖିବା ବେଳେ 👁 ଦେଖାନ୍ତୁ/ଲୁଚାନ୍ତୁ ବଟନ',
    '🛡 ରକ୍ଷା କବଚ: OMJMDKS ର ପୂଜା ତାଲିକା ଓ ସୂଚନା ଏବେ ନିଜେ ଆସେ ଓ ଡିଜିଟାଲ ଦସ୍ତଖତ ଯୁକ୍ତ — ବଦଳା କିମ୍ବା ନକଲି ଫାଇଲ ଗ୍ରହଣ ହୁଏ ନାହିଁ। ଫୋନ ତାରିଖ ବଦଳାଇବା ଓ ନକଲି ଲାଇସେନ୍ସ ବିରୋଧରେ ଅଧିକ ସୁରକ୍ଷା',
    'ଆପଣଙ୍କ ମୋବାଇଲ ନମ୍ବର ଏବେ ଯାଞ୍ଚ ହୁଏ (୧୦ ଅଙ୍କ, ୬–୯ ରେ ଆରମ୍ଭ), ତେଣୁ ତାଲିକା ଓ କାର୍ଡରେ ଠିକ୍ ନମ୍ବର ଯାଏ',
    '🔊 ଶୁଣନ୍ତୁ ଆଇକନ: ତାଲିକା ପଢ଼ି ଶୁଣାଏ (ପୁଣି ଛୁଇଁଲେ ବନ୍ଦ)। QR ସ୍କାନ କଲେ ଯଜମାନଙ୍କ ପାଇଁ ମଧ୍ୟ। ତାଲିକା ବନ୍ଦ କଲେ ଶବ୍ଦ ବନ୍ଦ',
    'ପୂର୍ବରୁ ଇନଷ୍ଟଲ୍ ଥିବା ଫୋନରେ ମଧ୍ୟ ନୂଆ ଆଇକନ (Chrome ଥରେ ପଚାରିବ)',
    'ପଠାନ୍ତୁ: ଗୋଟିଏ QR ସ୍କାନ କଲେ ଯଜମାନଙ୍କ ଫୋନରେ PDF ପରି ପୂରା ତାଲିକା ଖୋଲେ, PDF ଡାଉନଲୋଡ୍ ବଟନ ସହ',
    'ନୂଆ ଆପ୍ ଆଇକନ, ମା\' ଦକ୍ଷିଣାକାଳୀଙ୍କ ସ୍ପ୍ଲାସ୍ ସ୍କ୍ରିନ, ଏବଂ ଇଚ୍ଛାଧୀନ ଆପ୍ ଲକ୍ (PIN, ପ୍ୟାଟର୍ନ କିମ୍ବା ଆଙ୍ଗୁଠି)',
    'ପଣ୍ଡିତ ଗତିକୃଷ୍ଣ ମିଶ୍ରଙ୍କ ନିଜ ତାଲିକା: ଗଣେଶ, ଲକ୍ଷ୍ମୀ, ସରସ୍ୱତୀ, କାର୍ତ୍ତିକେଶ୍ୱର, ବିଶ୍ୱକର୍ମା, ହୋମ, ବର୍ଷିକିଆ, ଶୁଦ୍ଧି, ପାଲା, ମାର୍ଜଣା, ହନୁମାନ ଚାଳିଶା, ବାହାଘର, ଅଭିଷେକ, ନିର୍ବନ୍ଧ, ଗୃହ ପ୍ରତିଷ୍ଠା, ଶୁଭ, ଯଜ୍ଞ, ଶନି ମେଳା, ଚଣ୍ଡୀ ପାଠ',
    'ପ୍ରତି ବୁକିଂରେ ପରିମାଣ ବଦଳାନ୍ତୁ (Reset ସହ) କିମ୍ବା ନିଜ ପରିମାଣ ରଖନ୍ତୁ',
    'ପ୍ରତି ବୁକିଂ ପାଇଁ ଯଜମାନଙ୍କ ନାମ ଓ ଠିକ୍ ମୋବାଇଲ ଦରକାର; ପ୍ରତି ପରିବାରକୁ ID (YJ-0001)। ଯଜମାନଙ୍କ ନମ୍ବର କେଉଁଠି ଦେଖାଯାଏ ନାହିଁ',
    'ତାଲିକା ପିଡିଏଫ୍, ଛବି, ପ୍ରିଣ୍ଟ କିମ୍ବା ତାଲିକା ଥିବା QR ଭାବେ ପଠାନ୍ତୁ; "ଶୁଣନ୍ତୁ" ବଟନ ପଢ଼ି ଶୁଣାଏ',
    'ଦକ୍ଷିଣା ଓ ହିସାବ, ଆକଳନ, ବିଲ୍ ଓ ରସିଦ, ବର୍ଷିକିଆ ସ୍ମରଣ, ହ୍ୱାଟସଆପ/ଡ୍ରାଇଭକୁ ବ୍ୟାକଅପ୍, ମତାମତ ଓ ରେଫରାଲ୍'
  ],

  // Free trial length in days, counted from the first time the app is opened on a phone.
  trialDays: 30,
  // Pavitra Dhanu Sankranti offer: anyone whose trial started on or before this date gets extra free days.
  trialOffer: { until: '2027-01-31', extraDays: 30 },

  // Who sells / issues license keys (shown on the activation screen).
  // Put your own WhatsApp number with country code, digits only, e.g. '919876543210'.
  sellerName: 'OMJMDKS Support',
  sellerWhatsApp: '917326992736',
  priceText: 'Basic / Pro · 1, 2, 3, 6, 12 months or lifetime · ask on WhatsApp',

  // Public web address after you publish on GitHub Pages, e.g.
  // 'https://yourname.github.io/purohit-sathi/'. Leave empty to use the current address.
  publicUrl: 'https://omjmdk.github.io/purohit-sathi/'
};
