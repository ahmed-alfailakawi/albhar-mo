import { useState, useEffect, useMemo, useReducer } from "react";

const APP_NAME = "حلقة مسجد البحر";
const MAX_HALQA_DAYS = 37; // السبت أسبوعين = يُحتسب مرتين
const MAX_DAWRA_DAYS = 20;
const W = { halqa: 60, dawra: 20, exam: 15, hadith: 5 };
const C = {
  primary:"#7a1f1f", primary2:"#9b2828", gold:"#a09070",
  dark:"#1a0a0a", bg:"#faf8f5", card:"#ffffff",
  border:"#ede8e0", text:"#1a0a0a", textMid:"#5a4a3a", textLight:"#9a8a7a",
};
const F = "'Tajawal', sans-serif";
const WORK_DAYS = ["الأحد","الاثنين","الثلاثاء","الأربعاء"]; // أيام الغياب المحتسبة
const SARD_DAY = "السبت"; // يوم السرد = بونص (يُحتسب يومين)

// ══════════════════════════════════════════════════════
//  QURAN PAGE DATA — كل سورة: رقم الصفحة التي تبدأ فيها
//  المصدر: مصحف المدينة النبوية 604 صفحة
// ══════════════════════════════════════════════════════
const SURAHS = [
  {n:1,  name:"الفاتحة",      verses:7,   startPage:1},
  {n:2,  name:"البقرة",       verses:286, startPage:2},
  {n:3,  name:"آل عمران",    verses:200, startPage:50},
  {n:4,  name:"النساء",       verses:176, startPage:77},
  {n:5,  name:"المائدة",      verses:120, startPage:106},
  {n:6,  name:"الأنعام",      verses:165, startPage:128},
  {n:7,  name:"الأعراف",      verses:206, startPage:151},
  {n:8,  name:"الأنفال",      verses:75,  startPage:177},
  {n:9,  name:"التوبة",       verses:129, startPage:187},
  {n:10, name:"يونس",         verses:109, startPage:208},
  {n:11, name:"هود",          verses:123, startPage:221},
  {n:12, name:"يوسف",         verses:111, startPage:235},
  {n:13, name:"الرعد",        verses:43,  startPage:249},
  {n:14, name:"إبراهيم",      verses:52,  startPage:255},
  {n:15, name:"الحجر",        verses:99,  startPage:262},
  {n:16, name:"النحل",        verses:128, startPage:267},
  {n:17, name:"الإسراء",      verses:111, startPage:282},
  {n:18, name:"الكهف",        verses:110, startPage:293},
  {n:19, name:"مريم",         verses:98,  startPage:305},
  {n:20, name:"طه",           verses:135, startPage:312},
  {n:21, name:"الأنبياء",     verses:112, startPage:322},
  {n:22, name:"الحج",         verses:78,  startPage:332},
  {n:23, name:"المؤمنون",     verses:118, startPage:342},
  {n:24, name:"النور",        verses:64,  startPage:350},
  {n:25, name:"الفرقان",      verses:77,  startPage:359},
  {n:26, name:"الشعراء",      verses:227, startPage:367},
  {n:27, name:"النمل",        verses:93,  startPage:377},
  {n:28, name:"القصص",        verses:88,  startPage:385},
  {n:29, name:"العنكبوت",     verses:69,  startPage:396},
  {n:30, name:"الروم",        verses:60,  startPage:404},
  {n:31, name:"لقمان",        verses:34,  startPage:411},
  {n:32, name:"السجدة",       verses:30,  startPage:415},
  {n:33, name:"الأحزاب",      verses:73,  startPage:418},
  {n:34, name:"سبأ",          verses:54,  startPage:428},
  {n:35, name:"فاطر",         verses:45,  startPage:434},
  {n:36, name:"يس",           verses:83,  startPage:440},
  {n:37, name:"الصافات",      verses:182, startPage:446},
  {n:38, name:"ص",            verses:88,  startPage:453},
  {n:39, name:"الزمر",        verses:75,  startPage:458},
  {n:40, name:"غافر",         verses:85,  startPage:467},
  {n:41, name:"فصلت",         verses:54,  startPage:477},
  {n:42, name:"الشورى",       verses:53,  startPage:483},
  {n:43, name:"الزخرف",       verses:89,  startPage:489},
  {n:44, name:"الدخان",       verses:59,  startPage:496},
  {n:45, name:"الجاثية",      verses:37,  startPage:499},
  {n:46, name:"الأحقاف",      verses:35,  startPage:502},
  {n:47, name:"محمد",         verses:38,  startPage:507},
  {n:48, name:"الفتح",        verses:29,  startPage:511},
  {n:49, name:"الحجرات",      verses:18,  startPage:515},
  {n:50, name:"ق",            verses:45,  startPage:518},
  {n:51, name:"الذاريات",     verses:60,  startPage:520},
  {n:52, name:"الطور",        verses:49,  startPage:523},
  {n:53, name:"النجم",        verses:62,  startPage:526},
  {n:54, name:"القمر",        verses:55,  startPage:528},
  {n:55, name:"الرحمن",       verses:78,  startPage:531},
  {n:56, name:"الواقعة",      verses:96,  startPage:534},
  {n:57, name:"الحديد",       verses:29,  startPage:537},
  {n:58, name:"المجادلة",     verses:22,  startPage:542},
  {n:59, name:"الحشر",        verses:24,  startPage:545},
  {n:60, name:"الممتحنة",     verses:13,  startPage:549},
  {n:61, name:"الصف",         verses:14,  startPage:551},
  {n:62, name:"الجمعة",       verses:11,  startPage:553},
  {n:63, name:"المنافقون",    verses:11,  startPage:554},
  {n:64, name:"التغابن",      verses:18,  startPage:556},
  {n:65, name:"الطلاق",       verses:12,  startPage:558},
  {n:66, name:"التحريم",      verses:12,  startPage:560},
  {n:67, name:"الملك",        verses:30,  startPage:562},
  {n:68, name:"القلم",        verses:52,  startPage:564},
  {n:69, name:"الحاقة",       verses:52,  startPage:566},
  {n:70, name:"المعارج",      verses:44,  startPage:568},
  {n:71, name:"نوح",          verses:28,  startPage:570},
  {n:72, name:"الجن",         verses:28,  startPage:572},
  {n:73, name:"المزمل",       verses:20,  startPage:574},
  {n:74, name:"المدثر",       verses:56,  startPage:575},
  {n:75, name:"القيامة",      verses:40,  startPage:577},
  {n:76, name:"الإنسان",      verses:31,  startPage:578},
  {n:77, name:"المرسلات",     verses:50,  startPage:580},
  {n:78, name:"النبأ",        verses:40,  startPage:582},
  {n:79, name:"النازعات",     verses:46,  startPage:583},
  {n:80, name:"عبس",          verses:42,  startPage:585},
  {n:81, name:"التكوير",      verses:29,  startPage:586},
  {n:82, name:"الانفطار",     verses:19,  startPage:587},
  {n:83, name:"المطففين",     verses:36,  startPage:587},
  {n:84, name:"الانشقاق",     verses:25,  startPage:589},
  {n:85, name:"البروج",       verses:22,  startPage:590},
  {n:86, name:"الطارق",       verses:17,  startPage:591},
  {n:87, name:"الأعلى",       verses:19,  startPage:591},
  {n:88, name:"الغاشية",      verses:26,  startPage:592},
  {n:89, name:"الفجر",        verses:30,  startPage:593},
  {n:90, name:"البلد",        verses:20,  startPage:594},
  {n:91, name:"الشمس",        verses:15,  startPage:595},
  {n:92, name:"الليل",        verses:21,  startPage:595},
  {n:93, name:"الضحى",        verses:11,  startPage:596},
  {n:94, name:"الشرح",        verses:8,   startPage:596},
  {n:95, name:"التين",        verses:8,   startPage:597},
  {n:96, name:"العلق",        verses:19,  startPage:597},
  {n:97, name:"القدر",        verses:5,   startPage:598},
  {n:98, name:"البينة",       verses:8,   startPage:598},
  {n:99, name:"الزلزلة",      verses:8,   startPage:599},
  {n:100,name:"العاديات",     verses:11,  startPage:599},
  {n:101,name:"القارعة",      verses:11,  startPage:600},
  {n:102,name:"التكاثر",      verses:8,   startPage:600},
  {n:103,name:"العصر",        verses:3,   startPage:601},
  {n:104,name:"الهمزة",       verses:9,   startPage:601},
  {n:105,name:"الفيل",        verses:5,   startPage:601},
  {n:106,name:"قريش",         verses:4,   startPage:602},
  {n:107,name:"الماعون",      verses:7,   startPage:602},
  {n:108,name:"الكوثر",       verses:3,   startPage:602},
  {n:109,name:"الكافرون",     verses:6,   startPage:603},
  {n:110,name:"النصر",        verses:3,   startPage:603},
  {n:111,name:"المسد",        verses:5,   startPage:603},
  {n:112,name:"الإخلاص",      verses:4,   startPage:604},
  {n:113,name:"الفلق",        verses:5,   startPage:604},
  {n:114,name:"الناس",        verses:6,   startPage:604},
];


