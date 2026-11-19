// Site-wide settings. After AdSense approval, paste the publisher ID (ca-pub-...)
// below and rebuild; ad slots and ads.txt are added automatically.
export default {
  name: 'Endless Math Sheets',
  domain: 'endlessmathsheets.com',
  url: 'https://endlessmathsheets.com',
  contactEmail: 'hello@endlessmathsheets.com',
  // IndexNow (Bing, Yandex and others): the build publishes /<key>.txt and
  // scripts/indexnow.js reports changed pages after each deploy. Public by design.
  indexNowKey: '483fad60c40b438cb05e9aae4b166572',
  adsense: {
    client: 'ca-pub-6524402921836917',
    // Optional manual ad units. Leave empty to rely on Auto ads.
    slots: { top: '', bottom: '' },
  },
};
