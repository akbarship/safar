export type LearnerProfile = "erkak" | "ayol";
export type PrayerChapter = "sunnat" | "farz" | "yakun";

export type PrayerStep = {
  id: string;
  title: string;
  short: string;
  phase: "start" | "standing" | "bowing" | "prostration" | "sitting" | "finish";
  instruction: string;
  details: string[];
  arabic?: string;
  reading?: string;
  meaning?: string;
  repetitions?: string;
  men?: string;
  women?: string;
  tip?: string;
  additionalRecitations?: Array<{
    title: string;
    arabic: string;
    reading: string;
    meaning?: string;
  }>;
};

export type BomdodStep = PrayerStep & {
  chapter: PrayerChapter;
  chapterLabel: string;
};

export const prayerTimes = [
  {
    id: "bomdod",
    name: "Bomdod",
    tone: "Tong",
    rakats: "2 sunnat · 2 farz",
    summary: "Avval ikki rakat sunnat, so‘ng iqomadan keyin ikki rakat farz o‘qiladi.",
    pattern: ["2 sunnat", "2 farz"]
  },
  {
    id: "peshin",
    name: "Peshin",
    tone: "Kunduz",
    rakats: "4 sunnat · 4 farz · 2 sunnat",
    summary: "To‘rt rakat sunnat, to‘rt rakat farz va oxirida ikki rakat sunnat.",
    pattern: ["4 sunnat", "4 farz", "2 sunnat"]
  },
  {
    id: "asr",
    name: "Asr",
    tone: "Kunning ikkinchi yarmi",
    rakats: "4 farz",
    summary: "Maqolada Asr namozi to‘rt rakat farz sifatida bayon qilingan.",
    pattern: ["4 farz"]
  },
  {
    id: "shom",
    name: "Shom",
    tone: "Quyosh botgach",
    rakats: "3 farz · 2 sunnat",
    summary: "Uch rakat farzdan keyin ikki rakat sunnat o‘qiladi.",
    pattern: ["3 farz", "2 sunnat"]
  },
  {
    id: "xufton",
    name: "Xufton",
    tone: "Tun",
    rakats: "4 farz · 2 sunnat · 3 vitr",
    summary: "To‘rt rakat farz, ikki rakat sunnat va uch rakat vitr vojib.",
    pattern: ["4 farz", "2 sunnat", "3 vitr vojib"]
  }
];

export const preparation = [
  "Namoz vaqti kirganiga ishonch hosil qiling.",
  "Tana, kiyim va namoz o‘qiladigan joy pok bo‘lsin; tahoratli bo‘ling.",
  "Avratni yoping va Ka’ba tomonga — qiblaga yuzlaning.",
  "Qaysi namoz va necha rakat o‘qishingizni qalbda aniq niyat qiling."
];