// بيانات كل صفحة في المصحف: {surahN, verseN, surahName}
const PAGE_DATA = {
  1:{s:1,v:1}, 2:{s:1,v:1}, 3:{s:2,v:1}, 4:{s:2,v:6}, 5:{s:2,v:25},
  6:{s:2,v:30}, 7:{s:2,v:38}, 8:{s:2,v:49}, 9:{s:2,v:58}, 10:{s:2,v:62},
  11:{s:2,v:70}, 12:{s:2,v:77}, 13:{s:2,v:84}, 14:{s:2,v:91}, 15:{s:2,v:97},
  16:{s:2,v:104}, 17:{s:2,v:110}, 18:{s:2,v:116}, 19:{s:2,v:122}, 20:{s:2,v:127},
  21:{s:2,v:135}, 22:{s:2,v:142}, 23:{s:2,v:148}, 24:{s:2,v:154}, 25:{s:2,v:163},
  26:{s:2,v:168}, 27:{s:2,v:174}, 28:{s:2,v:182}, 29:{s:2,v:188}, 30:{s:2,v:195},
  31:{s:2,v:203}, 32:{s:2,v:211}, 33:{s:2,v:219}, 34:{s:2,v:228}, 35:{s:2,v:235},
  36:{s:2,v:243}, 37:{s:2,v:249}, 38:{s:2,v:255}, 39:{s:2,v:260}, 40:{s:2,v:268},
  41:{s:2,v:274}, 42:{s:2,v:282}, 43:{s:2,v:286}, 44:{s:3,v:1}, 45:{s:3,v:10},
  46:{s:3,v:16}, 47:{s:3,v:22}, 48:{s:3,v:30}, 49:{s:3,v:39}, 50:{s:3,v:47},
  51:{s:3,v:54}, 52:{s:3,v:62}, 53:{s:3,v:71}, 54:{s:3,v:79}, 55:{s:3,v:87},
  56:{s:3,v:93}, 57:{s:3,v:102}, 58:{s:3,v:111}, 59:{s:3,v:121}, 60:{s:3,v:130},
  61:{s:3,v:140}, 62:{s:3,v:150}, 63:{s:3,v:158}, 64:{s:3,v:166}, 65:{s:3,v:174},
  66:{s:3,v:181}, 67:{s:3,v:189}, 68:{s:3,v:197}, 69:{s:4,v:1}, 70:{s:4,v:7},
  71:{s:4,v:12}, 72:{s:4,v:20}, 73:{s:4,v:27}, 74:{s:4,v:34}, 75:{s:4,v:41},
  76:{s:4,v:49}, 77:{s:4,v:57}, 78:{s:4,v:62}, 79:{s:4,v:70}, 80:{s:4,v:78},
  81:{s:4,v:86}, 82:{s:4,v:94}, 83:{s:4,v:102}, 84:{s:4,v:111}, 85:{s:4,v:119},
  86:{s:4,v:128}, 87:{s:4,v:135}, 88:{s:4,v:141}, 89:{s:4,v:148}, 90:{s:4,v:155},
  91:{s:4,v:163}, 92:{s:4,v:170}, 93:{s:4,v:176}, 94:{s:5,v:1}, 95:{s:5,v:7},
  96:{s:5,v:13}, 97:{s:5,v:19}, 98:{s:5,v:25}, 99:{s:5,v:32}, 100:{s:5,v:38},
  101:{s:5,v:44}, 102:{s:5,v:51}, 103:{s:5,v:58}, 104:{s:5,v:65}, 105:{s:5,v:72},
  106:{s:5,v:80}, 107:{s:5,v:88}, 108:{s:5,v:96}, 109:{s:5,v:104}, 110:{s:5,v:112},
  111:{s:5,v:120}, 112:{s:6,v:1}, 113:{s:6,v:9}, 114:{s:6,v:19}, 115:{s:6,v:29},
  116:{s:6,v:39}, 117:{s:6,v:46}, 118:{s:6,v:57}, 119:{s:6,v:64}, 120:{s:6,v:74},
  121:{s:6,v:82}, 122:{s:6,v:92}, 123:{s:6,v:100}, 124:{s:6,v:111}, 125:{s:6,v:121},
  126:{s:6,v:131}, 127:{s:6,v:140}, 128:{s:6,v:147}, 129:{s:6,v:156}, 130:{s:6,v:165},
  131:{s:7,v:1}, 132:{s:7,v:9}, 133:{s:7,v:19}, 134:{s:7,v:29}, 135:{s:7,v:38},
  136:{s:7,v:47}, 137:{s:7,v:57}, 138:{s:7,v:66}, 139:{s:7,v:74}, 140:{s:7,v:83},
  141:{s:7,v:92}, 142:{s:7,v:101}, 143:{s:7,v:111}, 144:{s:7,v:122}, 145:{s:7,v:131},
  146:{s:7,v:140}, 147:{s:7,v:150}, 148:{s:7,v:160}, 149:{s:7,v:167}, 150:{s:7,v:177},
  151:{s:7,v:188}, 152:{s:7,v:196}, 153:{s:8,v:1}, 154:{s:8,v:9}, 155:{s:8,v:17},
  156:{s:8,v:25}, 157:{s:8,v:34}, 158:{s:8,v:41}, 159:{s:8,v:50}, 160:{s:8,v:60},
  161:{s:8,v:68}, 162:{s:8,v:75}, 163:{s:9,v:1}, 164:{s:9,v:8}, 165:{s:9,v:16},
  166:{s:9,v:24}, 167:{s:9,v:31}, 168:{s:9,v:38}, 169:{s:9,v:47}, 170:{s:9,v:55},
  171:{s:9,v:62}, 172:{s:9,v:70}, 173:{s:9,v:78}, 174:{s:9,v:85}, 175:{s:9,v:93},
  176:{s:9,v:100}, 177:{s:9,v:107}, 178:{s:9,v:115}, 179:{s:9,v:122}, 180:{s:9,v:129},
  181:{s:10,v:1}, 182:{s:10,v:8}, 183:{s:10,v:16}, 184:{s:10,v:24}, 185:{s:10,v:34},
  186:{s:10,v:44}, 187:{s:10,v:53}, 188:{s:10,v:63}, 189:{s:10,v:71}, 190:{s:10,v:80},
  191:{s:10,v:90}, 192:{s:10,v:101}, 193:{s:11,v:1}, 194:{s:11,v:7}, 195:{s:11,v:14},
  196:{s:11,v:21}, 197:{s:11,v:30}, 198:{s:11,v:39}, 199:{s:11,v:47}, 200:{s:11,v:57},
  201:{s:11,v:66}, 202:{s:11,v:75}, 203:{s:11,v:84}, 204:{s:11,v:93}, 205:{s:11,v:100},
  206:{s:11,v:108}, 207:{s:11,v:116}, 208:{s:12,v:1}, 209:{s:12,v:8}, 210:{s:12,v:16},
  211:{s:12,v:23}, 212:{s:12,v:31}, 213:{s:12,v:40}, 214:{s:12,v:50}, 215:{s:12,v:58},
  216:{s:12,v:67}, 217:{s:12,v:76}, 218:{s:12,v:85}, 219:{s:12,v:94}, 220:{s:12,v:104},
  221:{s:13,v:1}, 222:{s:13,v:7}, 223:{s:13,v:16}, 224:{s:13,v:24}, 225:{s:13,v:33},
  226:{s:13,v:38}, 227:{s:14,v:1}, 228:{s:14,v:8}, 229:{s:14,v:17}, 230:{s:14,v:25},
  231:{s:14,v:35}, 232:{s:14,v:44}, 233:{s:15,v:1}, 234:{s:15,v:18}, 235:{s:15,v:35},
  236:{s:15,v:53}, 237:{s:15,v:71}, 238:{s:15,v:86}, 239:{s:16,v:1}, 240:{s:16,v:10},
  241:{s:16,v:18}, 242:{s:16,v:28}, 243:{s:16,v:38}, 244:{s:16,v:48}, 245:{s:16,v:58},
  246:{s:16,v:66}, 247:{s:16,v:75}, 248:{s:16,v:84}, 249:{s:16,v:91}, 250:{s:16,v:100},
  251:{s:16,v:108}, 252:{s:16,v:116}, 253:{s:16,v:124}, 254:{s:17,v:1}, 255:{s:17,v:10},
  256:{s:17,v:20}, 257:{s:17,v:30}, 258:{s:17,v:41}, 259:{s:17,v:51}, 260:{s:17,v:61},
  261:{s:17,v:72}, 262:{s:17,v:82}, 263:{s:17,v:93}, 264:{s:17,v:103}, 265:{s:18,v:1},
  266:{s:18,v:9}, 267:{s:18,v:17}, 268:{s:18,v:26}, 269:{s:18,v:35}, 270:{s:18,v:44},
  271:{s:18,v:53}, 272:{s:18,v:62}, 273:{s:18,v:71}, 274:{s:18,v:80}, 275:{s:18,v:89},
  276:{s:18,v:98}, 277:{s:18,v:106}, 278:{s:19,v:1}, 279:{s:19,v:13}, 280:{s:19,v:26},
  281:{s:19,v:39}, 282:{s:19,v:53}, 283:{s:19,v:65}, 284:{s:19,v:77}, 285:{s:19,v:90},
  286:{s:20,v:1}, 287:{s:20,v:16}, 288:{s:20,v:30}, 289:{s:20,v:46}, 290:{s:20,v:61},
  291:{s:20,v:76}, 292:{s:20,v:92}, 293:{s:20,v:106}, 294:{s:20,v:121}, 295:{s:21,v:1},
  296:{s:21,v:11}, 297:{s:21,v:25}, 298:{s:21,v:38}, 299:{s:21,v:51}, 300:{s:21,v:65},
  301:{s:21,v:79}, 302:{s:21,v:91}, 303:{s:22,v:1}, 304:{s:22,v:11}, 305:{s:22,v:21},
  306:{s:22,v:31}, 307:{s:22,v:41}, 308:{s:22,v:52}, 309:{s:22,v:62}, 310:{s:22,v:72},
  311:{s:23,v:1}, 312:{s:23,v:12}, 313:{s:23,v:23}, 314:{s:23,v:36}, 315:{s:23,v:51},
  316:{s:23,v:62}, 317:{s:23,v:75}, 318:{s:23,v:90}, 319:{s:23,v:103}, 320:{s:23,v:115},
  321:{s:24,v:1}, 322:{s:24,v:12}, 323:{s:24,v:22}, 324:{s:24,v:32}, 325:{s:24,v:41},
  326:{s:24,v:51}, 327:{s:24,v:59}, 328:{s:25,v:1}, 329:{s:25,v:11}, 330:{s:25,v:22},
  331:{s:25,v:33}, 332:{s:25,v:45}, 333:{s:25,v:57}, 334:{s:25,v:68}, 335:{s:26,v:1},
  336:{s:26,v:21}, 337:{s:26,v:42}, 338:{s:26,v:62}, 339:{s:26,v:84}, 340:{s:26,v:106},
  341:{s:26,v:128}, 342:{s:26,v:151}, 343:{s:26,v:174}, 344:{s:26,v:197}, 345:{s:26,v:219},
  346:{s:27,v:1}, 347:{s:27,v:14}, 348:{s:27,v:24}, 349:{s:27,v:36}, 350:{s:27,v:47},
  351:{s:27,v:60}, 352:{s:27,v:72}, 353:{s:27,v:83}, 354:{s:28,v:1}, 355:{s:28,v:12},
  356:{s:28,v:22}, 357:{s:28,v:33}, 358:{s:28,v:44}, 359:{s:28,v:56}, 360:{s:28,v:67},
  361:{s:28,v:77}, 362:{s:29,v:1}, 363:{s:29,v:10}, 364:{s:29,v:20}, 365:{s:29,v:31},
  366:{s:29,v:42}, 367:{s:29,v:52}, 368:{s:29,v:64}, 369:{s:30,v:1}, 370:{s:30,v:12},
  371:{s:30,v:22}, 372:{s:30,v:33}, 373:{s:30,v:44}, 374:{s:30,v:54}, 375:{s:31,v:1},
  376:{s:31,v:13}, 377:{s:31,v:22}, 378:{s:32,v:1}, 379:{s:32,v:12}, 380:{s:32,v:23},
  381:{s:33,v:1}, 382:{s:33,v:10}, 383:{s:33,v:18}, 384:{s:33,v:26}, 385:{s:33,v:35},
  386:{s:33,v:43}, 387:{s:33,v:51}, 388:{s:33,v:60}, 389:{s:34,v:1}, 390:{s:34,v:10},
  391:{s:34,v:20}, 392:{s:34,v:31}, 393:{s:34,v:41}, 394:{s:34,v:51}, 395:{s:35,v:1},
  396:{s:35,v:9}, 397:{s:35,v:19}, 398:{s:35,v:30}, 399:{s:35,v:41}, 400:{s:36,v:1},
  401:{s:36,v:14}, 402:{s:36,v:28}, 403:{s:36,v:41}, 404:{s:36,v:55}, 405:{s:36,v:69},
  406:{s:37,v:1}, 407:{s:37,v:23}, 408:{s:37,v:52}, 409:{s:37,v:79}, 410:{s:37,v:103},
  411:{s:37,v:127}, 412:{s:37,v:155}, 413:{s:38,v:1}, 414:{s:38,v:16}, 415:{s:38,v:32},
  416:{s:38,v:50}, 417:{s:38,v:67}, 418:{s:38,v:83}, 419:{s:39,v:1}, 420:{s:39,v:11},
  421:{s:39,v:22}, 422:{s:39,v:32}, 423:{s:39,v:43}, 424:{s:39,v:53}, 425:{s:39,v:64},
  426:{s:39,v:74}, 427:{s:40,v:1}, 428:{s:40,v:12}, 429:{s:40,v:22}, 430:{s:40,v:33},
  431:{s:40,v:44}, 432:{s:40,v:55}, 433:{s:40,v:66}, 434:{s:40,v:78}, 435:{s:41,v:1},
  436:{s:41,v:12}, 437:{s:41,v:22}, 438:{s:41,v:31}, 439:{s:41,v:42}, 440:{s:42,v:1},
  441:{s:42,v:11}, 442:{s:42,v:21}, 443:{s:42,v:32}, 444:{s:42,v:43}, 445:{s:43,v:1},
  446:{s:43,v:14}, 447:{s:43,v:24}, 448:{s:43,v:38}, 449:{s:43,v:51}, 450:{s:43,v:63},
  451:{s:43,v:76}, 452:{s:44,v:1}, 453:{s:44,v:17}, 454:{s:44,v:36}, 455:{s:45,v:1},
  456:{s:45,v:12}, 457:{s:45,v:23}, 458:{s:46,v:1}, 459:{s:46,v:12}, 460:{s:46,v:22},
  461:{s:47,v:1}, 462:{s:47,v:12}, 463:{s:47,v:23}, 464:{s:47,v:34}, 465:{s:48,v:1},
  466:{s:48,v:11}, 467:{s:48,v:22}, 468:{s:49,v:1}, 469:{s:49,v:11}, 470:{s:50,v:1},
  471:{s:50,v:12}, 472:{s:50,v:27}, 473:{s:50,v:38}, 474:{s:51,v:1}, 475:{s:51,v:20},
  476:{s:51,v:39}, 477:{s:51,v:55}, 478:{s:52,v:1}, 479:{s:52,v:22}, 480:{s:52,v:41},
  481:{s:53,v:1}, 482:{s:53,v:26}, 483:{s:53,v:53}, 484:{s:54,v:1}, 485:{s:54,v:21},
  486:{s:54,v:44}, 487:{s:55,v:1}, 488:{s:55,v:26}, 489:{s:55,v:53}, 490:{s:56,v:1},
  491:{s:56,v:27}, 492:{s:56,v:57}, 493:{s:56,v:80}, 494:{s:57,v:1}, 495:{s:57,v:13},
  496:{s:57,v:24}, 497:{s:58,v:1}, 498:{s:58,v:8}, 499:{s:58,v:14}, 500:{s:59,v:1},
  501:{s:59,v:10}, 502:{s:59,v:18}, 503:{s:60,v:1}, 504:{s:60,v:8}, 505:{s:61,v:1},
  506:{s:62,v:1}, 507:{s:63,v:1}, 508:{s:64,v:1}, 509:{s:65,v:1}, 510:{s:65,v:8},
  511:{s:66,v:1}, 512:{s:67,v:1}, 513:{s:67,v:15}, 514:{s:67,v:27}, 515:{s:68,v:1},
  516:{s:68,v:18}, 517:{s:68,v:35}, 518:{s:68,v:52}, 519:{s:69,v:1}, 520:{s:69,v:19},
  521:{s:69,v:37}, 522:{s:70,v:1}, 523:{s:70,v:19}, 524:{s:70,v:37}, 525:{s:71,v:1},
  526:{s:71,v:17}, 527:{s:72,v:1}, 528:{s:72,v:17}, 529:{s:73,v:1}, 530:{s:74,v:1},
  531:{s:74,v:32}, 532:{s:75,v:1}, 533:{s:76,v:1}, 534:{s:76,v:22}, 535:{s:77,v:1},
  536:{s:77,v:36}, 537:{s:78,v:1}, 538:{s:78,v:21}, 539:{s:79,v:1}, 540:{s:79,v:27},
  541:{s:80,v:1}, 542:{s:81,v:1}, 543:{s:82,v:1}, 544:{s:83,v:1}, 545:{s:83,v:19},
  546:{s:84,v:1}, 547:{s:85,v:1}, 548:{s:86,v:1}, 549:{s:87,v:1}, 550:{s:88,v:1},
  551:{s:89,v:1}, 552:{s:89,v:22}, 553:{s:90,v:1}, 554:{s:91,v:1}, 555:{s:92,v:1},
  556:{s:93,v:1}, 557:{s:94,v:1}, 558:{s:95,v:1}, 559:{s:96,v:1}, 560:{s:96,v:11},
  561:{s:97,v:1}, 562:{s:98,v:1}, 563:{s:98,v:6}, 564:{s:99,v:1}, 565:{s:100,v:1},
  566:{s:101,v:1}, 567:{s:102,v:1}, 568:{s:103,v:1}, 569:{s:104,v:1}, 570:{s:105,v:1},
  571:{s:106,v:1}, 572:{s:107,v:1}, 573:{s:108,v:1}, 574:{s:109,v:1}, 575:{s:110,v:1},
  576:{s:111,v:1}, 577:{s:112,v:1}, 578:{s:113,v:1}, 579:{s:114,v:1},
  580:{s:114,v:1}, 581:{s:114,v:1}, 582:{s:78,v:1}, 583:{s:79,v:1}, 584:{s:80,v:1},
  585:{s:81,v:1}, 586:{s:82,v:1}, 587:{s:83,v:1}, 588:{s:84,v:1}, 589:{s:85,v:1},
  590:{s:86,v:1}, 591:{s:87,v:1}, 592:{s:88,v:1}, 593:{s:89,v:1}, 594:{s:90,v:1},
  595:{s:91,v:1}, 596:{s:93,v:1}, 597:{s:95,v:1}, 598:{s:97,v:1}, 599:{s:99,v:1},
  600:{s:101,v:1}, 601:{s:103,v:1}, 602:{s:106,v:1}, 603:{s:109,v:1}, 604:{s:112,v:1},
};

function pageInfo(page){
  const p=PAGE_DATA[page]||PAGE_DATA[Math.min(604,Math.max(1,page))];
  const s=SURAHS.find(x=>x.n===p.s);
  return{surahN:p.s,verse:p.v,surahName:s?.name||""};
}

// حساب الصفحة التقريبية لآية معينة
function getPageOfVerse(surahN, verseN) {
  const surah = SURAHS.find(s => s.n === surahN);
  if (!surah) return 1;
  const nextSurah = SURAHS.find(s => s.n === surahN + 1);
  const totalPages = nextSurah ? nextSurah.startPage - surah.startPage : (604 - surah.startPage + 1);
  const pageOffset = Math.floor(((verseN - 1) / surah.verses) * totalPages);
  return surah.startPage + pageOffset;
}

// حساب عدد الأوجه (الصفحات) بين موضعين
function calcWujuhBetween(fromSurah, fromVerse, toSurah, toVerse) {
  const fromPage = getPageOfVerse(fromSurah, fromVerse);
  const toPage = getPageOfVerse(toSurah, toVerse);
  return Math.max(1, toPage - fromPage + 1);
}

// تحويل صفحة إلى جزء وحزب
function pageToJuzHizb(page) {
  // كل جزء = 20 صفحة تقريباً (604/30 ≈ 20.13)
  // كل حزب = 10 صفحات تقريباً (604/60 ≈ 10.07)
  const juz  = Math.min(30, Math.max(1, Math.floor((page - 1) / 20) + 1));
  const hizb = Math.min(60, Math.max(1, Math.floor((page - 1) / 10) + 1));
  return { juz, hizb };
}

// ── Helpers ──
function todayStr(){return new Date().toISOString().split("T")[0];}
function nowStr(){return new Date().toISOString();}
function fmtDateMiladi(iso){
  if(!iso)return"—";
  try{
    const d=new Date(iso);
    return d.toLocaleDateString("ar-SA",{calendar:"gregory",year:"numeric",month:"long",day:"numeric"});
  }catch{return iso;}
}
function fmtTime(iso){if(!iso)return"";try{return new Date(iso).toLocaleTimeString("ar-SA",{hour:"2-digit",minute:"2-digit"});}catch{return"";}}
function within24h(iso){return iso&&(Date.now()-new Date(iso).getTime())<86400000;}
function scoreColor(s){return s>=80?"#16a34a":s>=60?"#d97706":"#dc2626";}
function rnd(n){return Math.round(n*10)/10;}

function getDayName(dateStr){
  const d=new Date(dateStr);
  const dow=d.getDay();
  return dow===6?"السبت":dow===0?"الأحد":dow===1?"الاثنين":dow===2?"الثلاثاء":dow===3?"الأربعاء":dow===4?"الخميس":"الجمعة";
}

// ── Score Engine ──
// يوم السرد (السبت) = يُحتسب يومين من أيام الحضور
// الغياب يُحتسب فقط من الأحد إلى الأربعاء
function calcScore(records=[], examScore=0, dawraAttDays=0){
  // يوم السرد (السبت): حضوره = نقطتان، غيابه = لا يُحتسب نهائياً (كالجمعة)
  // أيام الحلقة (الأحد-الأربعاء): حضور وغياب طبيعي
  const halqaPoints = records.reduce((s,r)=>{
    if(r.attendance==="حاضر"){
      return s + (r.day===SARD_DAY ? 2 : 1);
    }
    return s; // غياب يوم السرد لا يُخصم
  },0);
  const halqaPct = Math.min(100,(halqaPoints/MAX_HALQA_DAYS)*100);
  const dawraPct = Math.min(100,(dawraAttDays/MAX_DAWRA_DAYS)*100);
  const examPct  = Math.min(100, examScore||0);
  const attendedDays = records.filter(r=>r.attendance==="حاضر").length;
  const hadithDays   = records.filter(r=>r.hadith?.trim()).length;
  const hadithPct    = attendedDays ? Math.min(100,(hadithDays/attendedDays)*100) : 0;
  const total = halqaPct*(W.halqa/100)+dawraPct*(W.dawra/100)+examPct*(W.exam/100)+hadithPct*(W.hadith/100);
  const sardPresent  = records.filter(r=>r.attendance==="حاضر"&&r.day===SARD_DAY).length;
  const regularPresent=records.filter(r=>r.attendance==="حاضر"&&r.day!==SARD_DAY).length;
  // غياب يُحتسب فقط من الأحد إلى الأربعاء
  const absentWorkDays=records.filter(r=>r.attendance==="غائب"&&WORK_DAYS.includes(r.day)).length;
  const totalWujuhSard=rnd(records.filter(r=>r.day===SARD_DAY&&r.attendance==="حاضر").reduce((s,r)=>(r.entries||[]).reduce((ss,e)=>ss+(e.wujuh||0),0)+s,0));
  return{
    halqa:Math.round(halqaPct), dawra:Math.round(dawraPct),
    exam:Math.round(examPct), hadith:Math.round(hadithPct),
    total:Math.round(total), halqaPoints, sardPresent, regularPresent,
    absentWorkDays, dawraAttDays, totalWujuhSard
  };
}

function calcTotalWujuh(records=[],type){
  return rnd(records.reduce((s,r)=>(r.entries||[]).filter(e=>!type||e.type===type).reduce((ss,e)=>ss+(e.wujuh||0),0)+s,0));
}
function getLastStop(records=[]){
  const all=[];
  records.forEach(r=>(r.entries||[]).forEach(e=>{if(e.toSurah)all.push({surahN:e.toSurah,verse:e.toVerse,date:r.date});}));
  all.sort((a,b)=>new Date(b.date)-new Date(a.date));
  if(!all[0])return null;
  const s=SURAHS.find(x=>x.n===all[0].surahN);
  return{label:`${s?.name||""} — آية ${all[0].verse}`,date:all[0].date};
}
function filterByPeriod(records=[],period){
  const now=new Date();
  return records.filter(r=>{
    const d=new Date(r.date);
    if(period==="يومي")return d.toDateString()===now.toDateString();
    if(period==="أسبوعي"){const w=new Date(now);w.setDate(now.getDate()-7);return d>=w;}
    if(period==="شهري"){const m=new Date(now);m.setMonth(now.getMonth()-1);return d>=m;}
    return true;
  });
}

// ── Generate demo data ──
function genRecords(sid, sheikhId, courseId, attRate){
  const recs=[];
  const start=new Date("2026-02-01"), end=new Date("2026-03-31");
  let sN=Math.floor(Math.random()*30)+1, vN=1;
  let recSN=Math.max(1,sN-5), recVN=1;
  for(let d=new Date(start);d<=end;d.setDate(d.getDate()+1)){
    const dow=d.getDay();
    if(dow===4||dow===5)continue; // skip Thu/Fri
    const dayName=dow===6?"السبت":dow===0?"الأحد":dow===1?"الاثنين":dow===2?"الثلاثاء":"الأربعاء";
    const dateStr=d.toISOString().split("T")[0];
    const attended=Math.random()<attRate;
    const entries=[];
    if(attended){
      // حفظ جديد
      const curS=SURAHS[sN-1]||SURAHS[0];
      const toV=Math.min(vN+Math.floor(Math.random()*8)+3,curS.verses);
      const wujuh=calcWujuhBetween(sN,vN,sN,toV);
      entries.push({type:"حفظ جديد",fromSurah:sN,fromVerse:vN,toSurah:sN,toVerse:toV,wujuh});
      vN=toV+1;
      if(vN>curS.verses&&sN<114){sN++;vN=1;}
      // مراجعة أحياناً
      if(Math.random()<0.5&&recSN>=1){
        const recS=SURAHS[recSN-1]||SURAHS[0];
        const toRecV=Math.min(recVN+5,recS.verses);
        const wM=calcWujuhBetween(recSN,recVN,recSN,toRecV);
        entries.push({type:"مراجعة",fromSurah:recSN,fromVerse:recVN,toSurah:recSN,toVerse:toRecV,wujuh:wM});
        recVN=toRecV+1;
        if(recVN>recS.verses&&recSN<sN){recSN++;recVN=1;}
      }
    }
    recs.push({
      id:`${sid}_${dateStr}`,date:dateStr,day:dayName,sheikhId,
      attendance:attended?"حاضر":"غائب",
      attendanceTime:attended?`${dateStr}T0${7+Math.floor(Math.random()*2)}:${String(Math.floor(Math.random()*30)).padStart(2,"0")}:00.000Z`:null,
      entries,hadith:attended&&Math.random()<0.33?"حديث النية":"",
      notes:"",courseId,lastEdit:nowStr(),lastEditBy:sheikhId
    });
  }
  return recs;
}

