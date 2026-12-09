/**
 * Question bank. Multi-dimensional, NOT a branching tree: every question is an
 * independent statement scored on one axis. Answer on a 5-point scale.
 * `direction: 1` => agreeing raises the positive pole; `direction: -1` => agreeing raises the negative pole.
 */
import type { Question } from '../core/types';

/** 5-point Likert labels. */
export const LIKERT = [
  { value: -2 as const, labelEn: 'Strongly disagree', labelFa: 'کاملاً مخالفم' },
  { value: -1 as const, labelEn: 'Disagree', labelFa: 'مخالفم' },
  { value: 0 as const, labelEn: 'Neutral', labelFa: 'نظری ندارم' },
  { value: 1 as const, labelEn: 'Agree', labelFa: 'موافقم' },
  { value: 2 as const, labelEn: 'Strongly agree', labelFa: 'کاملاً موافقم' },
];

export const QUESTIONS: Question[] = [
  {
    id: 'amb1',
    axis: 'ambition_vs_contentment',
    direction: 1,
    weight: 1,
    text: {
      en: 'I would sacrifice comfort and safety for a chance to create something great or rule well.',
      fa: 'حاضرم آرامش و امنیت خود را برای فرصتِ آفریدن کاری بزرگ یا نیک فرمانروایی کردن فدا کنم.',
    },
  },
  {
    id: 'amb2',
    axis: 'ambition_vs_contentment',
    direction: -1,
    weight: 1,
    text: {
      en: 'A simple, sufficient life satisfies me; I do not need to be first.',
      fa: 'یک زندگی ساده و کافی مرا خشنود می‌کند؛ نیازی ندارم که نفر اول باشم.',
    },
  },
  {
    id: 'amb3',
    axis: 'ambition_vs_contentment',
    direction: 1,
    weight: 1,
    text: {
      en: 'I keep working past what is enough because I want to make my mark.',
      fa: 'حتی پس از رسیدن به حد کافی هم دست از تلاش برنمی‌دارم، چون می‌خواهم نام و نشانی از خود بر جای بگذارم.',
    },
  },
  {
    id: 'amb4',
    axis: 'ambition_vs_contentment',
    direction: -1,
    weight: 1,
    text: {
      en: 'I am content to let others lead and take the glory.',
      fa: 'برایم رضایت‌بخش است که دیگران رهبری کنند و افتخارش را به دست آورند.',
    },
  },

  {
    id: 'oath1',
    axis: 'oath_vs_adaptability',
    direction: 1,
    weight: 1,
    text: {
      en: 'Once I make a promise, I keep it even when it becomes costly.',
      fa: 'وقتی قولی می‌دهم، حتی اگر برایم سنگین تمام شود، بر سر پیمانم می‌مانم.',
    },
  },
  {
    id: 'oath2',
    axis: 'oath_vs_adaptability',
    direction: 1,
    weight: 1,
    text: {
      en: 'A vow is a hard rule; exceptions make oaths meaningless.',
      fa: 'یک پیمان قانونی تغییرناپذیر است؛ قائل شدن استثنا، پیمان را بی‌معنا می‌کند.',
    },
  },
  {
    id: 'oath3',
    axis: 'oath_vs_adaptability',
    direction: -1,
    weight: 1,
    text: {
      en: 'I revise my commitments when new information appears.',
      fa: 'وقتی اطلاعات تازه‌ای به دستم می‌رسد، در تعهدهایم بازنگری می‌کنم.',
    },
  },
  {
    id: 'oath4',
    axis: 'oath_vs_adaptability',
    direction: -1,
    weight: 1,
    text: {
      en: 'Flexibility matters more to me than strict consistency.',
      fa: 'انعطاف‌پذیری برایم مهم‌تر از پایبندی خشک و بی‌تغییر به اصول است.',
    },
  },

  {
    id: 'craft1',
    axis: 'craft_vs_preservation',
    direction: 1,
    weight: 1,
    text: {
      en: 'I love making new things with my hands or my mind.',
      fa: 'آفریدن و ساختن چیزهای تازه با دست یا اندیشه را دوست دارم.',
    },
  },
  {
    id: 'craft2',
    axis: 'craft_vs_preservation',
    direction: 1,
    weight: 1,
    text: {
      en: 'I would reshape a broken system rather than carefully maintain it.',
      fa: 'ترجیح می‌دهم یک ساختار فرسوده و ناکارآمد را از نو بسازم تا اینکه با وسواس سرپایش نگه دارم.',
    },
  },
  {
    id: 'craft3',
    axis: 'craft_vs_preservation',
    direction: -1,
    weight: 1,
    text: {
      en: 'I would rather protect and restore what already exists than create anew.',
      fa: 'ترجیح می‌دهم آنچه را که هست حفظ و بازسازی کنم، نه اینکه چیز تازه‌ای از نو بسازم.',
    },
  },
  {
    id: 'craft4',
    axis: 'craft_vs_preservation',
    direction: -1,
    weight: 1,
    text: {
      en: 'Keeping things stable and intact is my strength.',
      fa: 'پایدار و دست‌نخورده نگه داشتن چیزها نقطه‌ی قوت من است.',
    },
  },

  {
    id: 'sol1',
    axis: 'solitude_vs_fellowship',
    direction: 1,
    weight: 1,
    text: {
      en: 'I think better alone and prefer to carry my own burdens.',
      fa: 'در تنهایی بهتر فکر می‌کنم و ترجیح می‌دهم بار کارها و مشکلاتم را خودم به دوش بکشم.',
    },
  },
  {
    id: 'sol2',
    axis: 'solitude_vs_fellowship',
    direction: 1,
    weight: 1,
    text: {
      en: 'I keep secrets well and do not need close company.',
      fa: 'رازداری خوبی دارم و نیازی به همنشینی نزدیک با دیگران حس نمی‌کنم.',
    },
  },
  {
    id: 'sol3',
    axis: 'solitude_vs_fellowship',
    direction: -1,
    weight: 1,
    text: {
      en: 'I share burdens and rely on trusted companions.',
      fa: 'مسئولیت‌ها و دشواری‌ها را با دیگران شریک می‌شوم و به همراهان مورد اعتمادم تکیه می‌کنم.',
    },
  },
  {
    id: 'sol4',
    axis: 'solitude_vs_fellowship',
    direction: -1,
    weight: 1,
    text: {
      en: 'A fellowship can carry what one person cannot.',
      fa: 'در کنار یک یار می‌توان باری را بر دوش کشید که از توان یک نفر خارج است.',
    },
  },

  {
    id: 'hope1',
    axis: 'hope_vs_doom',
    direction: 1,
    weight: 1,
    text: {
      en: 'Even in darkness I believe things can still turn out well.',
      fa: 'باور دارم که حتی در دل تاریکی هم اوضاع هنوز می‌تواند به نیکی پایان یابد.',
    },
  },
  {
    id: 'hope2',
    axis: 'hope_vs_doom',
    direction: 1,
    weight: 1,
    text: {
      en: 'I act as if the future is not already decided against me.',
      fa: 'طوری رفتار می‌کنم که انگار آینده از پیش به زیان من رقم نخورده است.',
    },
  },
  {
    id: 'hope3',
    axis: 'hope_vs_doom',
    direction: -1,
    weight: 1,
    text: {
      en: 'I sense a tragic fate that effort cannot fully undo.',
      fa: 'حس می‌کنم سرنوشتی تلخ و تراژیک در کار است که هیچ تلاشی نمی‌تواند آن را به کلی تغییر دهد.',
    },
  },
  {
    id: 'hope4',
    axis: 'hope_vs_doom',
    direction: -1,
    weight: 1,
    text: {
      en: 'I tend to expect the worst and prepare for it.',
      fa: 'معمولاً انتظار بدترین حالت را دارم و خودم را برای آن آماده می‌کنم.',
    },
  },

  {
    id: 'lore1',
    axis: 'lore_vs_action',
    direction: 1,
    weight: 1,
    text: {
      en: 'I love learning history, lore, and the reasons things are as they are.',
      fa: 'عاشق یادگیری تاریخ، دانش و فرهنگ عامه و درک چراییِ رخدادها هستم.',
    },
  },
  {
    id: 'lore2',
    axis: 'lore_vs_action',
    direction: 1,
    weight: 1,
    text: {
      en: 'I would study a problem thoroughly before acting.',
      fa: 'پیش از هر اقدامی، مسئله را با دقت و به‌طور کامل بررسی می‌کنم.',
    },
  },
  {
    id: 'lore3',
    axis: 'lore_vs_action',
    direction: -1,
    weight: 1,
    text: {
      en: 'I prefer to act first and figure out details later.',
      fa: 'ترجیح می‌دهم اول دست به کار شوم و جزئیات را بعداً روشن کنم.',
    },
  },
  {
    id: 'lore4',
    axis: 'lore_vs_action',
    direction: -1,
    weight: 1,
    text: {
      en: 'Knowledge is only valuable when it changes what I do.',
      fa: 'دانش تنها زمانی برایم ارزشمند است که در عمل و رفتارم تغییری ایجاد کند.',
    },
  },

  {
    id: 'mercy1',
    axis: 'mercy_vs_vengeance',
    direction: 1,
    weight: 1,
    text: {
      en: 'I forgive enemies if they truly repent.',
      fa: 'اگر دشمنانم واقعاً پشیمان شوند، آن‌ها را می‌بخشم.',
    },
  },
  {
    id: 'mercy2',
    axis: 'mercy_vs_vengeance',
    direction: 1,
    weight: 1,
    text: {
      en: 'Mercy toward the defeated matters more than punishment.',
      fa: 'گذشت و بخشش در حق شکست‌خوردگان مهم‌تر از مجازات آن‌هاست.',
    },
  },
  {
    id: 'mercy3',
    axis: 'mercy_vs_vengeance',
    direction: -1,
    weight: 1,
    text: {
      en: 'A wrong done to me must be answered; I will not forget it.',
      fa: 'بدی‌ای که در حق من شده بی‌پاسخ نمی‌ماند؛ آن را فراموش نمی‌کنم.',
    },
  },
  {
    id: 'mercy4',
    axis: 'mercy_vs_vengeance',
    direction: -1,
    weight: 1,
    text: {
      en: 'I hold grudges and want retribution.',
      fa: 'کینه به دل می‌گیرم و در پی تلافی هستم.',
    },
  },

  {
    id: 'loy1',
    axis: 'loyalty_vs_independence',
    direction: 1,
    weight: 1,
    text: {
      en: 'I stay faithful to kin, friends, and causes even when it is hard.',
      fa: 'حتی در روزهای سخت هم به خویشاوندان، دوستان و آرمان‌هایم وفادار می‌مانم.',
    },
  },
  {
    id: 'loy2',
    axis: 'loyalty_vs_independence',
    direction: 1,
    weight: 1,
    text: {
      en: 'Loyalty to my people or lord comes before my own convenience.',
      fa: 'وفاداری به مردم یا سرورم برایم از آسایش خودم مهم‌تر است.',
    },
  },
  {
    id: 'loy3',
    axis: 'loyalty_vs_independence',
    direction: -1,
    weight: 1,
    text: {
      en: 'I make my own way and do not owe loyalty to any group.',
      fa: 'راه خودم را می‌روم و خود را مدیون وفاداری به هیچ گروهی نمی‌دانم.',
    },
  },
  {
    id: 'loy4',
    axis: 'loyalty_vs_independence',
    direction: -1,
    weight: 1,
    text: {
      en: 'I would break with my kin if my own path demands it.',
      fa: 'اگر مسیر زندگی‌ام ایجاب کند، حاضرم از خویشاوندانم هم جدا شوم.',
    },
  },

  {
    id: 'cour1',
    axis: 'courage_vs_prudence',
    direction: 1,
    weight: 1,
    text: {
      en: 'I will take a great risk to do what is right.',
      fa: 'برای انجام کار درست، حاضرم خطر بزرگی را به جان بخرم.',
    },
  },
  {
    id: 'cour2',
    axis: 'courage_vs_prudence',
    direction: 1,
    weight: 1,
    text: {
      en: 'I dare the impossible when no safer path exists.',
      fa: 'وقتی راه امنی وجود ندارد، دل به دریا می‌زنم و سراغ کار ناممکن می‌روم.',
    },
  },
  {
    id: 'cour3',
    axis: 'courage_vs_prudence',
    direction: -1,
    weight: 1,
    text: {
      en: 'I prefer careful planning and avoid reckless risk.',
      fa: 'برنامه‌ریزی دقیق را ترجیح می‌دهم و از خطرها و بی‌احتیاطی دوری می‌کنم.',
    },
  },
  {
    id: 'cour4',
    axis: 'courage_vs_prudence',
    direction: -1,
    weight: 1,
    text: {
      en: 'Prudence protects those I care about better than bravado.',
      fa: 'دوراندیشی و احتیاط بهتر از بی‌باکی از عزیزانم محافظت می‌کند.',
    },
  },

  {
    id: 'hum1',
    axis: 'humility_vs_pride',
    direction: 1,
    weight: 1,
    text: {
      en: 'I serve without needing to be first or praised.',
      fa: 'بی‌آنکه نیازی به پیش‌افتادن یا ستایش شدن داشته باشم، خدمت می‌کنم.',
    },
  },
  {
    id: 'hum2',
    axis: 'humility_vs_pride',
    direction: 1,
    weight: 1,
    text: {
      en: 'I accept help and admit what I do not know.',
      fa: 'کمک دیگران را می‌پذیرم و به ندانسته‌هایم اقرار می‌کنم.',
    },
  },
  {
    id: 'hum3',
    axis: 'humility_vs_pride',
    direction: -1,
    weight: 1,
    text: {
      en: 'I take pride in my independence and refuse to bow.',
      fa: 'به استقلال خود می‌بالم و سر در برابر کسی خم نمی‌کنم.',
    },
  },
  {
    id: 'hum4',
    axis: 'humility_vs_pride',
    direction: -1,
    weight: 1,
    text: {
      en: 'I will not let others diminish my honor.',
      fa: 'نمی‌گذارم دیگران به شرافت و آبرویم خدشه وارد کنند.',
    },
  },

  {
    id: 'gui1',
    axis: 'guile_vs_candour',
    direction: 1,
    weight: 1,
    text: {
      en: 'I get what I want more reliably by choosing my words and my timing than by asking outright.',
      fa: 'برای رسیدن به خواسته‌ام، انتخاب حساب‌شده‌ی کلمات و زمان مناسب را مؤثرتر از درخواست مستقیم می‌دانم.',
    },
  },
  {
    id: 'gui2',
    axis: 'guile_vs_candour',
    direction: 1,
    weight: 1,
    text: {
      en: 'I keep some of my plans to myself until nobody can stop them.',
      fa: 'بخشی از نقشه‌هایم را پیش خودم نگه می‌دارم تا زمانی که هیچ کس دیگری نتواند جلویشان را بگیرد.',
    },
  },
  {
    id: 'gui3',
    axis: 'guile_vs_candour',
    direction: -1,
    weight: 1,
    text: {
      en: 'When I disagree with someone, I tell them to their face, even when it costs me.',
      fa: 'وقتی با کسی مخالفم، حتی اگر به ضررم تمام شود، رو در رو به خودش می‌گویم.',
    },
  },
  {
    id: 'gui4',
    axis: 'guile_vs_candour',
    direction: -1,
    weight: 1,
    text: {
      en: 'I would rather lose an honest fight than win with a trick.',
      fa: 'ترجیح می‌دهم در نبردی صادقانه ببازم تا با ترفندی برنده شوم.',
    },
  },

  {
    id: 'nat1',
    axis: 'nature_vs_stone',
    direction: 1,
    weight: 1,
    text: {
      en: 'I feel most like myself outdoors, among trees, water or animals.',
      fa: 'بیشترین حس خودم بودن را در فضای باز و میان درخت‌ها، آب یا جانوران دارم.',
    },
  },
  {
    id: 'nat2',
    axis: 'nature_vs_stone',
    direction: 1,
    weight: 1,
    text: {
      en: 'I would rather tend a garden or walk a forest than cross a great city.',
      fa: 'ترجیح می‌دهم باغی را پرورش دهم یا در جنگلی قدم بزنم تا از شهری بزرگ عبور کنم.',
    },
  },
  {
    id: 'nat3',
    axis: 'nature_vs_stone',
    direction: -1,
    weight: 1,
    text: {
      en: 'Stone, metal and well-built halls move me more than any wild landscape.',
      fa: 'سنگ، فلز و تالارهای استوار بیش از هر منظره‌ی طبیعی مرا تحت تأثیر قرار می‌دهند.',
    },
  },
  {
    id: 'nat4',
    axis: 'nature_vs_stone',
    direction: -1,
    weight: 1,
    text: {
      en: 'I would not mind a forest being cut down if a good town or workshop took its place.',
      fa: 'اگر به جای یک جنگل، شهری آباد یا کارگاهی پررونق برپا شود، قطع درختانش را بد نمی‌دانم.',
    },
  },
];
