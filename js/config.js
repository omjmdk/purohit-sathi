// Purohit Sathi — app settings you can change before publishing.
self.PS_CONFIG = {
  appNameEn: 'Purohit Sathi',
  appNameOd: 'ପୁରୋହିତ ସାଥୀ',
  // When you publish an update on GitHub, raise this number AND the ?v= numbers in index.html and client.html (e.g. 1.3.0 -> 1.4.0)
  // and write what changed below. Phones see "Update available" and then "What's new".
  version: '1.3.7',
  whatsNewEn: [
    'The Update button now downloads the new version reliably',
    'New About page (Profile → About): our founder Maa Jayashree and purohit advisor Pt. Gatikrushna Mishra',
    'Profile starts empty: each user enters his own name, mobile, card lines and photo',
    'Maa photo now reads "Jai Maa Dakhinakali"',
    'PDF list follows the language you choose: Odia only, English only, or both. Phone numbers stay in English digits',
    'Panji up to 2226 with Odia festivals; Profile → Check for updates'
  ],
  whatsNewOd: [
    'ଅପଡେଟ୍ ବଟନ ଏବେ ଠିକ୍ ଭାବେ ନୂଆ ସଂସ୍କରଣ ଆଣେ',
    'ନୂଆ "ଆମ ବିଷୟରେ" ପୃଷ୍ଠା (ପ୍ରୋଫାଇଲ → ଆମ ବିଷୟରେ): ପ୍ରତିଷ୍ଠାତା ମା ଜୟଶ୍ରୀ ଓ ପୁରୋହିତ ପରାମର୍ଶଦାତା ପଣ୍ଡିତ ଗତିକୃଷ୍ଣ ମିଶ୍ର',
    'ପ୍ରୋଫାଇଲ ଖାଲି ଆରମ୍ଭ ହୁଏ: ପ୍ରତ୍ୟେକ ବ୍ୟବହାରକାରୀ ନିଜ ନାମ, ମୋବାଇଲ, କାର୍ଡ ଲେଖା ଓ ଫଟୋ ଦିଅନ୍ତି',
    'ମା\'ଙ୍କ ଫଟୋ ତଳେ ଏବେ "ଜୟ ମା\' ଦକ୍ଷିଣାକାଳୀ"',
    'ପିଡିଏଫ୍ ତାଲିକା ବଛା ଭାଷାରେ — କେବଳ ଓଡ଼ିଆ, କେବଳ ଇଂରାଜୀ କିମ୍ବା ଦୁହେଁ। ଫୋନ୍ ନମ୍ବର ଇଂରାଜୀ ଅଙ୍କରେ',
    '୨୨୨୬ ପର୍ଯ୍ୟନ୍ତ ପାଞ୍ଜି ଓ ପର୍ବପର୍ବାଣି; ପ୍ରୋଫାଇଲ → ଅପଡେଟ୍ ଦେଖନ୍ତୁ'
  ],

  // Free trial length in days, counted from the first time the app is opened on a phone.
  trialDays: 30,

  // Who sells / issues license keys (shown on the activation screen).
  // Put your own WhatsApp number with country code, digits only, e.g. '919876543210'.
  sellerName: '[Your name]',
  sellerWhatsApp: '910000000000',
  priceText: '₹ [Price] / year',

  // Public web address after you publish on GitHub Pages, e.g.
  // 'https://yourname.github.io/purohit-sathi/'. Leave empty to use the current address.
  publicUrl: 'https://omjmdk.github.io/purohit-sathi/'
};