export const twoRakatSteps: PrayerStep[] = [
  {
    id: "niyat",
    title: "Tayyor turish va niyat",
    short: "Qiblaga yuzlaning va qalbda niyat qiling.",
    phase: "start",
    instruction: "Oyoqlarni barqaror qo‘yib, qiblaga yuzlaning. O‘qiydigan namozingiz va rakat sonini qalbingizda belgilang.",
    details: [
      "Ko‘z sajda qilinadigan joyga qaratiladi.",
      "Niyat — qalbdagi qat’iy qaror; uni uzun jumla qilib aytish namozning sharti emas.",
      "Jamoatda bo‘lsangiz, imomga ergashishni ham niyat qilasiz."
    ],
    tip: "Shoshilmang: namozni boshlashdan avval tana va fikrni bir lahza tinchlantiring."
  },
  {
    id: "takbir",
    title: "Takbiri tahrima",
    short: "Qo‘llarni ko‘tarib «Allohu akbar» deng.",
    phase: "start",
    instruction: "Kaftlarni qiblaga qaratib qo‘llarni ko‘taring, «Allohu akbar» deb namozni boshlang va qo‘llarni bog‘lang.",
    details: [
      "Barmoqlar tabiiy, biroz ochiq holatda bo‘ladi.",
      "Takbir aytilishi bilan namozga kirmagan barcha odatiy harakatlar tark etiladi."
    ],
    arabic: "اللّٰهُ أَكْبَرُ",
    reading: "Allohu akbar",
    meaning: "Alloh eng buyukdir.",
    men: "Qo‘llar quloq yumshog‘i barobarigacha ko‘tariladi; so‘ng o‘ng qo‘l chap bilak ustiga qo‘yilib, kindik ostida bog‘lanadi.",
    women: "Qo‘llar yelka barobarigacha ko‘tariladi; so‘ng o‘ng qo‘l chap bilak ustiga qo‘yilib, ko‘krak ustida bog‘lanadi."
  },
  {
    id: "sano",
    title: "Qiyom va Sano",
    short: "Tik turgan holda Sano duosini o‘qing.",
    phase: "standing",
    instruction: "Qo‘llar bog‘langan, gavda tik va xotirjam holatda Sano duosi o‘qiladi.",
    details: [
      "Nigoh sajda joyida saqlanadi.",
      "Duoni ravon bilmasangiz, avval o‘qilishini kichik bo‘laklarda yodlang."
    ],
    arabic: "سُبْحَانَكَ اللّٰهُمَّ وَبِحَمْدِكَ وَتَبَارَكَ اسْمُكَ وَتَعَالَى جَدُّكَ وَلَا إِلٰهَ غَيْرُكَ",
    reading: "Subhanakallohumma va bihamdika, va tabarokasmuka, va ta’aala jadduka, va laa ilaaha g‘oyruk.",
    meaning: "Ey Alloh, Seni poklab hamding bilan yod etaman. Isming barakotli, ulug‘liging yuksakdir. Sendan o‘zga iloh yo‘q."
  },
  {
    id: "qiroat",
    title: "Qiroat",
    short: "Fotiha va undan keyin bir zam sura o‘qing.",
    phase: "standing",
    instruction: "A’uzu va Bismillahdan so‘ng Fotiha surasi o‘qiladi, ichida «omin» deyiladi va keyin bir zam sura qo‘shiladi.",
    details: [
      "Tartib: A’uzu → Bismillah → Fotiha → ichida «omin» → zam sura.",
      "Boshlovchi zam sura sifatida Kavsar, Ixlos, Falaq yoki Nos surasini o‘qishi mumkin.",
      "Ikkinchi rakatda Sano va A’uzu qaytarilmaydi; Bismillahdan boshlanadi."
    ],
    arabic: "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ · الْحَمْدُ لِلّٰهِ رَبِّ الْعَالَمِينَ · الرَّحْمٰنِ الرَّحِيمِ · مَالِكِ يَوْمِ الدِّينِ · إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ · اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ · صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ",
    reading: "Bismillahir rohmanir rohiym. Alhamdu lillaahi robbil ‘aalamiin. Ar-rohmaanir rohiym. Maaliki yavmiddiin. Iyyaaka na’budu va iyyaaka nasta’iyn. Ihdinas sirotol mustaqiym. Sirotollaziyna an’amta ‘alayhim g‘oyril mag‘zuubi ‘alayhim valazzoolliyn.",
    meaning: "Hamd olamlar Robbi Allohgadir. Faqat Sengagina ibodat qilamiz va Sendangina yordam so‘raymiz. Bizni to‘g‘ri yo‘lga hidoyat qil.",
    tip: "Qiroatni tajvid bilan o‘rganish uchun Safar’ning Qur’on bo‘limida Fotiha va qisqa suralarni qori ortidan takrorlang."
  },
  {
    id: "ruku",
    title: "Ruku",
    short: "Takbir bilan egiling va tasbeh ayting.",
    phase: "bowing",
    instruction: "«Allohu akbar» deb rukuga egiling, tizzalarni ushlang va xotirjam turib tasbehni uch marta ayting.",
    details: [
      "Harakat tugagach, gavda bir lahza tinch holatga keladi.",
      "Tasbehni ma’nosini his qilib, shoshmasdan ayting."
    ],
    arabic: "سُبْحَانَ رَبِّيَ الْعَظِيمِ",
    reading: "Subhana robbiyal ‘aziym",
    meaning: "Ulug‘ Rabbim barcha nuqsondan pokdir.",
    repetitions: "3 marta",
    men: "Tizza va tirsaklar bukilmaydi; barmoqlar ochilib tizzalar ushlanadi, bosh bilan bel bir tekis bo‘ladi.",
    women: "Biroz kamroq egilinadi, tizzalar yengil bukiladi va barmoqlarni ochmasdan tizzalar ushlanadi."
  },
  {
    id: "qavma",
    title: "Qavma",
    short: "Rukudan to‘liq tiklaning.",
    phase: "standing",
    instruction: "Rukudan ko‘tarilayotganda birinchi zikrni, to‘liq tik turgach ikkinchisini ayting va qisqa to‘xtang.",
    details: ["Qavmada gavda to‘liq tiklanadi.", "Keyingi sajdaga shoshilmay, xotirjamlik saqlanadi."],
    arabic: "سَمِعَ اللّٰهُ لِمَنْ حَمِدَهُ · رَبَّنَا لَكَ الْحَمْدُ",
    reading: "Sami’allohu liman hamidah. Robbanaa lakal hamd.",
    meaning: "Alloh Unga hamd aytgan kishini eshitadi. Ey Rabbimiz, hamd Sengadir."
  },
  {
    id: "sajda-birinchi",
    title: "Birinchi sajda",
    short: "Takbir bilan sajdaga boring.",
    phase: "prostration",
    instruction: "«Allohu akbar» deb avval tizzalar, keyin kaftlar, so‘ng burun va peshonani yerga qo‘yib sajda qiling.",
    details: [
      "Oyoq barmoqlari qiblaga qaratiladi va yerdan uzilmaydi.",
      "Peshona va burun, ikki kaft, ikki tizza hamda oyoq uchlari tayanch bo‘ladi."
    ],
    arabic: "سُبْحَانَ رَبِّيَ الْأَعْلَى",
    reading: "Subhana robbiyal a’laa",
    meaning: "Eng Oliy Rabbim barcha nuqsondan pokdir.",
    repetitions: "3 marta",
    men: "Tirsaklar yerga va yonlarga tegmaydi; tana imkon qadar ochiqroq tutiladi.",
    women: "Tana yig‘iqroq tutiladi va tirsaklar yerga qo‘yiladi."
  },
  {
    id: "jalsa",
    title: "Jalsa",
    short: "Ikki sajda orasida xotirjam o‘tiring.",
    phase: "sitting",
    instruction: "«Allohu akbar» deb sajdadan bosh ko‘taring, qo‘llarni tizzalar ustiga qo‘ying va bir lahza xotirjam o‘tiring.",
    details: ["Barmoq uchlari tizza bukilgan joy barobarida turadi.", "Bel tiklanib, keyingi sajdadan oldin tana tinchiydi."],
    arabic: "اللّٰهُمَّ اغْفِرْ لِي",
    reading: "Allohummag‘firliy",
    meaning: "Ey Alloh, meni mag‘firat qil.",
    repetitions: "2 marta",
    men: "Chap oyoq ustiga o‘tiriladi; o‘ng oyoq barmoqlari qiblaga qaratiladi.",
    women: "Oyoqlar o‘ng tomonga chiqarilib, yig‘iq holatda o‘tiriladi."
  },
  {
    id: "sajda-ikkinchi",
    title: "Ikkinchi sajda",
    short: "Ikkinchi sajda bilan bir rakat tugaydi.",
    phase: "prostration",
    instruction: "Yana «Allohu akbar» deb sajdaga boring va birinchi sajdadagi holat hamda tasbehni takrorlang.",
    details: ["Ikkinchi sajda tugashi bilan birinchi rakat yakunlanadi.", "Keyingi rakat uchun takbir bilan, qo‘llarga tayanmasdan turishga harakat qilinadi."],
    arabic: "سُبْحَانَ رَبِّيَ الْأَعْلَى",
    reading: "Subhana robbiyal a’laa",
    meaning: "Eng Oliy Rabbim barcha nuqsondan pokdir.",
    repetitions: "3 marta"
  },
  {
    id: "ikkinchi-rakat",
    title: "Ikkinchi rakat",
    short: "Qiyom, qiroat, ruku va sajdalarni takrorlang.",
    phase: "standing",
    instruction: "Takbir bilan tik turing. Bismillah, Fotiha va zam surani o‘qing; so‘ng ruku, qavma, ikki sajda va jalsani avvalgidek bajaring.",
    details: [
      "Bu rakatda Sano va A’uzu o‘qilmaydi; qiroat Bismillahdan boshlanadi.",
      "Tartib: qiyom → qiroat → ruku → qavma → sajda → jalsa → sajda.",
      "Ikkinchi sajdadan keyin turilmaydi — oxirgi o‘tirishga o‘tiladi."
    ],
    tip: "Tartibni yodlash uchun: tik turish → egilish → tiklanish → ikki sajda."
  },
  {
    id: "qada",
    title: "Qa’da — oxirgi o‘tirish",
    short: "Attahiyyat, salovat va duo o‘qing.",
    phase: "sitting",
    instruction: "Ikkinchi sajdadan so‘ng o‘tiring. Attahiyyat, Salovati Ibrohimiyya va Qur’on yoki hadisda kelgan duolardan birini o‘qing.",
    details: [
      "Avval Attahiyyat, keyin salovat, so‘ng duo o‘qiladi.",
      "O‘tirishda nigoh ko‘krak atrofi, qalb tomonga qaratiladi."
    ],
    arabic: "التَّحِيَّاتُ لِلّٰهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللّٰهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ",
    reading: "Attahiyyaatu lillaahi vas-solavaatu vat-toyyibaat. Assalaamu ‘alayka ayyuhan-nabiyyu va rohmatulloohi va barokaatuh. Assalaamu ‘alaynaa va ‘alaa ‘ibaadillaahis-soolihiin. Ashhadu allaa ilaaha illallooh va ashhadu anna Muhammadan ‘abduhu va rosuuluh.",
    meaning: "Barcha olqish, ibodat va pok so‘zlar Alloh uchundir. Bizga va Allohning solih bandalariga salom bo‘lsin. Allohdan o‘zga iloh yo‘qligiga va Muhammad Uning bandasi hamda rasuli ekaniga guvohlik beraman.",
    men: "Chap oyoq ustiga o‘tiriladi, o‘ng oyoq tik turib barmoqlari qiblaga qaratiladi.",
    women: "Oyoqlar o‘ng tomonga chiqarilib, yig‘iq holatda o‘tiriladi.",
    tip: "Attahiyyat → Salovat → duo tartibini uch bo‘lak sifatida yodlang.",
    additionalRecitations: [
      {
        title: "Salovati Ibrohimiyya",
        arabic: "اللّٰهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ · اللّٰهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ",
        reading: "Allohumma solli ‘alaa Muhammadin va ‘alaa aali Muhammad, kamaa sollayta ‘alaa Ibrohiima va ‘alaa aali Ibrohiim, innaka hamidum-majiid. Allohumma baarik ‘alaa Muhammadin va ‘alaa aali Muhammad, kamaa baarokta ‘alaa Ibrohiima va ‘alaa aali Ibrohiim, innaka hamidum-majiid.",
        meaning: "Ey Alloh, Ibrohim va uning oilasiga rahmat va baraka berganingdek, Muhammad va uning oilasiga ham rahmat va baraka ber."
      },
      {
        title: "Robbanaa aatinaa duosi",
        arabic: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
        reading: "Robbanaa aatinaa fid-dunyaa hasanatan va fil-aaxiroti hasanatan va qinaa ‘azaaban-naar.",
        meaning: "Ey Rabbimiz, bizga dunyoda ham, oxiratda ham yaxshilik ber va do‘zax azobidan saqla."
      }
    ]
  },
  {
    id: "salom",
    title: "Salom bilan tugatish",
    short: "Avval o‘ngga, keyin chapga salom bering.",
    phase: "finish",
    instruction: "Boshni avval o‘ng yelka, keyin chap yelka tomonga burib har ikki tomonda salom ayting.",
    details: ["Nigoh tegishli yelka tomonga tushiriladi.", "Ikkinchi salom bilan ikki rakat namoz yakunlanadi."],
    arabic: "السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ",
    reading: "Assalaamu ‘alaykum va rohmatulloh",
    meaning: "Sizlarga Allohning salomi va rahmati bo‘lsin."
  }
];