const SHEIKHS0=[
  {id:"sh1",name:"الشيخ أحمد الغامدي",  password:"1234"},
  {id:"sh2",name:"الشيخ محمد العمري",    password:"5678"},
  {id:"sh3",name:"الشيخ خالد الزهراني", password:"4321"},
];
const STUDENTS0=[
  {id:"st1", name:"عبدالله أحمد الغامدي",   sheikhId:"sh1",type:"حفظ",goal:"حفظ القرآن كاملاً"},
  {id:"st2", name:"عمر سالم المطيري",        sheikhId:"sh1",type:"حفظ",goal:"حفظ النصف الأول"},
  {id:"st3", name:"يوسف محمد الشهري",       sheikhId:"sh1",type:"حفظ",goal:"حفظ جزء عم"},
  {id:"st4", name:"إبراهيم خالد العتيبي",    sheikhId:"sh1",type:"حفظ",goal:"حفظ القرآن كاملاً"},
  {id:"st5", name:"فهد عبدالرحمن الدوسري",  sheikhId:"sh1",type:"حفظ",goal:"حفظ جزء تبارك"},
  {id:"st6", name:"سلطان ناصر القحطاني",    sheikhId:"sh2",type:"حفظ",goal:"حفظ النصف الثاني"},
  {id:"st7", name:"محمد فهد الحارثي",       sheikhId:"sh2",type:"حفظ",goal:"حفظ جزء عم"},
  {id:"st8", name:"عبدالعزيز سعد البقمي",   sheikhId:"sh2",type:"حفظ",goal:"إجازة وسند"},
  {id:"st9", name:"تركي وليد السبيعي",      sheikhId:"sh2",type:"إجازة وسند",goal:"إجازة وسند"},
  {id:"st10",name:"راشد منصور الشمري",      sheikhId:"sh2",type:"حفظ",goal:"حفظ جزء عم"},
  {id:"st11",name:"بندر علي الزهراني",      sheikhId:"sh3",type:"حفظ",goal:"حفظ القرآن كاملاً"},
  {id:"st12",name:"ماجد حمد العنزي",        sheikhId:"sh3",type:"حفظ",goal:"حفظ النصف الأول"},
  {id:"st13",name:"سعد طلال الرشيدي",      sheikhId:"sh3",type:"حفظ",goal:"حفظ جزء عم"},
  {id:"st14",name:"وليد إبراهيم الجهني",    sheikhId:"sh3",type:"إجازة وسند",goal:"إجازة وسند"},
  {id:"st15",name:"خالد سلمان المالكي",     sheikhId:"sh3",type:"حفظ",goal:"حفظ القرآن كاملاً"},
  {id:"st16",name:"أحمد عمر الغامدي",       sheikhId:"sh1",type:"حفظ",goal:"حفظ جزء عم"},
  {id:"st17",name:"عبدالرحمن فيصل العسيري", sheikhId:"sh1",type:"حفظ",goal:"حفظ النصف الثاني"},
  {id:"st18",name:"نواف عبدالله القرني",    sheikhId:"sh2",type:"حفظ",goal:"حفظ جزء عم"},
  {id:"st19",name:"حمد محمد الثقفي",        sheikhId:"sh2",type:"حفظ",goal:"حفظ القرآن كاملاً"},
  {id:"st20",name:"صالح عبدالعزيز البريكي", sheikhId:"sh3",type:"حفظ",goal:"حفظ جزء عم"},
  {id:"st21",name:"فيصل ناصر الحربي",       sheikhId:"sh3",type:"إجازة وسند",goal:"إجازة وسند"},
  {id:"st22",name:"طلال سعد المقرن",        sheikhId:"sh3",type:"حفظ",goal:"حفظ النصف الأول"},
];
const COURSES0=[
  {id:"c1",name:"الدورة الرمضانية 2025",start:"2025-03-01",end:"2025-03-30",active:false,archived:true},
  {id:"c2",name:"الدورة الصيفية 2025",  start:"2025-06-15",end:"2025-08-15",active:false,archived:true},
  {id:"c3",name:"الدورة الشتوية 2026",  start:"2026-02-01",end:"2026-03-31",active:true, archived:false},
];
const attR=[.95,.82,.75,.90,.60,.88,.70,.95,.85,.78,.92,.65,.80,.88,.73,.91,.55,.87,.79,.94,.68,.83];
const examS=[92,78,65,88,55,82,70,95,80,72,90,60,75,85,68,88,50,83,76,91,64,79];
const dawraD=[19,16,13,18,10,17,14,20,16,15,19,11,16,17,13,18,9,17,15,20,12,17];
const RECORDS0={}, EXAM0={}, DAWRA0={};
STUDENTS0.forEach((st,i)=>{RECORDS0[st.id]=genRecords(st.id,st.sheikhId,"c3",attR[i]||0.8);EXAM0[st.id]=examS[i]||70;DAWRA0[st.id]=dawraD[i]||15;});

// Archive
const archR=[.90,.75,.85,.92,.65,.80,.72,.88,.78,.70,.85,.60,.78,.82,.69,.87,.52,.80,.74,.88,.62,.77];
const archE=[85,72,80,90,58,78,65,92,75,68,88,55,72,80,64,85,48,79,71,88,60,74];
const archD=[18,14,16,19,11,16,13,20,15,13,18,10,15,17,12,17,9,16,14,19,11,16];
const ARCH_REC={},ARCH_EXAM={},ARCH_DAWRA={};
STUDENTS0.forEach((st,i)=>{ARCH_REC[st.id]=genRecords(st.id,st.sheikhId,"c2",archR[i]||0.8);ARCH_EXAM[st.id]=archE[i]||68;ARCH_DAWRA[st.id]=archD[i]||13;});

// ── Reducer ──
function reducer(state,action){
  switch(action.type){
    case"ADD_REC":{const l=state.records[action.sid]||[];return{...state,records:{...state.records,[action.sid]:[...l,action.rec]}};}
    case"EDIT_REC":{const l=(state.records[action.sid]||[]).map(r=>r.id===action.rec.id?action.rec:r);return{...state,records:{...state.records,[action.sid]:l}};}
    case"ADD_ST":return{...state,students:[...state.students,action.s]};
    case"DEL_ST":return{...state,students:state.students.filter(s=>s.id!==action.id)};
    case"ADD_SH":return{...state,sheikhs:[...state.sheikhs,action.s]};
    case"DEL_SH":return{...state,sheikhs:state.sheikhs.filter(s=>s.id!==action.id)};
    case"ADD_COURSE":return{...state,courses:[...state.courses,action.c]};
    case"SET_ACTIVE_COURSE":return{...state,courses:state.courses.map(c=>({...c,active:c.id===action.id,archived:c.active?true:c.archived}))};
    case"SET_EXAM":return{...state,examScores:{...state.examScores,[action.sid]:action.score}};
    case"SET_DAWRA":return{...state,dawraDays:{...state.dawraDays,[action.sid]:action.days}};
    default:return state;
  }
}
const INIT={students:STUDENTS0,sheikhs:SHEIKHS0,courses:COURSES0,records:RECORDS0,examScores:EXAM0,dawraDays:DAWRA0};

// ── UI Atoms ──
const iSt={width:"100%",padding:"11px 13px",border:`2px solid ${C.border}`,borderRadius:11,fontSize:14,fontFamily:F,background:"#fdfcfa",color:C.text,outline:"none",boxSizing:"border-box",textAlign:"right"};
function Card({children,style={},onClick}){return <div onClick={onClick} style={{background:C.card,borderRadius:16,padding:"14px 16px",boxShadow:"0 1px 12px #0000000a",border:`1px solid ${C.border}`,marginBottom:10,...(onClick?{cursor:"pointer"}:{}), ...style}}>{children}</div>;}
function PBtn({label,active,onClick,small,green}){
  const bg=green?(active?"#16a34a":"#f0fdf4"):active?`linear-gradient(135deg,${C.primary},${C.primary2})`:"#fdfcfa";
  const bc=green?(active?"#16a34a":"#86efac"):active?C.primary:C.border;
  const tx=green?(active?"#fff":"#16a34a"):active?"#fff":C.textMid;
  return <button onClick={onClick} style={{padding:small?"6px 12px":"10px 0",borderRadius:10,border:`2px solid ${bc}`,background:bg,color:tx,fontWeight:700,fontSize:small?12:14,cursor:"pointer",fontFamily:F,whiteSpace:"nowrap"}}>{label}</button>;
}
function Bar({label,pct,color,weight}){
  return <div style={{marginBottom:10}}>
    <div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}>
      <span style={{fontSize:12,color:C.textLight,fontFamily:F}}>{label}<span style={{opacity:.6,fontSize:11}}> ({weight}%)</span></span>
      <span style={{fontSize:13,fontWeight:800,color,fontFamily:F}}>{pct}%</span>
    </div>
    <div style={{background:C.border,borderRadius:99,height:6,overflow:"hidden"}}><div style={{width:`${pct}%`,background:color,height:"100%",borderRadius:99,transition:"width .7s"}}/></div>
  </div>;
}
function Tag({text,color}){
  const m={green:{bg:"#dcfce7",tx:"#166534"},yellow:{bg:"#fef9c3",tx:"#854d0e"},red:{bg:"#fee2e2",tx:"#991b1b"},blue:{bg:"#dbeafe",tx:"#1e40af"},gold:{bg:"#fef3c7",tx:"#92400e"},gray:{bg:"#f3f4f6",tx:"#374151"},beige:{bg:"#f5f0e8",tx:"#5a4a3a"},maroon:{bg:"#fce4e4",tx:"#7a1f1f"},purple:{bg:"#f3e8ff",tx:"#6b21a8"}};
  const c=m[color]||m.gray;
  return <span style={{background:c.bg,color:c.tx,padding:"3px 10px",borderRadius:99,fontSize:11,fontWeight:700,fontFamily:F,display:"inline-block"}}>{text}</span>;
}
function TopBar({title,sub,goal,onBack,right,gradient}){
  return <div style={{background:gradient||`linear-gradient(135deg,${C.dark},${C.primary})`,padding:"16px 18px",color:"#fff",display:"flex",justifyContent:"space-between",alignItems:"center",position:"sticky",top:0,zIndex:100}}>
    <div style={{display:"flex",alignItems:"center",gap:10}}>
      {onBack&&<button onClick={onBack} style={{background:"rgba(255,255,255,.15)",border:"none",color:"#fff",width:34,height:34,borderRadius:10,cursor:"pointer",fontSize:22,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>‹</button>}
      <div>
        <div style={{fontWeight:800,fontSize:16,fontFamily:F}}>{title}</div>
        {sub&&<div style={{fontSize:11,opacity:.75,fontFamily:F}}>{sub}</div>}
        {goal&&<div style={{fontSize:10,opacity:.6,fontFamily:F,marginTop:1}}>🎯 {goal}</div>}
      </div>
    </div>
    {right}
  </div>;
}
function Sheet({title,onClose,children}){
  return <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.5)",zIndex:1000,display:"flex",alignItems:"flex-end"}} onClick={onClose}>
    <div onClick={e=>e.stopPropagation()} style={{background:"#fff",borderRadius:"20px 20px 0 0",width:"100%",maxWidth:560,margin:"0 auto",maxHeight:"88vh",overflow:"auto",padding:"16px 16px 36px",fontFamily:F}}>
      <div style={{width:40,height:4,background:C.border,borderRadius:99,margin:"0 auto 14px"}}/>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
        <span style={{fontWeight:800,fontSize:16,color:C.text}}>{title}</span>
        <button onClick={onClose} style={{background:C.border,border:"none",borderRadius:8,padding:"5px 11px",cursor:"pointer",fontSize:14}}>✕</button>
      </div>
      {children}
    </div>
  </div>;
}
function Inp({label,...p}){return <div style={{marginBottom:10}}>{label&&<p style={{margin:"0 0 5px",fontSize:13,color:C.textMid,fontWeight:700,fontFamily:F}}>{label}</p>}<input style={iSt} {...p}/></div>;}
function Sel({label,children,...p}){return <div style={{marginBottom:10}}>{label&&<p style={{margin:"0 0 5px",fontSize:13,color:C.textMid,fontWeight:700,fontFamily:F}}>{label}</p>}<select style={iSt} {...p}>{children}</select></div>;}
function StatBox({label,val,color}){return <div style={{background:C.card,borderRadius:13,padding:"12px 8px",textAlign:"center",border:`1px solid ${C.border}`,boxShadow:"0 1px 8px #0000000a"}}><div style={{fontSize:19,fontWeight:900,color:color||C.text,fontFamily:F}}>{val}</div><div style={{fontSize:10,color:C.textLight,fontFamily:F,lineHeight:1.3}}>{label}</div></div>;}
function MosqueLogo({size=64}){
  return <svg width={size} height={size} viewBox="0 0 120 120" fill="none">
    <circle cx="60" cy="60" r="60" fill="white"/>
    <rect x="18" y="28" width="12" height="52" fill="#a09070"/><rect x="90" y="28" width="12" height="52" fill="#a09070"/>
    <polygon points="24,20 18,28 30,28" fill="#a09070"/><polygon points="96,20 90,28 102,28" fill="#a09070"/>
    <text x="19" y="25" fontSize="9" fill="#a09070" fontFamily="serif">)</text><text x="91" y="25" fontSize="9" fill="#a09070" fontFamily="serif">)</text>
    <path d="M32 62 Q60 30 88 62" fill="#7a1f1f"/><ellipse cx="60" cy="62" rx="28" ry="8" fill="#7a1f1f"/>
    <path d="M57 36 Q63 30 63 38 Q57 34 57 36Z" fill="#a09070"/>
    <rect x="22" y="78" width="76" height="18" fill="#7a1f1f"/><rect x="28" y="82" width="64" height="10" fill="#5a1414" rx="2"/>
    <rect x="18" y="96" width="84" height="4" fill="#a09070" rx="2"/>
  </svg>;
}

