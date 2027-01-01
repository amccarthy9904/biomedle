// Amplify also serves the site at its own address. Saved games belong to one address, so send players to the real
// one, keeping the page and any ?date=. Runs first in <head>, before the ad tag.
(function () {
  var from = 'main.d1rbj0a51lsgkl.amplifyapp.com';
  var to = 'https://www.9904.io';
  var l = window.location;
  if (l.hostname === from) l.replace(to + l.pathname + l.search + l.hash);
})();