function makeBomdodRakatSteps(chapter: "sunnat" | "farz"): BomdodStep[] {
  const chapterLabel = chapter === "sunnat" ? "2 rakat sunnat" : "2 rakat farz";
  return twoRakatSteps.map((step) => {
    if (step.id === "niyat") {
      return {
        ...step,
        id: `${chapter}-niyat`,
        chapter,
        chapterLabel,
        title: chapter === "sunnat" ? "Bomdod sunnatiga niyat" : "Bomdod farziga niyat",
        short: chapter === "sunnat" ? "Ikki rakat Bomdod sunnatini niyat qiling." : "Ikki rakat Bomdod farzini niyat qiling.",
        instruction: chapter === "sunnat"
          ? "Qiblaga yuzlanib: «Xolis Alloh uchun Bomdod namozining ikki rakat sunnatini o‘qishni niyat qildim», deb qalbingizdan o‘tkazing."
          : "Qiblaga yuzlanib: «Xolis Alloh uchun Bomdod namozining ikki rakat farzini o‘qishni niyat qildim», deb qalbingizdan o‘tkazing.",
        details: [
          "Niyatning joyi qalbdir; qaysi namoz va necha rakat o‘qilishi aniq bo‘lsin.",
          chapter === "farz" ? "Jamoatda bo‘lsangiz, imomga ergashishni ham niyat qiling." : "Ko‘z sajda qilinadigan joyga qaratiladi.",
          "Tana xotirjam, qomat tik holatda bo‘ladi."
        ]
      };
    }

    return {
      ...step,
      id: `${chapter}-${step.id}`,
      chapter,
      chapterLabel
    };
  });
}