// ── Entry Card (حفظ / مراجعة / تصحيح) ──
function EntryCard({entry,onChange,onRemove}){
  const TYPES=["حفظ جديد","مراجعة","سرد","تصحيح"];
  const typeColor={
    "حفظ جديد":{border:"#86efac",bg:"#dcfce7",text:"#166534"},
    "مراجعة":  {border:"#93c5fd",bg:"#dbeafe",text:"#1e40af"},
    "سرد":     {border:"#d8b4fe",bg:"#f3e8ff",text:"#6b21a8"},
    "تصحيح":   {border:"#f9a8d4",bg:"#fce7f3",text:"#9d174d"},
  };
  const tc=typeColor[entry.type]||typeColor["حفظ جديد"];

  const fromS=SURAHS.find(s=>s.n===entry.fromSurah)||SURAHS[0];
  const toS=SURAHS.find(s=>s.n===entry.toSurah)||SURAHS[0];
  const wujuh=entry.fromSurah&&entry.toSurah?calcWujuhBetween(entry.fromSurah,entry.fromVerse||1,entry.toSurah,entry.toVerse||1):0;
  const isValid=(entry.toSurah>entry.fromSurah)||(entry.toSurah===entry.fromSurah&&(entry.toVerse||1)>=(entry.fromVerse||1));

  const fromPage2=getPageOfVerse(entry.fromSurah||1,entry.fromVerse||1);
  const toPage2=getPageOfVerse(entry.toSurah||1,entry.toVerse||1);
  const {juz:fJuz,hizb:fHizb}=pageToJuzHizb(fromPage2);
  const {juz:tJuz,hizb:tHizb}=pageToJuzHizb(toPage2);

  function upd(k,v){
    const ne={...entry,[k]:v};
    ne.wujuh=calcWujuhBetween(ne.fromSurah||1,ne.fromVerse||1,ne.toSurah||1,ne.toVerse||1);
    onChange(ne);
  }

  const totalVerses=isValid&&entry.fromSurah&&entry.toSurah?(
    entry.toSurah===entry.fromSurah?
      Math.max(0,(entry.toVerse||1)-(entry.fromVerse||1)+1):
      (fromS.verses-(entry.fromVerse||1)+1)+
      SURAHS.filter(s=>s.n>entry.fromSurah&&s.n<entry.toSurah).reduce((s,x)=>s+x.verses,0)+
      (entry.toVerse||toS.verses)
  ):0;

  return <div style={{background:"#fff",borderRadius:16,border:`2px solid ${tc.border}`,marginBottom:12,overflow:"hidden"}}>
    {/* شريط اختيار النوع */}
    <div style={{display:"flex",background:C.bg,borderBottom:`1px solid ${C.border}`}}>
      {TYPES.map(t=>(
        <button key={t} onClick={()=>onChange({...entry,type:t})}
          style={{flex:1,padding:"11px 0",border:"none",cursor:"pointer",fontFamily:F,fontSize:13,fontWeight:700,
            background:entry.type===t?typeColor[t].bg:"transparent",
            color:entry.type===t?typeColor[t].text:C.textLight,
            borderBottom:entry.type===t?`3px solid ${typeColor[t].border}`:"3px solid transparent",
            transition:"all .15s"}}>
          {t}
        </button>
      ))}
      <button onClick={onRemove} style={{padding:"0 14px",border:"none",background:"transparent",cursor:"pointer",color:"#dc2626",fontSize:18,fontWeight:800}}>×</button>
    </div>

    {/* محتوى البوكس */}
    <div style={{padding:"14px"}}>
      {/* من */}
      <p style={{margin:"0 0 6px",fontSize:12,color:C.textMid,fontWeight:700,fontFamily:F}}>من</p>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:12}}>
        <div>
          <p style={{margin:"0 0 4px",fontSize:11,color:C.textLight,fontFamily:F}}>السورة</p>
          <select value={entry.fromSurah||1} onChange={e=>{const v=parseInt(e.target.value);const ne={...entry,fromSurah:v,fromVerse:1};ne.wujuh=calcWujuhBetween(v,1,ne.toSurah||v,ne.toVerse||1);onChange(ne);}} style={iSt}>
            {SURAHS.map(s=><option key={s.n} value={s.n}>{s.n}. {s.name}</option>)}
          </select>
        </div>
        <div>
          <p style={{margin:"0 0 4px",fontSize:11,color:C.textLight,fontFamily:F}}>الآية (1–{fromS.verses})</p>
          <select value={entry.fromVerse||1} onChange={e=>upd("fromVerse",parseInt(e.target.value))} style={iSt}>
            {Array.from({length:fromS.verses},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}
          </select>
        </div>
      </div>

      {/* إلى */}
      <p style={{margin:"0 0 6px",fontSize:12,color:C.textMid,fontWeight:700,fontFamily:F}}>إلى</p>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:10}}>
        <div>
          <p style={{margin:"0 0 4px",fontSize:11,color:C.textLight,fontFamily:F}}>السورة</p>
          <select value={entry.toSurah||entry.fromSurah||1}
            onChange={e=>{const v=parseInt(e.target.value);const vs=SURAHS.find(s=>s.n===v)?.verses||1;onChange({...entry,toSurah:v,toVerse:vs,wujuh:calcWujuhBetween(entry.fromSurah||1,entry.fromVerse||1,v,vs)});}}
            style={iSt}>
            {SURAHS.filter(s=>s.n>=(entry.fromSurah||1)).map(s=><option key={s.n} value={s.n}>{s.n}. {s.name}</option>)}
          </select>
        </div>
        <div>
          <p style={{margin:"0 0 4px",fontSize:11,color:C.textLight,fontFamily:F}}>الآية (1–{toS.verses})</p>
          <select value={entry.toVerse||toS.verses} onChange={e=>upd("toVerse",parseInt(e.target.value))} style={iSt}>
            {Array.from({length:toS.verses},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}
          </select>
        </div>
      </div>

      {entry.type==="تصحيح"&&<Inp label="ملاحظة التصحيح" placeholder="ما الذي تم تصحيحه..." value={entry.correctionNote||""} onChange={e=>onChange({...entry,correctionNote:e.target.value})}/>}

      {/* النتيجة */}
      {!isValid&&<div style={{background:"#fee2e2",borderRadius:8,padding:"8px 12px",fontSize:12,fontWeight:700,color:"#991b1b"}}>نقطة "إلى" يجب أن تكون بعد "من"</div>}
      {wujuh>0&&isValid&&<div style={{background:tc.bg,borderRadius:10,padding:"10px 14px",border:`1px solid ${tc.border}`}}>
        <div style={{fontWeight:900,fontSize:17,color:tc.text,fontFamily:F,marginBottom:5}}>{rnd(wujuh)} وجه</div>
        <div style={{fontSize:12,color:C.textMid,fontFamily:F,marginBottom:3}}>{fromS.name} آية {entry.fromVerse||1} ← {toS.name} آية {entry.toVerse||toS.verses}</div>
        <div style={{fontSize:11,color:C.textLight,fontFamily:F}}>ج{fJuz} / ح{fHizb} ← ج{tJuz} / ح{tHizb} | {totalVerses} آية</div>
      </div>}
    </div>
  </div>;
}

function emptyEntry(type){return{type,fromSurah:1,fromVerse:1,toSurah:1,toVerse:7,wujuh:1,correctionNote:""};}

// ── Login ──
function Login({sheikhs,onLogin}){
  const [role,setRole]=useState("sheikh");
  const [selSh,setSelSh]=useState("");
  const [pass,setPass]=useState("");
  const [err,setErr]=useState("");
  function go(){
    setErr("");
    if(role==="admin"){if(pass==="1234")onLogin({role:"admin"});else setErr("كلمة المرور غلط");return;}
    if(!selSh){setErr("اختر اسمك");return;}
    const sh=sheikhs.find(s=>s.id===selSh);
    if(sh)onLogin({role:"sheikh",sheikh:sh});else setErr("اختر اسمك من القائمة");
  }
  return(
    <div style={{minHeight:"100vh",background:`linear-gradient(160deg,${C.dark},#3d1010 50%,${C.dark})`,display:"flex",alignItems:"center",justifyContent:"center",padding:20,fontFamily:F}}>
      <div style={{background:"rgba(255,255,255,.97)",borderRadius:28,padding:"40px 28px",width:"100%",maxWidth:380,boxShadow:"0 40px 100px rgba(0,0,0,.65)"}}>
        <div style={{textAlign:"center",marginBottom:24}}>
          <div style={{display:"inline-flex",width:80,height:80,borderRadius:"50%",boxShadow:`0 8px 28px rgba(122,31,31,.35)`,overflow:"hidden",marginBottom:12}}><MosqueLogo size={80}/></div>
          <div style={{fontSize:22,fontWeight:900,color:C.text}}>{APP_NAME}</div>
          <div style={{color:C.textLight,fontSize:12,marginTop:3}}>نظام إدارة الحلقات</div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,background:"#f5f0e8",borderRadius:14,padding:4,marginBottom:20}}>
          {[{id:"admin",lbl:"المشرف"},{id:"sheikh",lbl:"الشيخ"}].map(r=>(
            <button key={r.id} onClick={()=>{setRole(r.id);setErr("");setPass("");setSelSh("");}}
              style={{padding:"9px 0",borderRadius:10,border:"none",cursor:"pointer",fontFamily:F,fontSize:13,fontWeight:700,background:role===r.id?`linear-gradient(135deg,${C.primary},${C.primary2})`:"transparent",color:role===r.id?"#fff":C.textMid,transition:"all .2s"}}>
              {r.lbl}
            </button>
          ))}
        </div>
        {role==="sheikh"&&<Sel label="اختر اسمك" value={selSh} onChange={e=>setSelSh(e.target.value)}>
          <option value="">— اختر —</option>
          {sheikhs.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
        </Sel>}
        {role==="admin"&&<div style={{marginBottom:16}}>
          <p style={{margin:"0 0 5px",fontSize:13,color:C.textMid,fontWeight:700}}>كلمة المرور</p>
          <input type="password" placeholder="••••" value={pass} onChange={e=>setPass(e.target.value)} style={iSt} onKeyDown={e=>e.key==="Enter"&&go()}/>
        </div>}
        {err&&<div style={{background:"#fee2e2",color:"#991b1b",padding:"9px 14px",borderRadius:10,fontSize:13,marginBottom:12,textAlign:"center"}}>{err}</div>}
        <button onClick={go} style={{width:"100%",padding:"13px 0",background:`linear-gradient(135deg,${C.primary},${C.primary2})`,color:"#fff",border:"none",borderRadius:14,fontSize:16,fontWeight:900,cursor:"pointer",fontFamily:F}}>دخول</button>
        <div style={{marginTop:14,background:"#faf8f5",borderRadius:10,padding:"10px 14px",fontSize:11,color:C.textLight,lineHeight:1.9}}>
          <b style={{color:C.textMid}}>للتجربة:</b><br/>المشرف: 1234<br/>الشيخ: اختر اسمك فقط
        </div>
      </div>
    </div>
  );
}



// ── Tabbed Recitation ──
function TabbedRecitation({entries,onChange}){
  const [activeTab,setActiveTab]=useState("حفظ جديد");
  const TYPES=[
    {key:"حفظ جديد",color:"#166534",bg:"#dcfce7",border:"#86efac"},
    {key:"مراجعة",  color:"#1e40af",bg:"#dbeafe",border:"#93c5fd"},
    {key:"سرد",     color:"#6b21a8",bg:"#f3e8ff",border:"#d8b4fe"},
    {key:"تصحيح",  color:"#9d174d",bg:"#fce7f3",border:"#f9a8d4"},
  ];

  function getEntry(type){return entries.find(e=>e.type===type)||null;}

  function setEntry(type,ne){
    const exists=entries.find(e=>e.type===type);
    if(exists) onChange(entries.map(e=>e.type===type?ne:e));
    else onChange([...entries,ne]);
  }

  function clearEntry(type){onChange(entries.filter(e=>e.type!==type));}

  function ensureAndUpdate(k,v){
    const base=getEntry(activeTab)||{type:activeTab,fromSurah:1,fromVerse:1,toSurah:1,toVerse:7,wujuh:1,correctionNote:""};
    const ne={...base,[k]:v};
    ne.wujuh=calcWujuhBetween(ne.fromSurah||1,ne.fromVerse||1,ne.toSurah||1,ne.toVerse||1);
    setEntry(activeTab,ne);
  }

  const t=TYPES.find(x=>x.key===activeTab)||TYPES[0];
  const entry=getEntry(activeTab);
  const fromS=SURAHS.find(s=>s.n===(entry?.fromSurah||1))||SURAHS[0];
  const toS=SURAHS.find(s=>s.n===(entry?.toSurah||1))||SURAHS[0];
  const wujuh=entry?calcWujuhBetween(entry.fromSurah||1,entry.fromVerse||1,entry.toSurah||1,entry.toVerse||1):0;
  const isValid=!entry||((entry.toSurah||1)>(entry.fromSurah||1)||((entry.toSurah||1)===(entry.fromSurah||1)&&(entry.toVerse||1)>=(entry.fromVerse||1)));
  const {juz:fJ,hizb:fH}=pageToJuzHizb(getPageOfVerse(entry?.fromSurah||1,entry?.fromVerse||1));
  const {juz:tJ,hizb:tH}=pageToJuzHizb(getPageOfVerse(entry?.toSurah||1,entry?.toVerse||1));

  const filledEntries=entries.filter(e=>e.wujuh>0);

  return <div style={{background:"#fff",borderRadius:16,border:`2px solid ${t.border}`,marginBottom:12,overflow:"hidden",boxShadow:"0 2px 12px #0000000a"}}>
    {/* شريط التبويبات — نفس شكل EntryCard القديم */}
    <div style={{display:"flex",background:C.bg,borderBottom:`1px solid ${C.border}`}}>
      {TYPES.map(tab=>{
        const e=getEntry(tab.key);
        const w=e?rnd(e.wujuh||0):0;
        const isActive=activeTab===tab.key;
        return <button key={tab.key} onClick={()=>setActiveTab(tab.key)}
          style={{flex:1,padding:"10px 4px",border:"none",cursor:"pointer",fontFamily:F,fontSize:12,fontWeight:700,
            background:isActive?tab.bg:"transparent",
            color:isActive?tab.color:w>0?tab.color:C.textLight,
            borderBottom:isActive?`3px solid ${tab.border}`:"3px solid transparent",
            transition:"all .15s",display:"flex",flexDirection:"column",alignItems:"center",gap:1}}>
          {tab.key}
          {w>0&&<span style={{fontSize:10,fontWeight:600,opacity:.85}}>{w}و</span>}
        </button>;
      })}
      {/* زر مسح التبويب الحالي */}
      {entry&&<button onClick={()=>clearEntry(activeTab)}
        style={{padding:"0 12px",border:"none",background:"transparent",cursor:"pointer",color:"#dc2626",fontSize:18,fontWeight:800,flexShrink:0}}>×</button>}
    </div>

    {/* المحتوى */}
    <div style={{padding:"14px"}}>
      <p style={{margin:"0 0 6px",fontSize:12,color:C.textMid,fontWeight:700,fontFamily:F}}>من</p>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:10}}>
        <div>
          <p style={{margin:"0 0 4px",fontSize:11,color:C.textLight,fontFamily:F}}>السورة</p>
          <select value={entry?.fromSurah||1} onChange={e=>{
            const v=parseInt(e.target.value);
            const base=getEntry(activeTab)||{type:activeTab,fromSurah:1,fromVerse:1,toSurah:1,toVerse:7,wujuh:1,correctionNote:""};
            const ne={...base,fromSurah:v,fromVerse:1};
            ne.wujuh=calcWujuhBetween(v,1,ne.toSurah||v,ne.toVerse||1);
            setEntry(activeTab,ne);
          }} style={iSt}>
            {SURAHS.map(s=><option key={s.n} value={s.n}>{s.n}. {s.name}</option>)}
          </select>
        </div>
        <div>
          <p style={{margin:"0 0 4px",fontSize:11,color:C.textLight,fontFamily:F}}>الآية (1–{fromS.verses})</p>
          <select value={entry?.fromVerse||1} onChange={e=>ensureAndUpdate("fromVerse",parseInt(e.target.value))} style={iSt}>
            {Array.from({length:fromS.verses},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}
          </select>
        </div>
      </div>

      <p style={{margin:"0 0 6px",fontSize:12,color:C.textMid,fontWeight:700,fontFamily:F}}>إلى</p>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:10}}>
        <div>
          <p style={{margin:"0 0 4px",fontSize:11,color:C.textLight,fontFamily:F}}>السورة</p>
          <select value={entry?.toSurah||entry?.fromSurah||1}
            onChange={e=>{
              const v=parseInt(e.target.value);
              const vs=SURAHS.find(s=>s.n===v)?.verses||1;
              const base=getEntry(activeTab)||{type:activeTab,fromSurah:1,fromVerse:1,toSurah:1,toVerse:7,wujuh:1,correctionNote:""};
              const ne={...base,toSurah:v,toVerse:vs};
              ne.wujuh=calcWujuhBetween(ne.fromSurah||1,ne.fromVerse||1,v,vs);
              setEntry(activeTab,ne);
            }} style={iSt}>
            {SURAHS.filter(s=>s.n>=(entry?.fromSurah||1)).map(s=><option key={s.n} value={s.n}>{s.n}. {s.name}</option>)}
          </select>
        </div>
        <div>
          <p style={{margin:"0 0 4px",fontSize:11,color:C.textLight,fontFamily:F}}>الآية (1–{toS.verses})</p>
          <select value={entry?.toVerse||toS.verses} onChange={e=>ensureAndUpdate("toVerse",parseInt(e.target.value))} style={iSt}>
            {Array.from({length:toS.verses},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}
          </select>
        </div>
      </div>

      {activeTab==="تصحيح"&&<Inp label="ملاحظة التصحيح" placeholder="ما الذي تم تصحيحه..." value={entry?.correctionNote||""} onChange={e=>ensureAndUpdate("correctionNote",e.target.value)}/>}

      {!isValid&&<div style={{background:"#fee2e2",borderRadius:8,padding:"8px 12px",fontSize:12,fontWeight:700,color:"#991b1b",marginBottom:6}}>نقطة "إلى" يجب أن تكون بعد "من"</div>}

      {wujuh>0&&isValid&&<div style={{background:t.bg,borderRadius:10,padding:"10px 12px",border:`1px solid ${t.border}`}}>
        <div style={{fontWeight:900,fontSize:18,color:t.color,fontFamily:F,marginBottom:4}}>{rnd(wujuh)} وجه</div>
        <div style={{fontSize:12,color:C.textMid,fontFamily:F,marginBottom:2}}>{fromS.name} آية {entry?.fromVerse||1} ← {toS.name} آية {entry?.toVerse||toS.verses}</div>
        <div style={{fontSize:11,color:C.textLight,fontFamily:F}}>ج{fJ}/ح{fH} ← ج{tJ}/ح{tH}</div>
      </div>}
    </div>

    {/* ملخص في الأسفل */}
    {filledEntries.length>0&&<div style={{background:C.bg,borderTop:`1px solid ${C.border}`,padding:"10px 14px",display:"flex",gap:7,flexWrap:"wrap"}}>
      {TYPES.map(tab=>{
        const e=getEntry(tab.key);
        const w=e?rnd(e.wujuh||0):0;
        return w>0&&<span key={tab.key} style={{background:tab.bg,border:`1px solid ${tab.border}`,borderRadius:99,padding:"4px 12px",fontSize:12,fontWeight:700,color:tab.color,fontFamily:F}}>{tab.key}: {w} وجه</span>;
      })}
    </div>}
  </div>;
}

