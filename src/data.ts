// ============================================================
//  ALL INVITATION DETAILS LIVE HERE.
//  Change the text below, save, and re-render. Nothing else needed.
//  (Current values are SAMPLES — replace with the real details.)
// ============================================================

export const invite = {
  // Opening title (groom's family: "আমাদের ছেলের বিয়ে", bride's family: "আমাদের মেয়ের বিয়ে")
  titleLines: ['আমাদের', 'একমাত্র', 'ছেলের', 'বিয়ে'], // ✅ user chose option B
  blessing: 'শ্রীশ্রী প্রজাপতয়ে নমঃ',

  groom: {bn: 'সানু', en: 'Sanu'}, // ✅ real
  bride: {bn: 'ময়ূরী', en: 'Mayuri'}, // ✅ real

  // ✅ real (given by user)
  groomFamily: {
    heading: 'পাত্রপক্ষ',
    person: 'শ্রীমান সানু রায়',
    father: 'পিতা: শ্রী মন্তোষ রায়',
    mother: 'মাতা: শ্রীমতী প্রভাতী রায়',
    place: 'খাদিমপুর বটতলা, বালুরঘাট',
  },
  // ✅ real (given by user)
  brideFamily: {
    heading: 'পাত্রীপক্ষ',
    person: 'কল্যাণীয়া ময়ূরী ঘোষ',
    father: 'পিতা: শ্রী দীপু ঘোষ',
    mother: 'মাতা: শ্রীমতী পলি ঘোষ',
    place: 'ঊষা ঘোষ রোড, খাদিমপুর, বালুরঘাট',
  },

  // Bengali invitation letter (each item = one paragraph)
  letterBn: [
    'সবিনয় নিবেদন,',
    'শ্রীশ্রী প্রজাপতি ঋষির আশীর্বাদে আগামী ২৮ মাঘ ১৪৩৩ (ইং ১১ ফেব্রুয়ারি ২০২৭) বৃহস্পতিবার আমাদের একমাত্র পুত্র শ্রীমান সানু-র সহিত বালুরঘাট নিবাসী শ্রী দীপু ঘোষ ও শ্রীমতী পলি ঘোষ মহাশয়ের জ্যেষ্ঠা কন্যা কল্যাণীয়া ময়ূরী-র শুভ বিবাহ সুসম্পন্ন হইবে।',
    'এতদুপলক্ষে ১ ফাল্গুন (ইং ১৪ ফেব্রুয়ারি) রবিবার বধূবরণ ও প্রীতিভোজ অনুষ্ঠানে আপনি সপরিবারে উপস্থিত থাকিয়া নবদম্পতিকে আশীর্বাদ করিলে আমরা বাধিত হইব।',
    'পত্রদ্বারা নিমন্ত্রণের ত্রুটি মার্জনীয়।',
  ],
  hostsBn: ['বিনীত —', 'শ্রী মন্তোষ রায়', 'শ্রীমতী প্রভাতী রায়'],

  // নির্ঘণ্ট (schedule)
  // ✅ English dates real. ⚠️ Bengali dates (২৮ মাঘ / ১ ফাল্গুন) are estimates — confirm from panjika.
  // ⚠️ লগ্ন time and bou-bhat time are still samples.
  events: [
    {nameBn: 'শুভ বিবাহ', dateBn: '২৮ মাঘ ১৪৩৩ (১১ ফেব্রুয়ারি ২০২৭), বৃহস্পতিবার', detailBn: 'লগ্ন: রাত ৯টা ১৫ মিনিট'},
    {nameBn: 'বধূবরণ ও প্রীতিভোজ', dateBn: '১ ফাল্গুন ১৪৩৩ (১৪ ফেব্রুয়ারি ২০২৭), রবিবার', detailBn: 'সন্ধ্যা ৭:৩০ থেকে রাত ১০:৩০ পর্যন্ত'}, // ✅ real time
  ],
  // ✅ real wedding venue (bou-bhat venue still to confirm)
  venueBn: ['বিবাহ স্থান: আশা ব্যাঙ্কোয়েট অ্যান্ড হোটেলস', 'দীপালি নগর, খাদিমপুর, বালুরঘাট'],
  venueMapUrl: 'https://share.google/hQbLbV4BIdZirKmVt', // for the QR code on the last frame
  // ✅ real bou-bhat venue (map pin 25.217490, 88.775126)
  receptionVenueBn: ['বৌভাত স্থান: সিদ্ধিবিনায়ক ভবন সেরিমোনিয়াল হল', 'ক্ষুদিরাম মোড়ের নিকট, খাদিমপুর, বালুরঘাট, দক্ষিণ দিনাজপুর'],
  receptionMapUrl: 'https://maps.app.goo.gl/Y2X9JSdwN66Xiyrr9',

  // English reception card
  english: {
    hosts: 'Mr. Mantosh Roy & Mrs. Provati Roy', // ✅ confirmed spelling
    request: 'request the pleasure of your gracious presence\nand blessings on the auspicious occasion of the',
    event: 'Reception Ceremony',
    ofOur: 'of our only son',
    brideParents: 'Elder daughter of Mr. Dipu Ghosh & Mrs. Poli Ghosh', // ✅ confirmed spelling
    month: 'February',
    day: 'Sunday',
    date: '14',
    year: '2027',
    time: '7:30–10:30 pm',
    venue: ['Siddhivinayak Bhaban Ceremonial Hall', 'Near Khudiram More, Khadimpur, Balurghat, Dakshin Dinajpur'],
  },

  endingBn: 'শুভ পরিণয়',
  contact: 'আপনার উপস্থিতি একান্ত কাম্য',

  // Put the song in the "public" folder with this exact name.
  musicFile: 'music.mp3',
  musicStartSeconds: 0, // skip the first N seconds of the song
};
