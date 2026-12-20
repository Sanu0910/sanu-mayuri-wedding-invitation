/* Content for the travel pages and music. Edit this file to change details.
   Train lists come from the SaMay site config (Balurghat BLGT schedule). Recheck before the date. */
window.INVITE = {
  // RSVP form (rsvp.js). rsvpEndpoint = the Google Apps Script Web app URL (…/exec), see website/rsvp-backend/README.md.
  // Empty = replies open WhatsApp to rsvpWhatsApp instead. whatsappGroup = the group invite link (https://chat.whatsapp.com/…),
  // shown only to guests after they send the form.
  rsvpEndpoint: "https://script.google.com/macros/s/AKfycbx4YHD1Aa9Zhyj0fV1e-u-WAqi8MJCY6SMsvenGixlZ1CIDyepCqExSyddynsM8aDRW/exec",
  whatsappGroup: "https://chat.whatsapp.com/C50HvdclNia14wrF32hNbL",   // বরপক্ষ (groom side) group + community
  rsvpWhatsApp: "+919434047573",

  // Background music. Set ONE of these:
  //  youtube: the video ID or full link, e.g. "https://www.youtube.com/watch?v=XXXXXXXXXXX"
  //  file:    an mp3 inside the site, e.g. "assets/music/song.mp3"
  // If neither works, a soft generated tune (Raag Bhupali, flute and tanpura) plays instead.
  music: { youtube: "", file: "assets/music/song.mp3", startAt: 0 },

  travelIntro: "Balurghat is the district town of Dakshin Dinajpur in North Bengal. It has its own railway station, and Malda, Siliguri (Bagdogra/NJP) and Kolkata connect it to the rest of India.",
  nearby: [
    ["Malda", "~95 km", "2.5–3 hrs"], ["Raiganj", "~85 km", "2.5 hrs"], ["Gangarampur", "~30 km", "1 hr"],
    ["Hili", "~25 km", "45 min"], ["Siliguri / NJP", "~240 km", "6 hrs"], ["Kolkata", "~430 km", "10–12 hrs"]],
  arriving: [
    ["08:30", "13189", "Sealdah – Balurghat Express", "Daily"],
    ["09:30", "55421", "Malda Town – Balurghat Passenger", "Daily"],
    ["11:55", "13431", "Nabadwip Dham – Balurghat Express", "Tue, Wed, Fri, Sat, Sun"],
    ["12:55", "15744 / 15734", "Farakka Express (from Delhi)", "Daily (two services)"],
    ["15:15", "15464", "Haldibari – Balurghat Intercity", "Daily"],
    ["17:55", "13063", "Howrah – Balurghat Express", "Mon – Fri"],
    ["22:00", "13161", "Kolkata – Balurghat Express (Tebhaga)", "Mon – Fri, Sun"],
    ["04:15", "16523", "SMVT Bengaluru – Balurghat Express", "Fri"]],
  returning: [
    ["05:15", "16524", "Balurghat – SMVT Bengaluru Express", "Sat"],
    ["05:30", "13162", "Balurghat – Kolkata Express (Tebhaga)", "Mon – Sat"],
    ["12:15", "15463", "Balurghat – Haldibari Intercity", "Daily"],
    ["14:30", "13432", "Balurghat – Nabadwip Dham Express", "Tue, Wed, Fri, Sat, Sun"],
    ["17:00", "15743 / 15733", "Farakka Express (to Delhi)", "Daily (two services)"],
    ["18:00", "55422", "Balurghat – Malda Town Passenger", "Daily"],
    ["19:00", "13190", "Balurghat – Sealdah Express", "Daily"],
    ["20:30", "13064", "Balurghat – Howrah Express", "Mon – Fri"]],
  otherWays: [
    ["Via Malda Town (MLDT)", "Most trains from Kolkata, Delhi, Guwahati and Patna. Then about 95 km / 2.5–3 hrs by road via Gajol."],
    ["Via New Jalpaiguri (NJP)", "Best from the North-East, Sikkim or Darjeeling. About 240 km / 6 hrs by road."],
    ["By air", "Bagdogra (IXB) is the nearest major airport, 6–7 hrs by taxi. Kolkata (CCU) is best connected; take an overnight train or bus from there."],
    ["By road", "From Kolkata about 430 km via NH12; overnight AC buses run from Esplanade and Karunamoyee. NBSTC and private buses run from Malda, Raiganj and Siliguri."]],
  stay: "Rooms are arranged for outstation guests at Asha Banquet & Hotels (the wedding venue). Pickup from Balurghat station and bus stand, and from Malda on request.",
  contacts: [
    ["Groom's Father", "Mantosh Roy", "+919547620477"],
    ["Family", "Susmita Roy", "+919734153530"],
    ["Groom", "Sanu Roy", "+919434047573"]],
  links: [
    ["Book on IRCTC", "https://www.irctc.co.in/nget/train-search"],
    ["All trains to Balurghat", "https://erail.in/trains-between-stations/kolkata-KOAA/balurghat-BLGT"],
    ["Live train status", "https://enquiry.indianrail.gov.in/mntes/"]],
};