// ── Session Form ──
function SessionForm({student,editRec,onBack,onSave,canEdit}){
  const dayOfWeek=()=>{const d=new Date().getDay();return d===6?"السبت":d===0?"الأحد":d===1?"الاثنين":d===2?"الثلاثاء":"الأربعاء";};
  const empty={date:todayStr(),day:dayOfWeek(),attendance:"حاضر",entries:[],hadith:"",notes:""};
  const [f,setF]=useState(editRec||empty);
  const [saved,setSaved]=useState(false);
  function u(k,v){setF(p=>({...p,[k]:v}));}
  function addE(type){setF(p=>({...p,entries:[...p.entries,emptyEntry(type)]}));}
  function updE(i,e){setF(p=>({...p,entries:p.entries.map((x,j)=>j===i?e:x)}));}
  function remE(i){setF(p=>({...p,entries:p.entries.filter((_,j)=>j!==i)}));}
  function save(){onSave(f,!!editRec);setSaved(true);setTimeout(()=>setSaved(false),1400);}
  if(!canEdit)return(
    <div style={{minHeight:"100vh",background:C.bg,fontFamily:F}}>
      <TopBar title="السجل مقفل" onBack={onBack}/>
      <div style={{padding:40,textAlign:"center"}}><div style={{fontSize:52,marginBottom:16}}>🔒</div><div style={{fontSize:16,color:C.textMid,fontWeight:700}}>انتهت مهلة التعديل (24 ساعة)</div></div>
    </div>
  );
  return(
    <div style={{minHeight:"100vh",background:C.bg,fontFamily:F}}>
      <TopBar title={editRec?"تعديل الجلسة":"جلسة جديدة"} sub={student?.name} onBack={onBack}/>
      <div style={{padding:"14px 14px 44px",maxWidth:520,margin:"0 auto"}}>
        {/* التاريخ تلقائي */}
        <div style={{background:f.day===SARD_DAY?"#fef3c7":C.bg,borderRadius:12,padding:"12px 16px",marginBottom:12,border:`1px solid ${f.day===SARD_DAY?"#fde68a":C.border}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div>
            <div style={{fontSize:13,fontWeight:800,color:f.day===SARD_DAY?"#92400e":C.textMid,fontFamily:F}}>{f.day} — {f.date}</div>
            <div style={{fontSize:11,color:C.textLight,fontFamily:F,marginTop:2}}>
              {f.day===SARD_DAY?"يوم السرد — الحضور يُحتسب نقطتان":
               WORK_DAYS.includes(f.day)?"يوم حلقة عادي":"هذا اليوم لا يُحتسب غياباً"}
            </div>
          </div>
          <div style={{fontSize:12,color:C.textLight,fontFamily:F}}>{new Date().toLocaleTimeString("ar-SA",{hour:"2-digit",minute:"2-digit"})}</div>
        </div>
        <div style={{background:"#dcfce7",borderRadius:12,padding:"12px 16px",marginBottom:12,border:"2px solid #86efac"}}>
          <span style={{fontSize:14,fontWeight:800,color:"#166534",fontFamily:F}}>
            {f.day===SARD_DAY?"حضور يوم السرد = نقطتان":"تسجيل الجلسة = حضور تلقائي"}
          </span>
        </div>
        <TabbedRecitation entries={f.entries} onChange={entries=>setF(p=>({...p,entries}))}/>
        <Card>
          <p style={{margin:"0 0 8px",fontWeight:700,color:C.textMid,fontSize:14}}>تسميع الحديث</p>
          <input placeholder="اسم الحديث (اختياري)" value={f.hadith} onChange={e=>u("hadith",e.target.value)} style={iSt}/>
        </Card>
        <Card>
          <p style={{margin:"0 0 8px",fontWeight:700,color:C.textMid,fontSize:14}}>ملاحظات</p>
          <textarea value={f.notes} onChange={e=>u("notes",e.target.value)} placeholder="اختياري..." style={{...iSt,minHeight:70,resize:"vertical"}}/>
        </Card>
        <button onClick={save} style={{width:"100%",padding:"14px 0",background:saved?"#16a34a":`linear-gradient(135deg,${C.primary},${C.primary2})`,color:"#fff",border:"none",borderRadius:14,fontSize:17,fontWeight:900,cursor:"pointer",fontFamily:F,transition:"background .3s"}}>
          {saved?"تم الحفظ":editRec?"حفظ التعديل":"حفظ الجلسة"}
        </button>
      </div>
    </div>
  );
}

// ── Student Detail ──
function StudentDetail({student,records,examScore,dawraAttDays,sheikhs,onBack,onEdit,onAdd,onMarkAtt,canEditRec,isAdmin,readOnly,hideHeader}){
  const [period,setPeriod]=useState("دورة كاملة");
  const fRecs=filterByPeriod(records,period);
  const sc=calcScore(fRecs,examScore,dawraAttDays);
  const wH=calcTotalWujuh(fRecs,"حفظ جديد");
  const wM=calcTotalWujuh(fRecs,"مراجعة");
  const wT=calcTotalWujuh(fRecs,"تصحيح");
  const wS=sc.totalWujuhSard;
  const stop=getLastStop(records);
  const sheikh=sheikhs?.find(s=>s.id===student.sheikhId);
  const todayRec=records.find(r=>r.date===todayStr());
  const isP=todayRec?.attendance==="حاضر";
  return(
    <div style={{minHeight:"100vh",background:C.bg,fontFamily:F,paddingBottom:30}}>
      <TopBar title={student.name} sub={sheikh?.name||""} onBack={onBack}
        right={!readOnly&&onAdd&&<button onClick={onAdd} style={{background:`linear-gradient(135deg,${C.primary},${C.primary2})`,border:"none",color:"#fff",padding:"7px 18px",borderRadius:10,cursor:"pointer",fontSize:13,fontWeight:800,fontFamily:F}}>+ إضافة</button>}/>
      <div style={{padding:"14px 14px 30px",maxWidth:560,margin:"0 auto"}}>
        <div style={{display:"flex",gap:7,marginBottom:14,overflowX:"auto",paddingBottom:4}}>
          {["يومي","أسبوعي","شهري","دورة كاملة"].map(p=><PBtn key={p} label={p} active={period===p} onClick={()=>setPeriod(p)} small/>)}
        </div>

        <Card>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
            <span style={{fontWeight:800,fontSize:15,color:C.text}}>النتيجة الإجمالية</span>
            <span style={{fontSize:32,fontWeight:900,color:scoreColor(sc.total),fontFamily:F}}>{sc.total}%</span>
          </div>
          <Bar label={`حضور الحلقة (${sc.halqaPoints}/${MAX_HALQA_DAYS} نقطة${sc.halqaPoints>MAX_HALQA_DAYS?" +بونص":""})`} pct={sc.halqa} color={C.primary} weight={W.halqa}/>
          <Bar label="حضور الدورة التدريبية" pct={sc.dawra} color={C.gold} weight={W.dawra}/>
          <Bar label="الاختبار" pct={sc.exam} color="#7c3aed" weight={W.exam}/>
          <Bar label="الأحاديث" pct={sc.hadith} color="#16a34a" weight={W.hadith}/>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginTop:12}}>
            <div style={{background:C.bg,borderRadius:10,padding:"10px 6px",textAlign:"center"}}>
              <div style={{fontWeight:900,fontSize:18,color:"#16a34a",fontFamily:F}}>{sc.regularDays}+({sc.sardDays}×2)</div>
              <div style={{fontSize:10,color:C.textLight,fontFamily:F}}>حضور من {MAX_HALQA_DAYS}</div>
            </div>
            <div style={{background:C.bg,borderRadius:10,padding:"10px 6px",textAlign:"center"}}>
              <div style={{fontWeight:900,fontSize:18,color:"#dc2626",fontFamily:F}}>{sc.absentWorkDays}</div>
              <div style={{fontSize:10,color:C.textLight,fontFamily:F}}>غياب (أحد–أربعاء)</div>
            </div>
            <div style={{background:C.bg,borderRadius:10,padding:"10px 6px",textAlign:"center"}}>
              <div style={{fontWeight:900,fontSize:18,color:C.gold,fontFamily:F}}>{sc.dawraAttDays}/{MAX_DAWRA_DAYS}</div>
              <div style={{fontSize:10,color:C.textLight,fontFamily:F}}>أيام الدورة</div>
            </div>
          </div>
        </Card>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:12}}>
          <StatBox label="أوجه حفظ جديد" val={wH} color={C.primary}/>
          <StatBox label="أوجه مراجعة" val={wM} color="#2563eb"/>
          <StatBox label="أوجه تصحيح" val={wT} color="#d97706"/>
          <StatBox label="أوجه سرد (السبت)" val={sc.totalWujuhSard} color="#7c3aed"/>
        </div>
        {examScore>0&&<Card style={{background:"#faf5ff",border:"1px solid #e9d5ff",marginBottom:12}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
            <span style={{fontWeight:700,color:C.textMid,fontSize:14}}>درجة الاختبار</span>
            <span style={{fontWeight:900,fontSize:24,color:scoreColor(examScore),fontFamily:F}}>{examScore}%</span>
          </div>
          <div style={{background:C.border,borderRadius:99,height:8,overflow:"hidden"}}>
            <div style={{width:`${examScore}%`,background:scoreColor(examScore),height:"100%",borderRadius:99}}/>
          </div>
        </Card>}
        {stop&&<Card style={{background:"#fef3c7",border:"1px solid #fde68a",marginBottom:12}}>
          <span style={{fontSize:13,fontWeight:700,color:"#92400e",fontFamily:F}}>آخر وقف: {stop.label} ({fmtDateMiladi(stop.date)})</span>
        </Card>}
        <p style={{fontWeight:700,color:C.textMid,marginBottom:8,fontSize:14}}>السجل اليومي ({fRecs.length})</p>
        {fRecs.length===0&&<Card><div style={{textAlign:"center",color:C.textLight,padding:20}}>لا توجد سجلات</div></Card>}
        {[...fRecs].sort((a,b)=>new Date(b.date)-new Date(a.date)).map(rec=>{
          const editable=canEditRec?canEditRec(rec):false;
          const wH2=rnd(calcTotalWujuh([rec],"حفظ جديد")),wM2=rnd(calcTotalWujuh([rec],"مراجعة")),wT2=rnd(calcTotalWujuh([rec],"تصحيح"));
          return(
            <Card key={rec.id}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                <div style={{flex:1}}>
                  <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:7,alignItems:"center"}}>
                    <span style={{fontSize:12,color:C.textLight}}>{fmtDateMiladi(rec.date)} — {rec.day}</span>
                    <Tag text={rec.attendance||"غائب"} color={rec.attendance==="حاضر"?"green":"red"}/>
                    {rec.day===SARD_DAY&&<Tag text="يوم السرد ×2" color="gold"/>}
                    {rec.attendanceTime&&<Tag text={fmtTime(rec.attendanceTime)} color="beige"/>}
                  </div>
                  {(rec.entries||[]).map((e,i)=>{
                    const fS=SURAHS.find(s=>s.n===e.fromSurah)?.name||"";
                    const tS=SURAHS.find(s=>s.n===e.toSurah)?.name||"";
                    return <div key={i} style={{fontSize:13,color:C.text,marginBottom:4,paddingRight:8,borderRight:`3px solid ${e.type==="حفظ جديد"?"#86efac":e.type==="مراجعة"?"#93c5fd":"#f9a8d4"}`}}>
                      <b>{e.type}</b>: {fS} {e.fromVerse} ← {tS} {e.toVerse} ({rnd(e.wujuh||0)} وجه)
                      {e.correctionNote?` — ${e.correctionNote}`:""}
                    </div>;
                  })}
                  <div style={{display:"flex",gap:6,flexWrap:"wrap",marginTop:5}}>
                    {wH2>0&&<Tag text={`حفظ ${wH2} وجه`} color="green"/>}
                    {wM2>0&&<Tag text={`مراجعة ${wM2} وجه`} color="blue"/>}
                    {wT2>0&&<Tag text={`تصحيح ${wT2} وجه`} color="maroon"/>}
                  </div>
                  {rec.hadith&&<div style={{fontSize:12,color:C.textMid,marginTop:4}}>الحديث: {rec.hadith}</div>}
                  {rec.notes&&<div style={{fontSize:12,color:C.textLight,fontStyle:"italic",marginTop:2}}>{rec.notes}</div>}
                </div>
                {onEdit&&(editable||isAdmin)&&<button onClick={()=>onEdit(rec)} style={{background:editable?"#fef3c7":"#f5f5f5",border:`1px solid ${editable?"#d4af37":"#ddd"}`,color:editable?"#92400e":"#aaa",padding:"5px 10px",borderRadius:8,cursor:"pointer",fontSize:12,fontWeight:800,fontFamily:F,flexShrink:0,marginRight:8}}>
                  {editable||isAdmin?"تعديل":"مقفل"}
                </button>}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}


// ── Sheikh Student Page ──
function SheikhStudentPage({student,records,sheikhs,onBack,onNewSession,onEditSession}){
  const sorted=[...records].sort((a,b)=>new Date(b.date)-new Date(a.date));
  const lastRec=sorted[0]||null;
  const canEdit=lastRec&&within24h(lastRec.lastEdit);
  const sh=sheikhs?.find(s=>s.id===student.sheikhId);
  const goalText=student.goal||"";

  function getLastEntry(type){
    for(const rec of sorted){
      const entries=(rec.entries||[]).filter(e=>e.type===type);
      if(entries.length){
        const e=entries[entries.length-1];
        const fS=SURAHS.find(s=>s.n===e.fromSurah);
        const tS=SURAHS.find(s=>s.n===e.toSurah);
        return{text:`${fS?.name||""} ${e.fromVerse} ← ${tS?.name||""} ${e.toVerse}`,wujuh:rnd(e.wujuh||0),date:rec.date};
      }
    }
    return null;
  }

  const lastHifz=getLastEntry("حفظ جديد");
  const lastMr  =getLastEntry("مراجعة");
  const lastTas =getLastEntry("تصحيح");

  const EntryBox=({label,data,border,textColor})=>(
    <div style={{background:"#fff",borderRadius:14,padding:"16px",border:`2px solid ${data?border:C.border}`,marginBottom:10,boxShadow:"0 2px 8px #0000000a"}}>
      <div style={{fontSize:12,fontWeight:700,color:data?textColor:C.textLight,fontFamily:F,marginBottom:data?8:0}}>{label}</div>
      {data?(
        <>
          <div style={{fontSize:16,fontWeight:800,color:C.text,fontFamily:F,marginBottom:6}}>{data.text}</div>
          <div style={{display:"flex",gap:8,alignItems:"center"}}>
            <span style={{fontSize:12,color:C.textLight,fontFamily:F}}>{fmtDateMiladi(data.date)}</span>
            <span style={{background:`${textColor}22`,color:textColor,padding:"2px 10px",borderRadius:99,fontSize:12,fontWeight:700,fontFamily:F}}>{data.wujuh} وجه</span>
          </div>
        </>
      ):(
        <div style={{fontSize:13,color:C.textLight,fontFamily:F,marginTop:4}}>لا يوجد تسجيل بعد</div>
      )}
    </div>
  );

  return(
    <div style={{minHeight:"100vh",background:C.bg,fontFamily:F}}>
      <TopBar title={student.name}
        sub={sh?.name||""}
        goal={goalText}
        onBack={onBack}/>
      <div style={{padding:"20px 16px 40px",maxWidth:480,margin:"0 auto"}}>

        {/* الزران الرئيسيان */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:28}}>
          <button onClick={onNewSession} style={{
            padding:"20px 0",background:`linear-gradient(135deg,${C.primary},${C.primary2})`,
            color:"#fff",border:"none",borderRadius:16,fontSize:16,fontWeight:900,
            cursor:"pointer",fontFamily:F,boxShadow:`0 6px 20px rgba(122,31,31,.3)`}}>
            + جلسة جديدة
          </button>
          <button onClick={()=>{
            if(!canEdit){alert("انتهت مهلة التعديل (24 ساعة)");return;}
            onEditSession(lastRec);
          }} style={{
            padding:"20px 0",
            background:canEdit?"#fef3c7":"#f5f5f5",
            color:canEdit?"#92400e":"#aaa",
            border:`2px solid ${canEdit?"#d4af37":"#ddd"}`,
            borderRadius:16,fontSize:15,fontWeight:900,
            cursor:canEdit?"pointer":"not-allowed",fontFamily:F}}>
            {canEdit?"✏️ تعديل":"🔒 مقفل"}
          </button>
        </div>

        {/* آخر تسميع */}
        <div style={{fontWeight:800,fontSize:15,color:C.textMid,marginBottom:12,fontFamily:F}}>آخر تسميع مسجّل</div>
        <EntryBox label="حفظ جديد"  data={lastHifz} border="#86efac" textColor="#166534"/>
        <EntryBox label="مراجعة"    data={lastMr}   border="#93c5fd" textColor="#1e40af"/>
        <EntryBox label="تصحيح"     data={lastTas}  border="#f9a8d4" textColor="#9d174d"/>
      </div>
    </div>
  );
}

// ── Sheikh Dashboard ──
function SheikhDash({user,state,dispatch,onLogout}){
  const {students,records,examScores,dawraDays,courses,sheikhs}=state;
  const activeCourse=courses.find(c=>c.active);
  const [view,setView]=useState("list");
  const [selSt,setSelSt]=useState(null);
  const [editRec,setEditRec]=useState(null);
  const [search,setSearch]=useState("");
  const [filterType,setFilterType]=useState("الكل");
  const [modal,setModal]=useState(null);

  const myStudents=useMemo(()=>{
    let s=students.filter(st=>st.sheikhId===user.sheikh.id);
    if(filterType!=="الكل")s=s.filter(x=>x.type===filterType);
    if(search.trim())s=s.filter(x=>x.name.includes(search.trim()));
    return [...s].sort((a,b)=>calcScore(records[b.id]||[],examScores[b.id]||0,dawraDays[b.id]||0).total-calcScore(records[a.id]||[],examScores[a.id]||0,dawraDays[a.id]||0).total);
  },[students,records,examScores,dawraDays,user,filterType,search]);

  function markAtt(sid){
    const dayName=getDayName(todayStr());
    const existing=(records[sid]||[]).find(r=>r.date===todayStr());
    if(existing)dispatch({type:"EDIT_REC",sid,rec:{...existing,attendance:"حاضر",attendanceTime:nowStr(),lastEdit:nowStr(),lastEditBy:user.sheikh.id}});
    else dispatch({type:"ADD_REC",sid,rec:{id:`r${Date.now()}`,date:todayStr(),day:dayName,sheikhId:user.sheikh.id,attendance:"حاضر",attendanceTime:nowStr(),entries:[],hadith:"",notes:"",courseId:activeCourse?.id||"c3",lastEdit:nowStr(),lastEditBy:user.sheikh.id}});
  }
  function saveRec(sid,rec,isEdit){
    const withAtt={...rec,attendanceTime:(rec.attendance==="حاضر"&&!rec.attendanceTime)?nowStr():rec.attendanceTime};
    if(isEdit)dispatch({type:"EDIT_REC",sid,rec:{...withAtt,lastEdit:nowStr(),lastEditBy:user.sheikh.id}});
    else dispatch({type:"ADD_REC",sid,rec:{...withAtt,id:`r${Date.now()}`,sheikhId:user.sheikh.id,courseId:activeCourse?.id||"c3",lastEdit:nowStr(),lastEditBy:user.sheikh.id}});
  }

  if(view==="form")return <SessionForm student={selSt} editRec={editRec} onBack={()=>setView("studentPage")} onSave={(rec,isEdit)=>{saveRec(selSt.id,rec,isEdit);setView("studentPage");}} canEdit={!editRec||within24h(editRec.lastEdit)}/>;

  if(view==="studentPage"&&selSt){
    return <SheikhStudentPage
      student={selSt} records={records[selSt.id]||[]} sheikhs={sheikhs}
      onBack={()=>setView("list")}
      onNewSession={()=>{setEditRec(null);setView("form");}}
      onEditSession={(rec)=>{setEditRec(rec);setView("form");}}
    />;
  }
  

  const medal=i=>i===0?"🥇":i===1?"🥈":i===2?"🥉":`${i+1}`;
  return(
    <div style={{minHeight:"100vh",background:C.bg,fontFamily:F,paddingBottom:24}}>
      <TopBar title={user.sheikh.name} sub={activeCourse?.name||""}
        right={<button onClick={onLogout} style={{background:"rgba(255,255,255,.15)",border:"none",color:"#fff",padding:"6px 13px",borderRadius:8,cursor:"pointer",fontSize:13,fontFamily:F}}>خروج</button>}/>
      <div style={{padding:"14px 14px 30px",maxWidth:560,margin:"0 auto"}}>
        <input placeholder="ابحث عن طالب..." value={search} onChange={e=>setSearch(e.target.value)} style={{...iSt,marginBottom:10}}/>
        <div style={{display:"flex",gap:8,marginBottom:8,overflowX:"auto",paddingBottom:4}}>
          {["الكل","حفظ","إجازة وسند"].map(t=><PBtn key={t} label={t} active={filterType===t} onClick={()=>setFilterType(t)} small/>)}
        </div>
        <p style={{fontSize:12,color:C.textLight,margin:"0 0 10px",fontWeight:700}}>طلابي ({myStudents.length})</p>
        {myStudents.map((st,idx)=>{
          const todayRec=(records[st.id]||[]).find(r=>r.date===todayStr());
          const isP=todayRec?.attendance==="حاضر";
          return(
            <Card key={st.id} onClick={()=>{setSelSt(st);setView("studentPage");}}>
              <div style={{display:"flex",gap:12,alignItems:"center"}}>
                {/* رتبة */}
                <div style={{width:38,height:38,borderRadius:"50%",background:idx<3?"#fef3c7":C.bg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:idx<3?20:14,fontWeight:900,flexShrink:0,color:idx===0?"#d4af37":idx===1?"#9ca3af":idx===2?"#cd7f32":C.textLight}}>
                  {medal(idx)}
                </div>
                {/* اسم الطالب فقط */}
                <div style={{flex:1}}>
                  <span style={{fontWeight:800,fontSize:16,color:C.text,fontFamily:F}}>{st.name}</span>
                  {st.type==="إجازة وسند"&&<span style={{marginRight:8}}><Tag text="إجازة" color="gold"/></span>}
                  {isP&&<div style={{marginTop:4,fontSize:11,color:"#16a34a",fontWeight:700,fontFamily:F}}>حضر اليوم</div>}
                </div>
                {/* سهم */}
                <div style={{color:C.textLight,fontSize:20}}>›</div>
              </div>
            </Card>
          );
        })}
      </div>

    </div>
  );
}



// ── Sard Publish Card ──
function SardPublishCard({students,records,sheikhs,examScores,dawraDays,courseName,onClose}){
  const sardStudentCount=students.filter(st=>(records[st.id]||[]).some(r=>r.day===SARD_DAY&&r.attendance==="حاضر")).length;
  const sardSheikhCount=new Set(students.filter(st=>(records[st.id]||[]).some(r=>r.day===SARD_DAY&&r.attendance==="حاضر")).map(st=>st.sheikhId)).size;
  const totalSardWujuh=rnd(students.reduce((s,st)=>s+calcScore(records[st.id]||[],examScores[st.id]||0,dawraDays[st.id]||0).totalWujuhSard,0));
  const dateStr=new Date().toLocaleDateString("ar-SA",{calendar:"gregory",year:"numeric",month:"long",day:"numeric"});
  const ff="'Tajawal',sans-serif";

  // ألوان الهوية
  const BG_OUTER="linear-gradient(160deg,#2c0808 0%,#3d0f0f 35%,#4a1414 60%,#2c0808 100%)";
  const CARD_BG="#fdfaf7";
  const MAROON="#5a1010";
  const GOLD="#b8975a";
  const CREAM="#f5f0e8";
  const TEXT_MAIN="#1a0808";
  const TEXT_MID="#6b4040";
  const TEXT_LIGHT="#a08060";

  return(
    <div style={{
      position:"fixed",inset:0,zIndex:99999,
      display:"flex",alignItems:"center",justifyContent:"center",
      background:BG_OUTER,
      fontFamily:ff,
      padding:20,
    }} onClick={onClose}>

      {/* ══ البطاقة البيضاء المركزية ══ */}
      <div onClick={e=>e.stopPropagation()} style={{
        width:"100%",maxWidth:340,
        background:CARD_BG,
        borderRadius:28,
        overflow:"hidden",
        boxShadow:"0 32px 80px rgba(0,0,0,.45), 0 4px 20px rgba(0,0,0,.2), inset 0 1px 0 rgba(255,255,255,.9)",
      }}>

        {/* ── شريط علوي دقيق بلون الهوية ── */}
        <div style={{height:4,background:`linear-gradient(90deg,${MAROON},${GOLD},${MAROON})`}}/>

        {/* ── قسم الهوية ── */}
        <div style={{padding:"28px 28px 20px",textAlign:"center"}}>

          {/* الشعار */}
          <div style={{
            width:72,height:72,borderRadius:"50%",
            margin:"0 auto 14px",overflow:"hidden",
            border:`2px solid ${CREAM}`,
            boxShadow:`0 4px 20px rgba(90,16,16,.15), 0 0 0 4px ${CREAM}`,
          }}><MosqueLogo size={72}/></div>

          {/* اسم الحلقة */}
          <div style={{
            fontSize:22,fontWeight:700,color:TEXT_MAIN,
            marginBottom:6,
          }}>حلقة مسجد البحر</div>

          {/* نوع الإحصائية */}
          <div style={{
            display:"inline-block",
            background:CREAM,
            borderRadius:99,padding:"4px 16px",
            fontSize:11,color:TEXT_MID,fontWeight:600,
            letterSpacing:1,marginBottom:6,
          }}>إحصائية يوم السرد</div>

          {/* اسم الدورة */}
          <div style={{fontSize:11,color:TEXT_LIGHT,fontWeight:400}}>{courseName}</div>
        </div>

        {/* فاصل رفيع */}
        <div style={{margin:"0 28px",height:1,background:CREAM}}/>

        {/* ── الرقم الرئيسي ── */}
        <div style={{
          margin:"20px 28px",
          background:"#fff",
          borderRadius:18,
          padding:"22px 16px",
          textAlign:"center",
          border:`1px solid ${CREAM}`,
          boxShadow:`0 2px 12px rgba(90,16,16,.06)`,
        }}>
          <div style={{
            fontSize:11,color:TEXT_LIGHT,
            fontWeight:600,marginBottom:10,
          }}>مجموع الأوجه</div>
          <div style={{
            fontSize:72,fontWeight:700,
            color:MAROON,lineHeight:1,
          }}>{totalSardWujuh}</div>
          <div style={{
            marginTop:8,fontSize:12,color:TEXT_MID,
            fontWeight:400,}}>وجهاً</div>
        </div>

        {/* ── الإحصائيات الثانوية ── */}
        <div style={{
          display:"grid",gridTemplateColumns:"1fr 1px 1fr",
          margin:"0 28px 20px",
          background:"#fff",
          borderRadius:18,
          border:`1px solid ${CREAM}`,
          overflow:"hidden",
          boxShadow:`0 2px 12px rgba(90,16,16,.06)`,
        }}>
          {/* الطلاب */}
          <div style={{padding:"18px 16px",textAlign:"center"}}>
            <div style={{fontSize:10,color:TEXT_LIGHT,fontWeight:600,marginBottom:8}}>عدد الطلاب</div>
            <div style={{fontSize:36,fontWeight:600,color:TEXT_MAIN,lineHeight:1,marginBottom:4}}>{sardStudentCount}</div>
            <div style={{fontSize:11,color:TEXT_MID}}>طالبًا</div>
          </div>

          {/* فاصل */}
          <div style={{background:CREAM}}/>

          {/* المشايخ */}
          <div style={{padding:"18px 16px",textAlign:"center"}}>
            <div style={{fontSize:10,color:TEXT_LIGHT,fontWeight:600,marginBottom:8}}>عدد المشايخ</div>
            <div style={{fontSize:36,fontWeight:600,color:TEXT_MAIN,lineHeight:1,marginBottom:4}}>{sardSheikhCount}</div>
            <div style={{fontSize:11,color:TEXT_MID}}>شيخًا</div>
          </div>
        </div>

        {/* ── التذييل ── */}
        <div style={{
          padding:"16px 28px 20px",
          textAlign:"center",
          borderTop:`1px solid ${CREAM}`,
        }}>
          <div style={{
            fontSize:13,color:TEXT_MID,
            fontStyle:"italic",marginBottom:8,
            lineHeight:1.8,
          }}>﴿ وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا ﴾</div>
          <div style={{fontSize:10,color:TEXT_LIGHT,letterSpacing:1}}>{dateStr}</div>
        </div>

        {/* شريط سفلي */}
        <div style={{height:3,background:`linear-gradient(90deg,${MAROON},${GOLD},${MAROON})`}}/>
      </div>

      {/* زر إغلاق أسفل البطاقة */}
      <button onClick={onClose} style={{
        position:"fixed",bottom:28,left:"50%",transform:"translateX(-50%)",
        padding:"9px 28px",
        background:"rgba(255,255,255,.1)",
        border:"1px solid rgba(255,255,255,.15)",
        color:"rgba(255,255,255,.4)",
        borderRadius:99,fontSize:11,cursor:"pointer",
        fontFamily:ff,letterSpacing:2,
        backdropFilter:"blur(8px)",
      }}>إغلاق</button>
    </div>
  );
}


// ── Admin Session Edit ──
function AdminSessionEdit({student,record,onBack,onSave}){
  return <SessionForm
    student={student}
    editRec={record}
    onBack={onBack}
    onSave={(rec)=>onSave(rec)}
    canEdit={true}
  />;
}

// ── Admin Dashboard ──
function AdminDash({state,dispatch,onLogout}){
  const {students,records,examScores,dawraDays,courses,sheikhs}=state;
  const activeCourse=courses.find(c=>c.active);
  const [tab,setTab]=useState("stats");
  const [period,setPeriod]=useState("دورة كاملة");
  const [selSt,setSelSt]=useState(null);
  const [view,setView]=useState("main");
  const [search,setSearch]=useState("");
  const [filterType,setFilterType]=useState("الكل");
  const [modal,setModal]=useState(null);
  const [selCourse,setSelCourse]=useState(null);
  const [adminEditRec,setAdminEditRec]=useState(null);
  const [statModal,setStatModal]=useState(null); // {title, items:[{name,value,sub}]}
  const [deleteConfirm,setDeleteConfirm]=useState(null); // {type:"student"|"sheikh", id, name}
  const [deletePass,setDeletePass]=useState("");
  const [deleteErr,setDeleteErr]=useState("");

  const sortedSt=useMemo(()=>{
    let s=[...students];
    if(filterType!=="الكل")s=s.filter(x=>x.type===filterType);
    if(search.trim())s=s.filter(x=>x.name.includes(search.trim()));
    return s.sort((a,b)=>calcScore(filterByPeriod(records[b.id]||[],period),examScores[b.id]||0,dawraDays[b.id]||0).total-calcScore(filterByPeriod(records[a.id]||[],period),examScores[a.id]||0,dawraDays[a.id]||0).total);
  },[students,records,examScores,dawraDays,period,filterType,search]);

  const todayPresent=useMemo(()=>students.filter(st=>(records[st.id]||[]).some(r=>r.date===todayStr()&&r.attendance==="حاضر")).length,[students,records]);
  const avgScore=useMemo(()=>!students.length?0:Math.round(students.reduce((s,st)=>s+calcScore(filterByPeriod(records[st.id]||[],period),examScores[st.id]||0,dawraDays[st.id]||0).total,0)/students.length),[students,records,examScores,dawraDays,period]);
  const totalWH=useMemo(()=>rnd(students.reduce((s,st)=>s+calcTotalWujuh(filterByPeriod(records[st.id]||[],period),"حفظ جديد"),0)),[students,records,period]);
  const totalWM=useMemo(()=>rnd(students.reduce((s,st)=>s+calcTotalWujuh(filterByPeriod(records[st.id]||[],period),"مراجعة"),0)),[students,records,period]);
  const totalWS=useMemo(()=>rnd(students.reduce((s,st)=>s+calcScore(filterByPeriod(records[st.id]||[],period),examScores[st.id]||0,dawraDays[st.id]||0).totalWujuhSard,0)),[students,records,examScores,dawraDays,period]);

  if(view==="adminEditSession"&&selSt&&adminEditRec)return(
    <AdminSessionEdit
      student={selSt} record={adminEditRec}
      onBack={()=>setView("detail")}
      onSave={(rec)=>{dispatch({type:"EDIT_REC",sid:selSt.id,rec:{...rec,lastEdit:nowStr(),lastEditBy:"admin"}});setView("detail");}}
    />
  );

  if(view==="detail"&&selSt)return(
    <div style={{minHeight:"100vh",background:C.bg,fontFamily:F}}>
      {/* هيدر المشرف */}
      <div style={{background:`linear-gradient(135deg,${C.dark},${C.primary})`,padding:"16px 18px",color:"#fff",display:"flex",justifyContent:"space-between",alignItems:"center",position:"sticky",top:0,zIndex:100}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <button onClick={()=>setView("main")} style={{background:"rgba(255,255,255,.15)",border:"none",color:"#fff",width:34,height:34,borderRadius:10,cursor:"pointer",fontSize:22,display:"flex",alignItems:"center",justifyContent:"center"}}>‹</button>
          <div>
            <div style={{fontWeight:800,fontSize:16,fontFamily:F}}>{selSt.name}</div>
            <div style={{fontSize:11,opacity:.75,fontFamily:F}}>{sheikhs.find(s=>s.id===selSt.sheikhId)?.name||""}</div>
          </div>
        </div>
      </div>

      {/* بطاقة الدرجات — خانة واحدة فقط */}
      <div style={{padding:"14px 16px 0",maxWidth:560,margin:"0 auto"}}>
        <div style={{background:"linear-gradient(135deg,#faf5ff,#f3e8ff)",borderRadius:16,padding:"16px 18px",marginBottom:14,border:"2px solid #e9d5ff"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
            <span style={{fontWeight:800,fontSize:15,color:C.text,fontFamily:F}}>درجات الطالب</span>
            <button onClick={()=>setModal("setScores")} style={{background:`linear-gradient(135deg,${C.primary},${C.primary2})`,border:"none",color:"#fff",padding:"8px 16px",borderRadius:10,cursor:"pointer",fontSize:13,fontWeight:800,fontFamily:F}}>
              تعديل الدرجات
            </button>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <div style={{background:"#fff",borderRadius:12,padding:"12px",textAlign:"center"}}>
              <div style={{fontSize:11,color:"#6b21a8",fontWeight:700,fontFamily:F,marginBottom:4}}>درجة الاختبار</div>
              <div style={{fontSize:26,fontWeight:900,color:scoreColor(examScores[selSt.id]||0),fontFamily:F}}>{examScores[selSt.id]||0}%</div>
            </div>
            <div style={{background:"#fff",borderRadius:12,padding:"12px",textAlign:"center"}}>
              <div style={{fontSize:11,color:"#1e40af",fontWeight:700,fontFamily:F,marginBottom:4}}>أيام الدورة</div>
              <div style={{fontSize:26,fontWeight:900,color:"#1e40af",fontFamily:F}}>{dawraDays[selSt.id]||0}<span style={{fontSize:13,color:"#94a3b8"}}>/{MAX_DAWRA_DAYS}</span></div>
            </div>
          </div>
        </div>
      </div>

      <StudentDetail student={selSt} records={records[selSt.id]||[]} examScore={examScores[selSt.id]||0} dawraAttDays={dawraDays[selSt.id]||0} sheikhs={sheikhs}
        onBack={null}
        onEdit={(rec)=>{setAdminEditRec(rec);setView("adminEditSession");}}
        onAdd={null} isAdmin canEditRec={()=>true}
        hideHeader={true}/>

      {modal==="setScores"&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.6)",zIndex:9999,display:"flex",alignItems:"flex-end",justifyContent:"center"}} onClick={()=>setModal(null)}>
          <div onClick={e=>e.stopPropagation()} style={{background:"#fff",borderRadius:"22px 22px 0 0",width:"100%",maxWidth:520,maxHeight:"85vh",overflow:"auto",padding:"20px 20px 40px",fontFamily:F}}>
            <div style={{width:44,height:5,background:"#e0dbd4",borderRadius:99,margin:"0 auto 16px"}}/>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
              <span style={{fontWeight:900,fontSize:17,color:C.text,fontFamily:F}}>درجات — {selSt.name}</span>
              <button onClick={()=>setModal(null)} style={{background:"#f5f0e8",border:"none",borderRadius:10,padding:"6px 14px",cursor:"pointer",fontSize:15,fontFamily:F}}>✕</button>
            </div>
            <SetScoresForm examScore={examScores[selSt.id]||0} dawraAttDays={dawraDays[selSt.id]||0}
              onSave={(exam,dawra)=>{dispatch({type:"SET_EXAM",sid:selSt.id,score:exam});dispatch({type:"SET_DAWRA",sid:selSt.id,days:dawra});setModal(null);}}/>
          </div>
        </div>
      )}
    </div>
  );
  if(view==="archive"&&selCourse)return <ArchiveView course={selCourse} state={state} onBack={()=>setView("main")} archRec={ARCH_REC} archExam={ARCH_EXAM} archDawra={ARCH_DAWRA}/>;

  const TABS=[{id:"stats",lbl:"الإحصائيات"},{id:"students",lbl:"الطلاب"},{id:"manage",lbl:"الإدارة"},{id:"archive",lbl:"الأرشيف"}];

  return(
    <div style={{minHeight:"100vh",background:C.bg,fontFamily:F,paddingBottom:70}}>
      {/* هيدر مميز للمشرف */}
      <div style={{background:`linear-gradient(135deg,${C.dark},${C.primary},#5a0a0a)`,padding:"20px 18px",color:"#fff",position:"sticky",top:0,zIndex:100}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div>
            <div style={{fontWeight:900,fontSize:18,fontFamily:F}}>لوحة المشرف</div>
            <div style={{fontSize:11,opacity:.75,fontFamily:F}}>{activeCourse?.name||""}</div>
          </div>
          <div style={{display:"flex",gap:8,alignItems:"center"}}>
            <div style={{background:"rgba(212,175,55,.25)",border:"1px solid rgba(212,175,55,.4)",borderRadius:8,padding:"4px 10px",fontSize:11,fontFamily:F}}>صلاحيات كاملة</div>
            <button onClick={onLogout} style={{background:"rgba(255,255,255,.15)",border:"none",color:"#fff",padding:"6px 13px",borderRadius:8,cursor:"pointer",fontSize:13,fontFamily:F}}>خروج</button>
          </div>
        </div>
      </div>

      <div style={{padding:"14px 14px 10px",maxWidth:640,margin:"0 auto"}}>
        <div style={{display:"flex",gap:8,marginBottom:14,overflowX:"auto",paddingBottom:4,alignItems:"center"}}>
          {["يومي","أسبوعي","شهري","دورة كاملة"].map(p=><PBtn key={p} label={p} active={period===p} onClick={()=>setPeriod(p)} small/>)}
          <button onClick={()=>{setModal(null);setStatModal("sardCard");}}
            style={{padding:"6px 14px",borderRadius:10,border:`2px solid #d4af37`,
              background:"linear-gradient(135deg,#8b6914,#d4af37)",color:"#fff",
              fontWeight:700,fontSize:12,cursor:"pointer",fontFamily:F,whiteSpace:"nowrap",flexShrink:0}}>
            نشر
          </button>
        </div>

        {tab==="stats"&&<>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:12}}>
            {[
              {label:"إجمالي الطلاب", val:students.length, color:C.text, detail:()=>({
                title:"جميع الطلاب بالترتيب",
                items:sortedSt.map((st,i)=>{
                  const sc=calcScore(filterByPeriod(records[st.id]||[],period),examScores[st.id]||0,dawraDays[st.id]||0);
                  return{name:`${i+1}. ${st.name}`,value:`${sc.total}%`,color:scoreColor(sc.total)};
                })
              })},
              {label:"حضروا اليوم", val:todayPresent, color:"#16a34a", detail:()=>{
                const present=students.filter(st=>(records[st.id]||[]).some(r=>r.date===todayStr()&&r.attendance==="حاضر"));
                const absent=students.filter(st=>!(records[st.id]||[]).some(r=>r.date===todayStr()&&r.attendance==="حاضر"));
                return{title:"الحضور والغياب اليوم",sections:[
                  {label:`الحاضرون (${present.length})`,color:"#16a34a",items:present.map(st=>({name:st.name,value:"حاضر",color:"#16a34a"}))},
                  {label:`الغائبون (${absent.length})`,color:"#dc2626",items:absent.map(st=>({name:st.name,value:"غائب",color:"#dc2626"}))},
                ]};
              }},
              {label:"متوسط النتيجة", val:`${avgScore}%`, color:scoreColor(avgScore), detail:()=>({
                title:"ترتيب الطلاب بالنتيجة",
                items:sortedSt.map((st,i)=>{
                  const sc=calcScore(filterByPeriod(records[st.id]||[],period),examScores[st.id]||0,dawraDays[st.id]||0);
                  return{name:`${i+1}. ${st.name}`,value:`${sc.total}%`,color:scoreColor(sc.total)};
                })
              })},
              {label:"أوجه حفظ جديد", val:rnd(totalWH), color:C.primary, detail:()=>({
                title:"أوجه الحفظ الجديد لكل طالب",
                items:[...students].sort((a,b)=>
                  calcTotalWujuh(filterByPeriod(records[b.id]||[],period),"حفظ جديد")-
                  calcTotalWujuh(filterByPeriod(records[a.id]||[],period),"حفظ جديد")
                ).map(st=>({name:st.name,value:`${rnd(calcTotalWujuh(filterByPeriod(records[st.id]||[],period),"حفظ جديد"))} وجه`,color:C.primary}))
              })},
              {label:"أوجه مراجعة", val:rnd(totalWM), color:"#2563eb", detail:()=>({
                title:"أوجه المراجعة لكل طالب",
                items:[...students].sort((a,b)=>
                  calcTotalWujuh(filterByPeriod(records[b.id]||[],period),"مراجعة")-
                  calcTotalWujuh(filterByPeriod(records[a.id]||[],period),"مراجعة")
                ).map(st=>({name:st.name,value:`${rnd(calcTotalWujuh(filterByPeriod(records[st.id]||[],period),"مراجعة"))} وجه`,color:"#2563eb"}))
              })},
              {label:"أوجه السرد (السبت)", val:rnd(totalWS), color:"#7c3aed", detail:()=>({
                title:"أوجه السرد لكل طالب",
                items:[...students].sort((a,b)=>
                  calcScore(filterByPeriod(records[b.id]||[],period),examScores[b.id]||0,dawraDays[b.id]||0).totalWujuhSard-
                  calcScore(filterByPeriod(records[a.id]||[],period),examScores[a.id]||0,dawraDays[a.id]||0).totalWujuhSard
                ).map(st=>({name:st.name,value:`${calcScore(filterByPeriod(records[st.id]||[],period),examScores[st.id]||0,dawraDays[st.id]||0).totalWujuhSard} وجه`,color:"#7c3aed"}))
              })},
            ].map((box,i)=>(
              <div key={i} style={{cursor:"pointer"}} onClick={()=>setStatModal(box.detail())}>
                <StatBox label={box.label} val={box.val} color={box.color}/>
              </div>
            ))}
          </div>
          {/* متوسط كل شيخ */}
          <Card>
            <p style={{margin:"0 0 10px",fontWeight:800,fontSize:14,color:C.textMid}}>متوسط كل شيخ</p>
            {sheikhs.map(sh=>{
              const shStudents=students.filter(s=>s.sheikhId===sh.id);
              const avg=shStudents.length?Math.round(shStudents.reduce((s,st)=>s+calcScore(filterByPeriod(records[st.id]||[],period),examScores[st.id]||0,dawraDays[st.id]||0).total,0)/shStudents.length):0;
              return <div key={sh.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderBottom:`1px solid ${C.bg}`}}>
                <span style={{fontFamily:F,color:C.text,fontWeight:600,fontSize:13}}>{sh.name}</span>
                <div style={{display:"flex",gap:8,alignItems:"center"}}>
                  <Tag text={`${shStudents.length} طالب`} color="beige"/>
                  <span style={{fontWeight:900,color:scoreColor(avg),fontFamily:F}}>{avg}%</span>
                </div>
              </div>;
            })}
          </Card>
          <Card style={{background:"#fef3c7",border:"1px solid #fde68a"}}>
            <p style={{margin:"0 0 10px",fontWeight:800,fontSize:14,color:"#92400e"}}>أفضل 3 طلاب</p>
            {sortedSt.slice(0,3).map((st,i)=>{
              const sc=calcScore(filterByPeriod(records[st.id]||[],period),examScores[st.id]||0,dawraDays[st.id]||0);
              return <div key={st.id} style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
                <span style={{fontSize:i===0?22:18}}>{i===0?"🥇":i===1?"🥈":"🥉"}</span>
                <span style={{flex:1,fontWeight:700,color:C.text,fontFamily:F}}>{st.name}</span>
                <span style={{fontWeight:900,color:scoreColor(sc.total),fontFamily:F}}>{sc.total}%</span>
              </div>;
            })}
          </Card>
        </>}

        {tab==="students"&&<>
          <div style={{background:"#fef3c7",border:"1px solid #fde68a",borderRadius:12,padding:"10px 14px",marginBottom:12,fontSize:13,color:"#92400e",fontWeight:700}}>
            اضغط على الطالب لإدخال درجة الاختبار (Google Forms) وأيام الدورة
          </div>
          <input placeholder="ابحث..." value={search} onChange={e=>setSearch(e.target.value)} style={{...iSt,marginBottom:10}}/>
          <div style={{display:"flex",gap:8,marginBottom:12,overflowX:"auto",paddingBottom:4}}>
            {["الكل","حفظ","إجازة وسند"].map(t=><PBtn key={t} label={t} active={filterType===t} onClick={()=>setFilterType(t)} small/>)}
          </div>
          {sortedSt.map((st,idx)=>{
            const sc=calcScore(filterByPeriod(records[st.id]||[],period),examScores[st.id]||0,dawraDays[st.id]||0);
            const sheikh=sheikhs.find(s=>s.id===st.sheikhId);
            const todayP=(records[st.id]||[]).some(r=>r.date===todayStr()&&r.attendance==="حاضر");
            return <Card key={st.id} onClick={()=>{setSelSt(st);setView("detail");}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
                <div>
                  <span style={{fontWeight:800,color:C.text}}>{idx+1}. {st.name}</span>
                  {st.type==="إجازة وسند"&&<span style={{marginRight:6}}><Tag text="إجازة" color="gold"/></span>}
                  {todayP&&<span style={{marginRight:4}}><Tag text="حضر" color="green"/></span>}
                  {st.goal&&<div style={{fontSize:11,color:C.textLight,marginTop:3,fontFamily:F}}>{st.goal}</div>}
                </div>
                <span style={{fontWeight:900,fontSize:17,color:scoreColor(sc.total),fontFamily:F}}>{sc.total}%</span>
              </div>
              <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
                <Tag text={`حضور ${sc.halqaPoints}/${MAX_HALQA_DAYS}`} color={sc.halqa>=75?"green":sc.halqa>=50?"yellow":"red"}/>
                <Tag text={`اختبار ${examScores[st.id]||0}%`} color="purple"/>
                <Tag text={`دورة ${dawraDays[st.id]||0}/${MAX_DAWRA_DAYS}`} color="blue"/>
                {sc.totalWujuhSard>0&&<Tag text={`سرد ${sc.totalWujuhSard} وجه`} color="gold"/>}
                {sheikh&&<Tag text={sheikh.name} color="beige"/>}
              </div>
            </Card>;
          })}
        </>}

        {tab==="manage"&&<>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14}}>
            {[{lbl:"إضافة طالب",a:"addSt"},{lbl:"إضافة شيخ",a:"addSh"},{lbl:"دورة جديدة",a:"newCourse"}].map(x=>(
              <button key={x.lbl} onClick={()=>setModal(x.a)} style={{background:C.card,border:`2px solid ${C.border}`,borderRadius:16,padding:"20px 0",cursor:"pointer",fontFamily:F,fontSize:14,fontWeight:700,color:C.textMid}}>{x.lbl}</button>
            ))}
          </div>
          <Card>
            <p style={{margin:"0 0 10px",fontWeight:700,color:C.textMid,fontSize:14}}>الدورات</p>
            {courses.map(c=><div key={c.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:`1px solid ${C.border}`}}>
              <div><div style={{fontWeight:700,color:C.text,fontSize:14,fontFamily:F}}>{c.name}</div><div style={{fontSize:11,color:C.textLight}}>{c.start} — {c.end}</div></div>
              <Tag text={c.active?"نشطة":"منتهية"} color={c.active?"green":"gray"}/>
            </div>)}
          </Card>
          <Card>
            <p style={{margin:"0 0 10px",fontWeight:700,color:C.textMid,fontSize:14}}>الشيوخ ({sheikhs.length})</p>
            {sheikhs.map(sh=><div key={sh.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderBottom:`1px solid ${C.bg}`}}>
              <span style={{fontFamily:F,color:C.text,fontWeight:600}}>{sh.name}</span>
              <div style={{display:"flex",gap:8,alignItems:"center"}}>
                <Tag text={`${students.filter(s=>s.sheikhId===sh.id).length} طالب`} color="blue"/>
                <button onClick={()=>{setDeleteConfirm({type:"sheikh",id:sh.id,name:sh.name});setDeletePass("");setDeleteErr("");}} style={{background:"#fee2e2",border:"none",color:"#991b1b",padding:"3px 8px",borderRadius:6,cursor:"pointer",fontSize:11,fontFamily:F}}>حذف</button>
              </div>
            </div>)}
          </Card>
          <Card>
            <p style={{margin:"0 0 10px",fontWeight:700,color:C.textMid,fontSize:14}}>الطلاب ({students.length})</p>
            {students.map(st=><div key={st.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"7px 0",borderBottom:`1px solid ${C.bg}`}}>
              <span style={{fontFamily:F,color:C.text,fontSize:13}}>{st.name}</span>
              <button onClick={()=>{setDeleteConfirm({type:"student",id:st.id,name:st.name});setDeletePass("");setDeleteErr("");}} style={{background:"#fee2e2",border:"none",color:"#991b1b",padding:"3px 8px",borderRadius:6,cursor:"pointer",fontSize:11,fontFamily:F}}>حذف</button>
            </div>)}
          </Card>
        </>}

        {tab==="archive"&&<>
          <p style={{fontWeight:700,color:C.textMid,marginBottom:12,fontSize:14}}>أرشيف الدورات</p>
          {courses.filter(c=>c.archived).map(c=>(
            <Card key={c.id} onClick={()=>{setSelCourse(c);setView("archive");}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <div><div style={{fontWeight:800,color:C.text,fontSize:15,fontFamily:F}}>{c.name}</div><div style={{fontSize:12,color:C.textLight}}>{c.start} — {c.end}</div></div>
                <span style={{fontSize:20}}>📂</span>
              </div>
            </Card>
          ))}
        </>}
      </div>

      <div style={{position:"fixed",bottom:0,left:0,right:0,background:"#fff",borderTop:`1px solid ${C.border}`,display:"flex",zIndex:200}}>
        {TABS.map(t=><button key={t.id} onClick={()=>setTab(t.id)} style={{flex:1,padding:"10px 0",border:"none",cursor:"pointer",background:tab===t.id?"#fce4e4":"#fff",color:tab===t.id?C.primary:C.textLight,fontFamily:F,fontSize:11,fontWeight:700,borderTop:tab===t.id?`3px solid ${C.primary}`:"3px solid transparent"}}>{t.lbl}</button>)}
      </div>


      {/* Sard Publish Card Modal */}
      {statModal==="sardCard"&&<SardPublishCard
        students={students} records={records} sheikhs={sheikhs}
        examScores={examScores} dawraDays={dawraDays}
        courseName={activeCourse?.name||""}
        onClose={()=>setStatModal(null)}
      />}

      {/* StatDetail Modal */}
      {statModal&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.55)",zIndex:9999,display:"flex",alignItems:"flex-end",justifyContent:"center"}} onClick={()=>setStatModal(null)}>
          <div onClick={e=>e.stopPropagation()} style={{background:"#fff",borderRadius:"22px 22px 0 0",width:"100%",maxWidth:540,maxHeight:"80vh",overflow:"auto",padding:"20px 18px 40px",fontFamily:F}}>
            <div style={{width:44,height:5,background:"#e0dbd4",borderRadius:99,margin:"0 auto 14px"}}/>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
              <span style={{fontWeight:900,fontSize:17,color:C.text,fontFamily:F}}>{statModal.title}</span>
              <button onClick={()=>setStatModal(null)} style={{background:"#f5f0e8",border:"none",borderRadius:10,padding:"6px 14px",cursor:"pointer",fontSize:15}}>✕</button>
            </div>
            {/* sections (حضور/غياب) */}
            {statModal.sections&&statModal.sections.map(sec=>(
              <div key={sec.label} style={{marginBottom:16}}>
                <div style={{fontWeight:800,fontSize:14,color:sec.color,fontFamily:F,marginBottom:8,padding:"6px 12px",background:`${sec.color}15`,borderRadius:8}}>
                  {sec.label} ({sec.items.length})
                </div>
                {sec.items.length===0?(
                  <div style={{color:C.textLight,fontSize:13,padding:"8px 12px",fontFamily:F}}>لا يوجد</div>
                ):sec.items.map((item,i)=>(
                  <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 12px",borderBottom:`1px solid ${C.border}`}}>
                    <span style={{fontFamily:F,color:C.text,fontSize:14}}>{item.name}</span>
                    <span style={{fontWeight:700,color:item.color,fontFamily:F,fontSize:13}}>{item.value}</span>
                  </div>
                ))}
              </div>
            ))}
            {/* items عادية */}
            {statModal.items&&statModal.items.map((item,i)=>(
              <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"11px 12px",borderBottom:`1px solid ${C.border}`}}>
                <span style={{fontFamily:F,color:C.text,fontSize:14}}>{item.name}</span>
                <span style={{fontWeight:800,color:item.color||C.text,fontFamily:F,fontSize:14}}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirm&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.6)",zIndex:9999,display:"flex",alignItems:"center",justifyContent:"center",padding:20}} onClick={()=>setDeleteConfirm(null)}>
          <div onClick={e=>e.stopPropagation()} style={{background:"#fff",borderRadius:20,padding:"28px 24px",width:"100%",maxWidth:380,fontFamily:F,boxShadow:"0 20px 60px rgba(0,0,0,.4)"}}>
            <div style={{textAlign:"center",marginBottom:20}}>
              <div style={{fontSize:44,marginBottom:8}}>⚠️</div>
              <div style={{fontWeight:900,fontSize:17,color:C.text,marginBottom:6}}>تأكيد الحذف</div>
              <div style={{fontSize:14,color:C.textMid}}>سيتم حذف <b>{deleteConfirm.name}</b> نهائياً</div>
            </div>
            <div style={{marginBottom:16}}>
              <p style={{margin:"0 0 6px",fontSize:13,color:C.textMid,fontWeight:700}}>أدخل كلمة مرور المشرف للتأكيد</p>
              <input type="password" placeholder="••••" value={deletePass} onChange={e=>{setDeletePass(e.target.value);setDeleteErr("");}}
                style={{...iSt,border:`2px solid ${deleteErr?"#fca5a5":C.border}`}}/>
              {deleteErr&&<div style={{color:"#dc2626",fontSize:12,marginTop:4,fontFamily:F}}>{deleteErr}</div>}
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              <button onClick={()=>setDeleteConfirm(null)}
                style={{padding:"12px 0",background:"#f5f0e8",border:"none",borderRadius:12,fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:F,color:C.textMid}}>
                إلغاء
              </button>
              <button onClick={()=>{
                if(deletePass!=="1234"){setDeleteErr("كلمة المرور غلط");return;}
                if(deleteConfirm.type==="student") dispatch({type:"DEL_ST",id:deleteConfirm.id});
                else dispatch({type:"DEL_SH",id:deleteConfirm.id});
                setDeleteConfirm(null);setDeletePass("");
              }}
                style={{padding:"12px 0",background:"linear-gradient(135deg,#dc2626,#991b1b)",color:"#fff",border:"none",borderRadius:12,fontSize:14,fontWeight:800,cursor:"pointer",fontFamily:F}}>
                حذف نهائي
              </button>
            </div>
          </div>
        </div>
      )}

      {modal==="addSt"&&<Sheet title="إضافة طالب" onClose={()=>setModal(null)}>
        <AddStForm sheikhs={sheikhs} onAdd={s=>{dispatch({type:"ADD_ST",s:{...s,id:`st${Date.now()}`}});setModal(null);}}/>
      </Sheet>}
      {modal==="addSh"&&<Sheet title="إضافة شيخ" onClose={()=>setModal(null)}>
        <AddShForm onAdd={s=>{dispatch({type:"ADD_SH",s:{...s,id:`sh${Date.now()}`}});setModal(null);}}/>
      </Sheet>}
      {modal==="newCourse"&&<Sheet title="دورة جديدة" onClose={()=>setModal(null)}>
        <NewCourseForm onAdd={c=>{dispatch({type:"ADD_COURSE",c:{...c,id:`c${Date.now()}`,active:false,archived:false}});setModal(null);}}/>
      </Sheet>}
    </div>
  );
}