const bomdodSunnatSteps = makeBomdodRakatSteps("sunnat");
const bomdodFarzSteps = makeBomdodRakatSteps("farz");

export const bomdodSteps: BomdodStep[] = [
  ...bomdodSunnatSteps,
  {
    id: "farz-iqoma",
    chapter: "farz",
    chapterLabel: "2 rakat farz",
    title: "Iqoma va farzga tayyorlanish",
    short: "Sunnatdan keyin farz namoziga alohida tayyorlaning.",
    phase: "start",
    instruction: "Ikki rakat sunnat salom bilan tugagach, Bomdodning ikki rakat farzini boshlash uchun turiladi. Erkak kishi yolg‘iz o‘qisa ham iqoma aytadi; jamoatda muazzin iqoma aytadi.",
    details: [
      "Iqoma farz namozi boshlanishidan bevosita oldin aytiladi.",
      "Jamoatda saf tekislanadi va imomga ergashiladi.",
      "Farz namozi yangi niyat va yangi takbiri tahrima bilan boshlanadi."
    ],
    reading: "Allohu akbar (4) · Ashhadu allaa ilaaha illalloh (2) · Ashhadu anna Muhammadar rosuululloh (2) · Hayya ‘alas-solah (2) · Hayya ‘alal-falaah (2) · Qod qoomatis-solah (2) · Allohu akbar (2) · Laa ilaaha illalloh (1)",
    men: "Yolg‘iz yoki jamoat bilan farz o‘qishda iqoma aytiladi. Jamoatda muazzinning iqomasini tinglab, safda turiladi.",
    women: "Ayol kishi uchun azon va iqoma aytish talab qilinmaydi; sunnatdan keyin farzga niyat qilib davom etadi.",
    tip: "Sunnat salomi — birinchi bo‘lim tugadi. Iqoma va yangi niyat — farz bo‘limi boshlandi."
  },
  ...bomdodFarzSteps,
  {
    id: "yakun-zikr",
    chapter: "yakun",
    chapterLabel: "Namozdan so‘ng",
    title: "Zikr",
    short: "Farz salomidan keyin zikr va tasbehlarni ayting.",
    phase: "finish",
    instruction: "Farz namozi salom bilan tugagach, avval «Allohumma antas-Salaam...» zikrini, so‘ng tasbehlarni ayting.",
    details: [
      "Subhanalloh 33 marta, Alhamdulillah 33 marta va Allohu akbar 33 marta aytiladi.",
      "Zikrlarni shoshmasdan va ma’nosini his qilib aytishga harakat qiling.",
      "Tasbehlardan keyin Allohning yagonaligini tasdiqlovchi kalimai tavhid aytiladi."
    ],
    arabic: "اللّٰهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ",
    reading: "Allohumma antas-Salaam va minkas-salaam. Tabaarokta yaa Zal-jalaali val-ikroom.",
    meaning: "Ey Alloh, Sen Salomsan, salomatlik Sendandir. Ey ulug‘lik va ikrom Egasi, Sen barakotli Zotsan.",
    repetitions: "33 · 33 · 33",
    tip: "Bu zikrlar namozning farz qismi emas; farz namozi ikki tomonga salom berish bilan yakunlangan bo‘ladi."
  },
  {
    id: "yakun-oyatul-kursiy",
    chapter: "yakun",
    chapterLabel: "Namozdan so‘ng",
    title: "Oyatul Kursiy",
    short: "Baqara surasining 255-oyatini to‘liq o‘qing.",
    phase: "finish",
    instruction: "Zikrlardan keyin Oyatul Kursiyni arabcha matndan yoki yoddan, shoshmasdan o‘qing.",
    details: [
      "Oyatul Kursiy — Baqara surasining 255-oyati.",
      "Lotincha o‘qilish yordamchi vosita; talaffuzni qori yoki ustozdan eshitib o‘rganing.",
      "Oyatning ma’nosini ham o‘qib, Allohning ulug‘ligi va qudratini tafakkur qiling."
    ],
    arabic: "اللّٰهُ لَا إِلٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ",
    reading: "Allohu laa ilaaha illaa huval Hayyul Qoyyuum. Laa ta’xuzuhu sinatuv va laa navm. Lahu maa fis-samaavaati va maa fil-ard. Man zallazii yashfa’u ‘indahuu illaa bi-iznih. Ya’lamu maa bayna aydiihim va maa xolfahum. Va laa yuhiituuna bi shay’im min ‘ilmihii illaa bimaa shaa’. Vasi’a kursiyyuhus-samaavaati val-ard. Va laa yauuduhuu hifzuhumaa va huval ‘Aliyyul ‘Aziim.",
    meaning: "Alloh — Undan o‘zga iloh yo‘q. U tirik va barcha mavjudotni tutib turuvchidir. Uni mudroq ham, uyqu ham olmaydi. Osmonlaru yerdagi bor narsa Unikidir. Uning iznisiz hech kim shafoat qila olmaydi. U bandalarning oldi va ortidagi narsalarni biladi. Ular esa Uning ilmidan faqat U istaganicha biladilar. Uning Kursiysi osmonlar va yerni qamrab olgan. Ularni saqlash Uni charchatmaydi. U Oliy va Buyukdir.",
    tip: "Oyatul Kursiyni Safar’ning Qur’on bo‘limidan qori ortidan tinglab, jumlama-jumla takrorlashingiz mumkin."
  },
  {
    id: "yakun-duo",
    chapter: "yakun",
    chapterLabel: "Namozdan so‘ng",
    title: "Duo",
    short: "Namozning qabul bo‘lishi va yaxshiliklar uchun duo qiling.",
    phase: "finish",
    instruction: "Oyatul Kursiydan keyin qo‘llarni ochib, Allohdan namozni qabul qilishini, mag‘firat, hidoyat va o‘zingiz istagan halol yaxshiliklarni so‘rang.",
    details: [
      "Duo arabcha bo‘lishi shart emas; o‘zingiz tushunadigan tilda ham so‘rashingiz mumkin.",
      "Avval Allohga hamd, so‘ng Payg‘ambarimizga salovat aytib, keyin istaklarni so‘rash odobdandir.",
      "Quyidagi duo namozning qabul bo‘lishini so‘rash uchun bir namunadir."
    ],
    arabic: "رَبَّنَا تَقَبَّلْ مِنَّا إِنَّكَ أَنْتَ السَّمِيعُ الْعَلِيمُ وَتُبْ عَلَيْنَا إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيمُ",
    reading: "Robbanaa taqobbal minnaa innaka antas-Samii’ul-‘Aliim. Va tub ‘alaynaa innaka antat-Tavvaabur-Rohiim.",
    meaning: "Ey Rabbimiz, bizdan qabul qil. Albatta, Sen eshituvchi va biluvchi Zotsan. Tavbamizni qabul et. Albatta, Sen tavbalarni qabul qiluvchi va mehribon Zotsan.",
    tip: "Yodlangan duodan keyin qalbingizdagi ehtiyojlarni o‘z so‘zlaringiz bilan so‘rashingiz mumkin."
  }
];