// ── Archive View ──
function ArchiveView({course,state,onBack,archRec,archExam,archDawra}){
  const {students,sheikhs}=state;
  const [selSt,setSelSt]=useState(null);
  const sorted=[...students].sort((a,b)=>calcScore(archRec[b.id]||[],archExam[b.id]||0,archDawra[b.id]||0).total-calcScore(archRec[a.id]||[],archExam[a.id]||0,archDawra[a.id]||0).total);
  const avg=Math.round(students.reduce((s,st)=>s+calcScore(archRec[st.id]||[],archExam[st.id]||0,archDawra[st.id]||0).total,0)/students.length);
  if(selSt)return <StudentDetail student={selSt} records={archRec[selSt.id]||[]} examScore={archExam[selSt.id]||0} dawraAttDays={archDawra[selSt.id]||0} sheikhs={sheikhs} onBack={()=>setSelSt(null)} readOnly/>;
  return(
    <div style={{minHeight:"100vh",background:C.bg,fontFamily:F}}>
      <TopBar title={course.name} sub="أرشيف الدورة" onBack={onBack} gradient="linear-gradient(135deg,#374151,#6b7280)"/>
      <div style={{padding:"14px 14px 30px",maxWidth:560,margin:"0 auto"}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14}}>
          <StatBox label="متوسط النتيجة" val={`${avg}%`} color={scoreColor(avg)}/>
          <StatBox label="عدد الطلاب" val={students.length}/>
          <StatBox label="أوجه حفظ" val={rnd(students.reduce((s,st)=>s+calcTotalWujuh(archRec[st.id]||[],"حفظ جديد"),0))} color={C.primary}/>
          <StatBox label="أوجه مراجعة" val={rnd(students.reduce((s,st)=>s+calcTotalWujuh(archRec[st.id]||[],"مراجعة"),0))} color="#2563eb"/>
        </div>
        <p style={{fontWeight:700,color:C.textMid,marginBottom:10,fontSize:14}}>الطلاب — من الأقوى للأضعف</p>
        {sorted.map((st,idx)=>{
          const sc=calcScore(archRec[st.id]||[],archExam[st.id]||0,archDawra[st.id]||0);
          const sheikh=state.sheikhs.find(s=>s.id===st.sheikhId);
          return <Card key={st.id} onClick={()=>setSelSt(st)}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
              <div><span style={{fontWeight:800,color:C.text,fontFamily:F}}>{idx+1}. {st.name}</span>{st.type==="إجازة وسند"&&<span style={{marginRight:6}}><Tag text="إجازة" color="gold"/></span>}</div>
              <span style={{fontWeight:900,fontSize:18,color:scoreColor(sc.total),fontFamily:F}}>{sc.total}%</span>
            </div>
            <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
              <Tag text={`حضور ${sc.halqa}%`} color={sc.halqa>=75?"green":"yellow"}/>
              <Tag text={`اختبار ${archExam[st.id]||0}%`} color="purple"/>
              {sheikh&&<Tag text={sheikh.name} color="beige"/>}
            </div>
          </Card>;
        })}
      </div>
    </div>
  );
}