export const bomdodChapters = [
  { id: "sunnat" as const, label: "2 rakat sunnat", description: "Niyatdan salomgacha" },
  { id: "farz" as const, label: "2 rakat farz", description: "Iqomadan salomgacha" },
  { id: "yakun" as const, label: "Yakun", description: "Zikr, Oyatul Kursiy va duo" }
];

export const extraRakatGuides = [
  {
    title: "3 rakat farz — Shom",
    body: "Ikkinchi rakatdan keyin faqat Attahiyyatni o‘qib, uchinchi rakatga turiladi. Uchinchi rakatda Bismillah va Fotiha o‘qiladi, zam sura qo‘shilmaydi. Ruku va ikki sajdadan keyin oxirgi qa’da, salovat, duo va salom bilan tugaydi."
  },
  {
    title: "4 rakat farz",
    body: "Ikkinchi rakatdagi Attahiyyatdan so‘ng uchinchi rakatga turiladi. Uchinchi va to‘rtinchi rakatlarda Fotiha o‘qiladi, zam sura qo‘shilmaydi. To‘rtinchi rakat oxirida to‘liq qa’da va salom bajariladi."
  },
  {
    title: "4 rakat sunnat",
    body: "Birinchi ikki rakat odatdagi tartibda. Ikkinchi rakatda Attahiyyatdan keyin turiladi; uchinchi va to‘rtinchi rakatlarda ham Fotiha bilan zam sura o‘qiladi."
  },
  {
    title: "3 rakat vitr vojib",
    body: "Uchinchi rakatda Fotiha va zam suradan keyin qo‘llar takbir uchun ko‘tarilib yana bog‘lanadi, Qunut duosi o‘qiladi. Keyin ruku, ikki sajda, oxirgi qa’da va salom bilan tugatiladi."
  }
];

export const afterPrayer = [
  {
    title: "Salomdan so‘ng",
    reading: "Allohumma antas-Salaam va minkas-salaam. Tabaarokta yaa Zal-jalaali val-ikroom.",
    note: "Farz namozidan keyin o‘qilishi sunnat sifatida keltirilgan."
  },
  {
    title: "Tasbeh",
    reading: "Subhanalloh — 33 · Alhamdulillah — 33 · Allohu akbar — 33",
    note: "Sanashdan ko‘ra zikr ma’nosini his qilishga ham e’tibor bering."
  },
  {
    title: "Oyatul Kursiy va duo",
    reading: "Oyatul Kursiy o‘qiladi, so‘ng qo‘llar ochilib Allohdan qabul, mag‘firat va yaxshilik so‘raladi.",
    note: "Bu amallar namozning farz qismi emas, ammo maqolada savobli zikr va duolar sifatida bayon qilingan."
  }
];