// ── Small Forms ──
function SetScoresForm({examScore,dawraAttDays,onSave}){
  const [examVal,setExamVal]=useState(examScore||0);
  const [dawraVal,setDawraVal]=useState(dawraAttDays||0);
  const [saved,setSaved]=useState(false);
  const ep=Math.min(100,Math.max(0,Number(examVal)||0));
  const dp=Math.min(MAX_DAWRA_DAYS,Math.max(0,Number(dawraVal)||0));
  function handleSave(){
    onSave(ep,dp);
    setSaved(true);
    setTimeout(()=>setSaved(false),1500);
  }
  return <div>
    <div style={{background:"#eff6ff",borderRadius:12,padding:"12px 14px",marginBottom:16,fontSize:13,color:"#1d4ed8",lineHeight:1.6}}>
      أدخل درجة الاختبار من Google Forms وعدد أيام الدورة — هذه الصلاحية للمشرف فقط
    </div>
    <p style={{margin:"0 0 6px",fontSize:13,color:C.textMid,fontWeight:700,fontFamily:F}}>درجة الاختبار (من 100)</p>
    <input type="number" min="0" max="100" value={examVal} onChange={e=>setExamVal(e.target.value)} style={{...iSt,marginBottom:8}}/>
    <div style={{background:C.border,borderRadius:99,height:10,overflow:"hidden",marginBottom:16}}>
      <div style={{width:`${ep}%`,background:scoreColor(ep),height:"100%",borderRadius:99,transition:"width .4s"}}/>
    </div>
    <p style={{margin:"0 0 6px",fontSize:13,color:C.textMid,fontWeight:700,fontFamily:F}}>أيام حضور الدورة التدريبية (من {MAX_DAWRA_DAYS})</p>
    <input type="number" min="0" max={MAX_DAWRA_DAYS} value={dawraVal} onChange={e=>setDawraVal(e.target.value)} style={{...iSt,marginBottom:8}}/>
    <div style={{background:C.border,borderRadius:99,height:10,overflow:"hidden",marginBottom:16}}>
      <div style={{width:`${(dp/MAX_DAWRA_DAYS)*100}%`,background:C.gold,height:"100%",borderRadius:99,transition:"width .4s"}}/>
    </div>
    <div style={{background:"#f5f0e8",borderRadius:12,padding:"12px 14px",marginBottom:16,fontSize:13,color:C.textMid}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}><span>درجة الاختبار</span><b style={{color:scoreColor(ep)}}>{ep}%</b></div>
      <div style={{display:"flex",justifyContent:"space-between"}}><span>أيام الدورة</span><b style={{color:C.gold}}>{dp} / {MAX_DAWRA_DAYS}</b></div>
    </div>
    <button onClick={handleSave} style={{width:"100%",padding:"13px 0",background:saved?"#16a34a":`linear-gradient(135deg,${C.primary},${C.primary2})`,color:"#fff",border:"none",borderRadius:12,fontSize:15,fontWeight:800,cursor:"pointer",fontFamily:F,transition:"background .3s"}}>
      {saved?"تم الحفظ بنجاح !":"حفظ الدرجات"}
    </button>
  </div>;
}
function AddStForm({sheikhs,defaultSheikhId,onAdd}){
  const [name,setName]=useState("");
  const [type,setType]=useState("حفظ");
  const [sid,setSid]=useState(defaultSheikhId||sheikhs[0]?.id||"");
  const [goal,setGoal]=useState("");
  return <>
    <Inp label="اسم الطالب" value={name} onChange={e=>setName(e.target.value)}/>
    <Sel label="الشيخ" value={sid} onChange={e=>setSid(e.target.value)}>
      {sheikhs.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
    </Sel>
    <div style={{marginBottom:12}}>
      <p style={{margin:"0 0 6px",fontSize:13,color:C.textMid,fontWeight:700,fontFamily:F}}>هدف الطالب</p>
      <input placeholder="مثال: حفظ جزء عم، حفظ القرآن كاملاً..." value={goal} onChange={e=>setGoal(e.target.value)} style={iSt}/>
    </div>
    <div style={{marginBottom:14}}>
      <p style={{margin:"0 0 6px",fontSize:13,color:C.textMid,fontWeight:700,fontFamily:F}}>نوع الطالب</p>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
        {["حفظ","إجازة وسند"].map(t=><PBtn key={t} label={t} active={type===t} onClick={()=>setType(t)}/>)}
      </div>
    </div>
    <button onClick={()=>{if(name)onAdd({name,type,sheikhId:sid,goal:goal||""});}}
      style={{width:"100%",padding:"13px 0",background:`linear-gradient(135deg,${C.primary},${C.primary2})`,color:"#fff",border:"none",borderRadius:12,fontSize:15,fontWeight:800,cursor:"pointer",fontFamily:F}}>
      إضافة
    </button>
  </>;
}
function AddShForm({onAdd}){
  const [name,setName]=useState("");
  return <>
    <Inp label="اسم الشيخ" placeholder="مثال: الشيخ عبدالله المطيري" value={name} onChange={e=>setName(e.target.value)}/>
    <button onClick={()=>{if(name.trim())onAdd({name:name.trim()});}} style={{width:"100%",padding:"13px 0",background:`linear-gradient(135deg,${C.primary},${C.primary2})`,color:"#fff",border:"none",borderRadius:12,fontSize:15,fontWeight:800,cursor:"pointer",fontFamily:F}}>إضافة</button>
  </>;
}
function NewCourseForm({onAdd}){
  const [name,setName]=useState("");
  const [start,setStart]=useState(todayStr());
  const [end,setEnd]=useState("");
  const [halqaDays,setHalqaDays]=useState("37");
  const [dawraDays2,setDawraDays2]=useState("20");
  const [selectedDays,setSelectedDays]=useState(["الأحد","الاثنين","الثلاثاء","الأربعاء"]);
  const [sardDay,setSardDay]=useState("السبت");
  const [wHalqa,setWHalqa]=useState("60");
  const [wDawra,setWDawra]=useState("20");
  const [wExam,setWExam]=useState("15");
  const [wHadith,setWHadith]=useState("5");
  const totalW=(parseFloat(wHalqa)||0)+(parseFloat(wDawra)||0)+(parseFloat(wExam)||0)+(parseFloat(wHadith)||0);
  const valid=name&&start&&end&&Math.abs(totalW-100)<0.01&&(selectedDays.length>0||sardDay);

  return <div>
    <Inp label="اسم الدورة" placeholder="مثال: الدورة الصيفية 2026" value={name} onChange={e=>setName(e.target.value)}/>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10}}>
      <div>
        <p style={{margin:"0 0 5px",fontSize:13,color:C.textMid,fontWeight:700,fontFamily:F}}>تاريخ البداية</p>
        <input type="date" value={start} onChange={e=>setStart(e.target.value)} style={iSt}/>
      </div>
      <div>
        <p style={{margin:"0 0 5px",fontSize:13,color:C.textMid,fontWeight:700,fontFamily:F}}>تاريخ النهاية</p>
        <input type="date" value={end} onChange={e=>setEnd(e.target.value)} style={iSt}/>
      </div>
    </div>
    <div style={{background:"#f5f0e8",borderRadius:12,padding:"14px",marginBottom:12}}>
      <p style={{margin:"0 0 10px",fontWeight:800,fontSize:14,color:C.textMid,fontFamily:F}}>أيام الحلقة الأسبوعية</p>
      {/* اختيار أيام الحلقة العادية */}
      <p style={{margin:"0 0 7px",fontSize:12,color:C.textMid,fontFamily:F}}>أيام الحلقة العادية (كل يوم = نقطة واحدة)</p>
      <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:14}}>
        {["السبت","الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة"].map(day=>(
          <button key={day} onClick={()=>{
            if(day===sardDay){setSardDay(null);return;}
            setSelectedDays(prev=>prev.includes(day)?prev.filter(d=>d!==day):[...prev,day]);
          }}
            style={{padding:"8px 14px",borderRadius:10,border:`2px solid ${selectedDays.includes(day)&&day!==sardDay?C.primary:C.border}`,
              background:selectedDays.includes(day)&&day!==sardDay?`linear-gradient(135deg,${C.primary},${C.primary2})`:"#fff",
              color:selectedDays.includes(day)&&day!==sardDay?"#fff":C.textMid,fontWeight:700,fontSize:13,cursor:"pointer",fontFamily:F}}>
            {day}
          </button>
        ))}
      </div>
      {/* يوم السرد */}
      <div style={{background:"#fef3c7",borderRadius:12,padding:"12px 14px",marginBottom:12}}>
        <p style={{margin:"0 0 8px",fontSize:12,fontWeight:700,color:"#92400e",fontFamily:F}}>يوم السرد (الحضور = نقطتان، الغياب = لا يُحتسب)</p>
        <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
          <button onClick={()=>setSardDay(null)}
            style={{padding:"7px 14px",borderRadius:10,border:`2px solid ${!sardDay?"#d4af37":C.border}`,
              background:!sardDay?"linear-gradient(135deg,#8b6914,#d4af37)":"#fff",
              color:!sardDay?"#fff":C.textMid,fontWeight:700,fontSize:12,cursor:"pointer",fontFamily:F}}>
            بدون يوم سرد
          </button>
          {["السبت","الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة"].map(day=>(
            <button key={day} onClick={()=>{
              setSardDay(day);
              setSelectedDays(prev=>prev.filter(d=>d!==day));
            }}
              style={{padding:"7px 14px",borderRadius:10,border:`2px solid ${sardDay===day?"#d4af37":C.border}`,
                background:sardDay===day?"linear-gradient(135deg,#8b6914,#d4af37)":"#fff",
                color:sardDay===day?"#fff":C.textMid,fontWeight:700,fontSize:12,cursor:"pointer",fontFamily:F}}>
              {day}
            </button>
          ))}
        </div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
        <Inp label="إجمالي أيام الحلقة" value={halqaDays} type="number" onChange={e=>setHalqaDays(e.target.value)}/>
        <Inp label="أيام الدورة التدريبية" value={dawraDays2} type="number" onChange={e=>setDawraDays2(e.target.value)}/>
      </div>
    </div>
    <div style={{background:"#f5f0e8",borderRadius:12,padding:"14px",marginBottom:12}}>
      <p style={{margin:"0 0 4px",fontWeight:800,fontSize:14,color:C.textMid,fontFamily:F}}>النسب المئوية للتقييم</p>
      <p style={{margin:"0 0 10px",fontSize:11,color:C.textLight,fontFamily:F}}>يجب أن يساوي المجموع 100%</p>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
        <Inp label="حضور الحلقة %" value={wHalqa} type="number" onChange={e=>setWHalqa(e.target.value)}/>
        <Inp label="حضور الدورة %" value={wDawra} type="number" onChange={e=>setWDawra(e.target.value)}/>
        <Inp label="الاختبار %" value={wExam} type="number" onChange={e=>setWExam(e.target.value)}/>
        <Inp label="الأحاديث %" value={wHadith} type="number" onChange={e=>setWHadith(e.target.value)}/>
      </div>
      <div style={{background:Math.abs(totalW-100)<0.01?"#dcfce7":"#fee2e2",borderRadius:8,padding:"8px 12px",marginTop:4,fontSize:13,fontWeight:700,color:Math.abs(totalW-100)<0.01?"#166534":"#991b1b",fontFamily:F}}>
        المجموع: {totalW}% {Math.abs(totalW-100)<0.01?"✓":"— يجب أن يساوي 100%"}
      </div>
    </div>
    <button
      onClick={()=>{if(valid)onAdd({name,start,end,maxHalqaDays:parseInt(halqaDays),maxDawraDays:parseInt(dawraDays2),workDays:selectedDays,sardDay,weights:{halqa:parseFloat(wHalqa),dawra:parseFloat(wDawra),exam:parseFloat(wExam),hadith:parseFloat(wHadith)}});}}
      disabled={!valid}
      style={{width:"100%",padding:"13px 0",background:valid?`linear-gradient(135deg,${C.primary},${C.primary2})`:"#ccc",color:"#fff",border:"none",borderRadius:12,fontSize:15,fontWeight:800,cursor:valid?"pointer":"not-allowed",fontFamily:F}}>
      إنشاء الدورة
    </button>
  </div>;
}

// ── Root ──
export default function App(){
  const [user,setUser]=useState(null);
  const [state,dispatch]=useReducer(reducer,INIT);
  useEffect(()=>{
    const l=document.createElement("link");l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800;900&display=swap";document.head.appendChild(l);
    document.body.style.margin="0";document.body.style.direction="rtl";
  },[]);
  if(!user)return <Login sheikhs={state.sheikhs} onLogin={setUser}/>;
  if(user.role==="admin")return <AdminDash state={state} dispatch={dispatch} onLogout={()=>setUser(null)}/>;
  return <SheikhDash user={user} state={state} dispatch={dispatch} onLogout={()=>setUser(null)}/>;
}
