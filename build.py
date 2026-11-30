# -*- coding: utf-8 -*-
"""مولّد صفحات منصة عاطف — نفس شكل منصة رنابل (أسود/أحمر/أبيض، زوايا حادة، Noto Kufi)."""
import hashlib, html, pathlib, re

OUT = pathlib.Path('/downloads/atef-site')
WA = '201008807384'
PHONE = '01008807384'

COURSES = [
 {"id":1,"title":"أولى إعدادي","label":"الكورس الأول","stage":"prep-1",
  "desc":"أساس النحو: الجملة الاسمية والنواسخ، أنواع الفعل، والفعل المضارع. من هنا تبدأ القاعدة اللي هتتبني عليها كل اللي بعدها.",
  "lessons":[
   {"t":"المبتدأ والخبر","b":["الجملة الاسمية تبدأ باسم، وتتكوّن من مبتدأ وخبر، وكلاهما مرفوع.","المبتدأ: الاسم اللي بنتكلم عنه. الخبر: اللي بنخبر بيه عنه.","الخبر ممكن يكون مفردًا (الطالبُ مجتهدٌ)، أو جملة (الطالبُ يذاكر)، أو شبه جملة (الطالبُ في الفصل)."],
    "ex":["العلمُ نورٌ","العلمُ: مبتدأ مرفوع بالضمة. نورٌ: خبر مرفوع بالضمة."],
    "q":["ما إعراب (نورٌ) في: «العلمُ نورٌ»؟",["خبر مرفوع","مبتدأ مرفوع","فاعل مرفوع"],0,"الخبر بيكمل معنى المبتدأ، ومرفوع زي المبتدأ."]},
   {"t":"كان وأخواتها","b":["كان وأخواتها أفعال ناسخة ترفع المبتدأ (ويبقى اسمًا لها) وتنصب الخبر (ويبقى خبرًا لها).","من أخواتها: أصبح، أضحى، أمسى، بات، صار، ليس، ما زال، ما دام.","معناها: اقتران الخبر بالمبتدأ بزمن معين (الماضي، الصباح، المساء...)."],
    "ex":["أصبح الجوُّ باردًا","الجوُّ: اسم أصبح مرفوع. باردًا: خبر أصبح منصوب."],
    "q":["ما إعراب (باردًا) في: «أصبح الجوُّ باردًا»؟",["خبر أصبح منصوب","اسم أصبح مرفوع","حال منصوب"],0,"كان وأخواتها ترفع الاسم وتنصب الخبر."]},
   {"t":"إنّ وأخواتها","b":["حروف ناسخة تدخل على الجملة الاسمية فتنصب المبتدأ (اسمها) وترفع الخبر (خبرها).","من أخواتها: إنّ، أنّ، كأنّ، لكنّ، ليت، لعلّ.","المعنى: إنّ وأنّ للتوكيد، كأنّ للتشبيه، لكنّ للاستدراك، ليت للتمني، لعلّ للترجي."],
    "ex":["إنّ العلمَ نورٌ","العلمَ: اسم إنّ منصوب. نورٌ: خبر إنّ مرفوع."],
    "q":["ما إعراب (العلمَ) في: «إنّ العلمَ نورٌ»؟",["اسم إنّ منصوب","خبر إنّ مرفوع","مبتدأ مرفوع"],0,"إنّ وأخواتها تنصب الاسم وترفع الخبر."]},
   {"t":"ظن وأخواتها","b":["أفعال تنصب المبتدأ والخبر مفعولين لها، لأنها داخلة على جملة اسمية.","من أخواتها: ظنّ، حسِب، خال، زعم، رأى (بمعنى اعتقد)، علم، وجد.","المفعول الأول هو المبتدأ في الأصل، والمفعول الثاني هو الخبر."],
    "ex":["ظننتُ الجوَّ باردًا","الجوَّ: مفعول به أول منصوب. باردًا: مفعول به ثانٍ منصوب."],
    "q":["ما إعراب (باردًا) في: «ظننتُ الجوَّ باردًا»؟",["مفعول به ثانٍ منصوب","خبر مرفوع","حال منصوب"],0,"ظن وأخواتها تنصب مفعولين: أصل المبتدأ وأصل الخبر."]},
   {"t":"اللازم والمتعدي","b":["الفعل اللازم يكتفي بفاعله ولا ينصب مفعولًا به: نام، جلس، ذهب، سافر.","الفعل المتعدي ينصب مفعولًا به: كتب، قرأ، شرب، ساعد.","الفعل اللازم لازم دايمًا والمتعدي متعدٍ دايمًا، والمتعدي ممكن يُحذف مفعوله اختصارًا: «كتب الطالبُ».","بعض الأفعال توصل للمفعول بحرف جر: مرّ بـ، ذهب إلى."],
    "ex":["شرب الطفلُ اللبنَ","شرب: فعل متعدٍ. اللبنَ: مفعول به منصوب. (نام الطفلُ) فعل لازم مفيش مفعول."],
    "q":["أي الأفعال الآتية فعل لازم؟",["نام","كتب","قرأ"],0,"نام يكتفي بفاعله، أما كتب وقرأ فينصبان مفعولًا به."]},
   {"t":"المجرد والمزيد","b":["الفعل المجرد: كل حروفه أصلية، زي: كتب، خرج، لعب.","الفعل المزيد: زيد على أصله حرف أو أكتر: أخرج (حرف)، انطلق (حرفان)، استخرج (ثلاثة أحرف).","المجرد الثلاثي ثلاثة أحرف، والرباعي أربعة أحرف."],
    "ex":["استخرج → أصله (خرج) + (است)","خرج: مجرد ثلاثي. استخرج: مزيد بثلاثة أحرف."],
    "q":["الفعل (انطلق) فعل:",["مزيد بحرفين","مزيد بثلاثة أحرف","مجرد"],0,"أصله (طلق) وزيدت عليه (ان)، وهما حرفان."]},
   {"t":"الصحيح والمعتل","b":["الصحيح: خلت حروفه من حروف العلة (ا، و، ي): كتب، شرب، فهم.","المعتل: فيه حرف علة. أنواعه: مثال (وعد: اعتلت الفاء)، أجوف (قال: اعتلت العين)، ناقص (دعا: اعتلت اللام)، لفيف.","الصحيح أنواعه: سالم، مهموز، مضعّف."],
    "ex":["قال / وعد / دعا","قال: معتل أجوف. وعد: معتل مثال. دعا: معتل ناقص."],
    "q":["الفعل (قال) معتل:",["أجوف","ناقص","مثال"],0,"اعتلت حرفه الأوسط (الألف)، فهو أجوف."]},
   {"t":"الفعل المضارع","b":["الفعل المضارع مرفوع دايمًا ما لم يسبقه حرف نصب أو جزم.","النواصب: أن، لن، كي، حتى، لام التعليل. تنصب المضارع بالفتحة.","الجوازم: لم، لمّا، لا الناهية، لام الأمر، إن الشرطية. تجزم المضارع بالسكون.","الأفعال الخمسة تُنصب وتُجزم بحذف النون: يذهبون → لن يذهبوا."],
    "ex":["لن يذهبَ الطالبُ / لم يذهبْ الطالبُ","يذهبَ: منصوب بلن. يذهبْ: مجزوم بلم."],
    "q":["في «لن يذهبَ الطالبُ» الفعل (يذهبَ):",["منصوب بلن","مرفوع","مجزوم بلم"],0,"(لن) حرف نصب، فينصب المضارع بالفتحة."]}
  ]},
 {"id":2,"title":"تانية إعدادي","label":"الكورس الثاني","stage":"prep-2",
  "desc":"الفاعل ونائب الفاعل والمفعول به والحال، وتقديم الخبر وتأخيره. هنا بتفهم مين اللي عمل الفعل ومين اللي وقع عليه.",
  "lessons":[
   {"t":"الفاعل","b":["الفاعل اسم مرفوع يدل على من قام بالفعل.","علامات رفعه: الضمة (الطالبُ)، الواو في جمع المذكر السالم (المعلمون)، الألف في المثنى (المعلمان)، ثبوت النون في الأفعال الخمسة (يذهبون).","الفاعل ممكن يكون اسمًا ظاهرًا، أو ضميرًا متصلًا (كتبتُ)، أو ضميرًا مستترًا (الطالبُ يذاكر)."],
    "ex":["حضر المعلمون مبكرًا","المعلمون: فاعل مرفوع بالواو لأنه جمع مذكر سالم."],
    "q":["في «حضر المعلمون» علامة رفع الفاعل:",["الواو لأنه جمع مذكر سالم","الضمة","ثبوت النون"],0,"جمع المذكر السالم يُرفع بالواو."]},
   {"t":"نائب الفاعل","b":["لما يُبنى الفعل للمجهول ويُحذف الفاعل، بياخد مكانه نائب فاعل مرفوع.","الماضي المبني للمجهول: يُضم أوله ويُكسر ما قبل آخره: كُتِبَ، فُتِحَ.","المضارع المبني للمجهول: يُضم أوله ويُفتح ما قبل آخره: يُكتَبُ، يُفتَحُ."],
    "ex":["كُتِبَ الدرسُ","الدرسُ: نائب فاعل مرفوع بالضمة، والفعل مبني للمجهول."],
    "q":["ما إعراب (الدرسُ) في: «كُتِبَ الدرسُ»؟",["نائب فاعل مرفوع","مفعول به منصوب","فاعل منصوب"],0,"الفعل مبني للمجهول، فالاسم بعده نائب فاعل مرفوع."]},
   {"t":"المفعول به","b":["المفعول به اسم منصوب يدل على من وقع عليه فعل الفاعل.","علامات نصبه: الفتحة (الكتابَ)، الياء في المثنى وجمع المذكر السالم (الكتابين، المعلمين)، الكسرة في جمع المؤنث السالم (الطالباتِ).","الفعل لازم يكون متعديًا عشان ينصب مفعولًا به."],
    "ex":["قرأ الطالبُ الكتابَ","الكتابَ: مفعول به منصوب بالفتحة."],
    "q":["في «أكرم المعلمُ الطلابَ» إعراب (الطلابَ):",["مفعول به منصوب بالفتحة","مفعول به منصوب بالياء","نائب فاعل"],0,"جمع التكسير يُنصب بالفتحة."]},
   {"t":"الحال","b":["الحال اسم منصوب يبيّن هيئة صاحبه وقت وقوع الفعل، ويجيب عن سؤال (كيف؟).","الحال نكرة غالبًا، وصاحب الحال معرفة غالبًا.","ممكن تكون مفردة (مسرورًا)، أو جملة (جاء وهو يبتسم)، أو شبه جملة."],
    "ex":["عاد الطالبُ مسرورًا","مسرورًا: حال منصوب، وصاحب الحال (الطالبُ) فاعل."],
    "q":["ما إعراب (مسرورًا) في: «عاد الطالبُ مسرورًا»؟",["حال منصوب","خبر منصوب","مفعول به"],0,"الحال يبيّن هيئة صاحبه، ومنصوب."]},
   {"t":"تقديم الخبر وتأخيره","b":["الأصل إن المبتدأ يتقدم والخبر يتأخر.","يتقدم الخبر وجوبًا لو كان شبه جملة والمبتدأ نكرة: «في الدار رجلٌ».","يتقدم المبتدأ وجوبًا لو كان من الأسماء اللي ليها الصدارة: أسماء الاستفهام والشرط (من، ما، هذا)."],
    "ex":["في الدار رجلٌ","في الدار: خبر مقدم. رجلٌ: مبتدأ مؤخر مرفوع."],
    "q":["في «في الدار رجلٌ» إعراب (رجلٌ):",["مبتدأ مؤخر مرفوع","خبر مرفوع","فاعل مرفوع"],0,"شبه الجملة خبر مقدم، والاسم بعده مبتدأ مؤخر."]}
  ]},
 {"id":3,"title":"تالتة إعدادي","label":"الكورس الثالث","stage":"prep-3",
  "desc":"دروس الإعدادية اللي بتيجي في الامتحان: الممنوع من الصرف، البدل، التمييز، المفعول المطلق، المشتقات، وأسلوب الشرط.",
  "lessons":[
   {"t":"الممنوع من الصرف","b":["الاسم الممنوع من الصرف لا يُنوَّن، ويُجر بالفتحة بدل الكسرة.","من أسبابه: صيغة منتهى الجموع (مساجد، مصابيح)، العلم المؤنث (فاطمة)، الأعلام الأعجمية (إبراهيم)، وزن أفعل (أحمد).","يُجر بالكسرة لو دخل عليه (ال) أو أُضيف: في المساجدِ، مساجدِ المدينةِ."],
    "ex":["صليتُ في مساجدَ","مساجدَ: مجرور بالفتحة لأنه ممنوع من الصرف."],
    "q":["في «صليتُ في مساجدَ» كلمة (مساجدَ):",["مجرورة بالفتحة لأنها ممنوعة من الصرف","مجرورة بالكسرة","منصوبة"],0,"صيغة منتهى الجموع ممنوعة من الصرف، فتُجر بالفتحة."]},
   {"t":"البدل","b":["البدل تابع يحل محل متبوعه في الإعراب والمعنى.","أنواعه: بدل مطابق (حضر أخوك محمدٌ)، بدل بعض من كل (أكلت الرغيفَ ثلثَه)، بدل اشتمال (أعجبني الطالبُ خُلُقُه)."],
    "ex":["حضر أخوك محمدٌ","محمدٌ: بدل مرفوع من (أخوك)، وعلامة رفعه الضمة."],
    "q":["في «حضر أخوك محمدٌ» إعراب (محمدٌ):",["بدل مرفوع","نعت مرفوع","توكيد"],0,"البدل يتبع المبدل منه في الإعراب."]},
   {"t":"التمييز","b":["التمييز اسم نكرة منصوب يفسّر المبهم من ذات أو نسبة.","تمييز الذات (المقدار): عشرون كتابًا، اشتريت رطلًا زيتًا.","تمييز النسبة: طاب محمدٌ نفسًا، امتلأ الكوبُ ماءً."],
    "ex":["عندي عشرون كتابًا","كتابًا: تمييز منصوب بالفتحة، وفسّر إبهام العدد."],
    "q":["في «عندي عشرون كتابًا» إعراب (كتابًا):",["تمييز منصوب","مفعول به منصوب","حال منصوب"],0,"التمييز يفسّر إبهام العدد، ومنصوب."]},
   {"t":"المفعول المطلق","b":["المفعول المطلق مصدر منصوب من لفظ الفعل، يُذكر لتوكيد الفعل أو بيان نوعه أو عدده.","التوكيد: فرحتُ فرحًا. النوع: انطلق انطلاقَ السهمِ. العدد: دقّ الجرسُ دقتين.","قد ينوب عنه صفته (شكرته كثيرًا) أو مرادفه (قعدت جلوسًا)."],
    "ex":["فرحتُ فرحًا","فرحًا: مفعول مطلق منصوب، وكّد الفعل."],
    "q":["في «فرحتُ فرحًا» إعراب (فرحًا):",["مفعول مطلق منصوب","مفعول به","تمييز"],0,"مصدر منصوب من لفظ الفعل، فهو مفعول مطلق."]},
   {"t":"المشتقات: اسم الفاعل","b":["اسم الفاعل يدل على من فعل الفعل. من الثلاثي على وزن (فاعل): كتب → كاتب.","من غير الثلاثي على وزن مضارعه، بضم أوله وكسر ما قبل آخره: استخرج → مُستخرِج.","يعمل عمل فعله: مرفوعًا (هذا كاتبٌ الدرسَ) ومنصوبًا (رأيت كاتبًا الدرسَ)."],
    "ex":["قال → قائل / استخرج → مُستخرِج","اسم الفاعل من الأجوف (قال) بيبقى على وزن فاعل مع قلب الواو همزة."],
    "q":["اسم الفاعل من الفعل (قال):",["قائل","مقول","قولة"],0,"اسم الفاعل من الأجوف على وزن فاعل: قائل."]},
   {"t":"المشتقات: اسم المفعول","b":["اسم المفعول يدل على من وقع عليه الفعل. من الثلاثي على وزن (مفعول): كتب → مكتوب.","من غير الثلاثي على وزن مضارعه بضم أوله وفتح ما قبل آخره: استخرج → مُستخرَج.","من الأجوف (باع) بيبقى (مبيع)، ومن الناقص (دعا) بيبقى (مدعوّ)."],
    "ex":["كتب → مكتوب / استخرج → مُستخرَج","الدرسُ مكتوبٌ بخط جميل."],
    "q":["اسم المفعول من الفعل (كتب):",["مكتوب","كاتب","كتابة"],0,"اسم المفعول من الثلاثي على وزن مفعول."]},
   {"t":"أسلوب الشرط","b":["أسلوب الشرط: أداة شرط + فعل الشرط + جواب الشرط.","الأدوات الجازمة: إن، من، ما، مهما، متى، أين، أيّ. تجزم فعلين: فعل الشرط وجوابه.","الأدوات غير الجازمة: لو، لولا، إذا (لا تجزم)."],
    "ex":["إن تدرسْ تنجحْ","تدرسْ: فعل شرط مجزوم. تنجحْ: جواب شرط مجزوم."],
    "q":["في «إن تدرسْ تنجحْ» إعراب (تنجحْ):",["مضارع مجزوم لأنه جواب الشرط","مرفوع","منصوب"],0,"(إن) أداة جازمة تجزم فعل الشرط وجوابه."]}
  ]}
]

# مذكرات PDF: تُملأ هنا بعد رفع أي ملف إلى مجلد pdf/
PDFS = [
 {"title":"مذكرة النحو — أولى إعدادي","stage":"أولى إعدادي","lesson":"","file":"pdf/memo-1.pdf","pages":8,"paid":False,"date":"٢٠٢٦-١١-٣٠"},
 {"title":"مذكرة النحو — تانية إعدادي","stage":"تانية إعدادي","lesson":"","file":"pdf/memo-2.pdf","pages":5,"paid":False,"date":"٢٠٢٦-١١-٣٠"},
 {"title":"مذكرة النحو — تالتة إعدادي","stage":"تالتة إعدادي","lesson":"","file":"pdf/memo-3.pdf","pages":7,"paid":False,"date":"٢٠٢٦-١١-٣٠"},
]

# أكواد الاشتراك: تُكتب هنا نصًا، والبناء بيحوّلها لـ SHA-256 قبل النشر
CODES = [
 {"code":"ATEF-2026-DEMO","plan":"شهري","exp":"2026-12-31"},
]

AR = "٠١٢٣٤٥٦٧٨٩"
def ar(n):
    return "".join(AR[int(c)] if c.isdigit() else c for c in str(n))

def esc(s): return html.escape(s, quote=True)

NAV = [("index.html","الرئيسية","home"),("courses.html","الكورسات","courses"),
       ("exam.html","الامتحانات","exam"),("bank.html","بنك الأسئلة","bank"),
       ("library.html","المذكرات","library"),("access.html","الاشتراك","access")]

def header(active):
    links = "".join(
        '<a href="%s"%s>%s</a>' % (h, ' aria-current="page"' if k == active else '', t) for h, t, k in NAV)
    return f"""<header class="site-header">
  <div class="wrap nav">
    <a class="brand" href="index.html">منصة عاطف<i></i></a>
    <button class="nav-toggle" aria-label="القائمة" aria-expanded="false">☰</button>
    <nav class="nav-links">{links}</nav>
    <a class="nav-cta" href="access.html">فعّل كودك</a>
  </div>
</header>"""

def footer():
    return f"""<footer class="foot">
  <div class="wrap grid">
    <div>
      <div class="brand" style="color:#fff">منصة عاطف<i style="display:inline-block;width:6px;height:6px;background:#b3121f;margin-inline-start:5px"></i></div>
      <div>اللغة العربية لكل المراحل — إعداد أ. محمد عاطف.</div>
      <div style="margin-top:8px"><a href="https://wa.me/{WA}">واتساب {PHONE}</a></div>
    </div>
    <div class="links">
      <a href="courses.html">الكورسات</a><a href="exam.html">الامتحانات</a>
      <a href="bank.html">بنك الأسئلة</a><a href="library.html">المذكرات</a><a href="access.html">الاشتراك</a>
    </div>
  </div>
</footer>"""

def page(title, desc, active, body, scripts=""):
    return f"""<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<meta name="theme-color" content="#0b0b0b">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:type" content="website">
<link rel="icon" href="img/favicon.ico">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Kufi+Arabic:wght@400;500;600;700;800&family=Reem+Kufi:wght@400;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/style.css?v=3">
</head>
<body data-page="{active}">
{header(active)}
{body}
{footer()}
<script src="assets/questions.js?v=3"></script>
<script src="assets/codes.js?v=3"></script>
<script src="assets/library.js?v=3"></script>
<script src="assets/app.js?v=3"></script>
{scripts}
</body>
</html>
"""

# ---------------- عدد الأسئلة من ملف البنك ----------------
qs_js = (OUT / "assets/questions.js").read_text(encoding="utf-8")
NQ = len(re.findall(r"\{grade:\s*\d", qs_js))
NL = sum(len(c["lessons"]) for c in COURSES)

# ---------------- الصفحة الرئيسية ----------------
def lesson_url(c, i): return f"course-{c['id']}.html#lesson-{i}"

stages = ""
counts = {1:8, 2:5, 3:7}
for c in COURSES:
    stages += f"""
      <a class="stage" href="course-{c['id']}.html">
        <i></i><b>{c['title']}</b><span>{ar(len(c['lessons']))} دروس · بنك أسئلة · امتحان</span>
      </a>"""

# أحدث الدروس: آخر درسين من كل كورس
tiles = ""
for c in COURSES:
    for i, l in enumerate(c["lessons"][-2:], start=len(c["lessons"]) - 1):
        hot = ' hot' if c["id"] == 3 else ''
        tiles += f"""
      <a class="tile{hot}" href="{lesson_url(c, i)}">
        <div class="top"><span class="tag tag-ink">{c['title']}</span><span class="tag tag-bone">نحو</span></div>
        <h3>{esc(l['t'])}</h3>
        <div class="meta">{c['label']}</div>
        <span class="go">افتح الدرس ←</span>
      </a>"""

index_body = f"""
<main>
  <section class="hero">
    <div class="wrap">
      <div class="hero-grid">
        <div>
          <p class="kicker"><i></i>منصة تعليم اللغة العربية — لكل المراحل</p>
          <h1>منصة عاطف<span class="pt">.</span></h1>
          <p class="lead">شرح النحو درس بدرس، مذكرات PDF، امتحانات بتتصحح فورًا، وبنك أسئلة. كل حاجة مرتبة على المنهج، وتفتح من الموبايل في أي وقت.</p>
          <div class="hero-actions">
            <a class="btn btn-crimson" href="courses.html">ابدأ المذاكرة ←</a>
            <a class="btn btn-light" href="exam.html">جرّب امتحان مجاني</a>
          </div>
        </div>
        <div class="portrait">
          <img src="img/atef.jpg" alt="الأستاذ عاطف">
          <span class="chip">أ. عاطف</span>
          <span class="sq"><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b></span>
        </div>
      </div>
    </div>
  </section>

  <section class="stats-band">
    <div class="wrap">
      <div class="stats">
        <div class="stat"><b>{ar(len(COURSES))}</b><span>كورسات</span></div>
        <div class="stat"><b>{ar(NL)}</b><span>درس مشروح</span></div>
        <div class="stat"><b>{ar(NQ)}</b><span>سؤال في البنك</span></div>
        <div class="stat"><b>فوري</b><span>تصحيح ونتيجة</span></div>
      </div>
    </div>
  </section>

  <section class="sec">
    <div class="wrap">
      <div class="sec-head">
        <div>
          <div class="label"><i></i>المراحل الدراسية</div>
          <h2>اختار مرحلتك</h2>
          <p>كل مرحلة ليها دروسها وبنك أسئلتها وامتحانها، مقسمة على فروع النحو.</p>
        </div>
        <a class="btn btn-line btn-sm" href="courses.html">كل الكورسات</a>
      </div>
      <div class="stages">{stages}
      </div>
    </div>
  </section>

  <section class="sec bone">
    <div class="wrap">
      <div class="panel" style="display:grid;grid-template-columns:1.2fr .8fr;gap:26px;align-items:center">
        <div>
          <div class="label"><i></i>جرّب قبل الاشتراك</div>
          <h2 style="font-size:clamp(24px,3vw,34px);margin:8px 0 10px">امتحان مجاني، من غير تسجيل</h2>
          <p class="mute" style="max-width:52ch">عشرة أسئلة بنظام الامتحان، بوقت محدد، وبتشوف نتيجتك والإجابة الصح لكل سؤال في الآخر. جرّب الأول وبعدين قرر.</p>
          <div class="hero-actions" style="margin-top:18px">
            <a class="btn btn-ink" href="exam.html">ابدأ الامتحان المجاني</a>
            <a class="btn btn-line" href="bank.html">اتفرج على البنك</a>
          </div>
        </div>
        <div style="border:1px solid var(--line);background:#fff;padding:22px;text-align:center">
          <div style="font-size:34px;font-weight:800;line-height:1">{ar(NQ)}</div>
          <div class="mute" style="font-size:13px">سؤال في بنك الأسئلة</div>
          <div style="border-top:1px solid var(--line);margin:14px 0"></div>
          <div style="font-size:34px;font-weight:800;line-height:1">{ar(10)}</div>
          <div class="mute" style="font-size:13px">دقايق في الامتحان</div>
        </div>
      </div>
    </div>
  </section>

  <section class="sec">
    <div class="wrap">
      <div class="sec-head">
        <div>
          <div class="label"><i></i>أحدث الدروس</div>
          <h2>نزل جديد على المنصة</h2>
        </div>
        <a class="btn btn-line btn-sm" href="courses.html">كل الكورسات ←</a>
      </div>
      <div class="tiles">{tiles}
      </div>
    </div>
  </section>

  <section class="sec bone">
    <div class="wrap">
      <div class="sec-head">
        <div>
          <div class="label"><i></i>شهري أو سنوي</div>
          <h2>تفاصيل الاشتراك والدفع</h2>
          <p>اختار الكورس والمدة وقدّم طلب. السعر بيظهر في صفحة الكورس أو تتفق عليه على واتساب. مدة الاشتراك بتبدأ بعد تأكيد التحويل، والتجديد يدوي.</p>
        </div>
      </div>
      <div class="grid g2">
        <div class="panel">
          <h3>أنا طالب</h3>
          <p class="mute" style="font-size:14px">اختار كورسك، أو فعّل كودك لو إنت من طلاب الأستاذ عاطف.</p>
          <div class="hero-actions" style="margin-top:14px">
            <a class="btn btn-ink btn-sm" href="courses.html">اختار الكورس</a>
            <a class="btn btn-line btn-sm" href="access.html">تفعيل كود الطلاب</a>
          </div>
        </div>
        <div class="panel">
          <h3>أنا ولي أمر</h3>
          <p class="mute" style="font-size:14px">لو محتاج تعرف الكورس المناسب لابنك أو بنتك أو تستفسر عن السعر، تواصل مع الأستاذ عاطف.</p>
          <div class="hero-actions" style="margin-top:14px">
            <a class="btn btn-line btn-sm" href="https://wa.me/{WA}?text=السلام%20عليكم%20يا%20أستاذ%20عاطف،%20أنا%20ولي%20أمر%20وعايز%20أعرف%20تفاصيل%20الاشتراك.">استفسار ولي الأمر</a>
          </div>
        </div>
      </div>
      <div class="strip" style="margin-top:14px">
        <b>طرق الدفع:</b> إنستا باي · فودافون كاش على رقم <b>{PHONE}</b> — أكد المبلغ مع الأستاذ على واتساب قبل التحويل.
      </div>
    </div>
  </section>
</main>
"""

(OUT / "index.html").write_text(page("منصة عاطف | اللغة العربية لكل المراحل",
    "منصة أ. محمد عاطف لتعليم اللغة العربية: شرح نحو مرتب لكل درس، مذكرات PDF، بنك أسئلة بتصحيح فوري، وامتحانات بوقت ونتيجة فورية.",
    "home", index_body), encoding="utf-8")

# ---------------- صفحة الكورسات ----------------
cards = ""
for c in COURSES:
    cards += f"""
      <div class="card">
        <div class="label" style="margin-bottom:10px"><i></i>{c['label']}</div>
        <h3>{c['title']}</h3>
        <p>{c['desc']}</p>
        <div class="foot">
          <span class="mute">{ar(len(c['lessons']))} دروس</span>
          <a class="btn btn-ink btn-sm" href="course-{c['id']}.html">ادخل الكورس ←</a>
        </div>
      </div>"""

courses_body = f"""
<main>
  <section class="sec tight" style="background:var(--ink);color:#fff;padding:46px 0">
    <div class="wrap">
      <p class="kicker"><i></i>الكورسات</p>
      <h1 style="font-size:clamp(30px,5vw,54px);letter-spacing:-.02em">كورسات النحو — إعدادي</h1>
      <p style="color:rgba(255,255,255,.72);max-width:60ch;margin-top:12px">تلات كورسات مرتبة على المنهج. كل درس فيه القاعدة والأمثلة وسؤال تدريب بيتصحح فورًا، والمذكرة جاهزة للتحميل.</p>
    </div>
  </section>
  <section class="sec">
    <div class="wrap">
      <div class="grid g3">{cards}
      </div>
      <div class="strip" style="margin-top:26px">
        <b>ملحوظة:</b> الدروس والامتحان وبنك الأسئلة مفتوحين مجانًا. الاشتراك بيفتح المذكرات الكاملة والدروس الجديدة أول ما تنزل.
      </div>
    </div>
  </section>
</main>
"""
(OUT / "courses.html").write_text(page("الكورسات | منصة عاطف",
    "كورسات النحو للمرحلة الإعدادية: أولى وتانية وتالتة إعدادي.", "courses", courses_body), encoding="utf-8")

# ---------------- صفحات الكورسات ----------------
for c in COURSES:
    items = ""
    for i, l in enumerate(c["lessons"], start=1):
        b = "".join(f"<li>{esc(x)}</li>" for x in l["b"])
        q, opts, a, why = l["q"]
        ob = "".join(f'<button type="button" class="opt">{esc(o)}</button>' for o in opts)
        pdf = next((p for p in PDFS if p["lesson"] == l["t"]), None)
        pdflink = (f'<a class="btn btn-bone btn-sm" href="{pdf["file"]}" target="_blank" rel="noopener">تحميل الملزمة PDF</a>'
                   if pdf else "")
        items += f"""
      <details class="lesson" id="lesson-{i}">
        <summary><span class="plus">+</span>{esc(l['t'])}<span class="ln">درس {ar(i)}</span></summary>
        <div class="body">
          <h5>القاعدة</h5>
          <ul>{b}</ul>
          <h5>مثال محلول</h5>
          <div class="example"><b>{esc(l['ex'][0])}</b><br>{esc(l['ex'][1])}</div>
          <div class="quiz" data-answer="{a}" data-why="{esc(why)}">
            <p class="q">{esc(q)}</p>
            <div class="opts">{ob}</div>
            <div class="fb"></div>
          </div>
          {('<div style="margin-top:14px">' + pdflink + '</div>') if pdflink else ''}
        </div>
      </details>"""

    nxt = next((x for x in COURSES if x["id"] == c["id"] + 1), None)
    nav = (f'<a class="btn btn-ink" href="course-{nxt["id"]}.html">الكورس اللي بعده: {nxt["title"]} ←</a>'
           if nxt else '<a class="btn btn-ink" href="exam.html">امتحن نفسك دلوقتي ←</a>')

    body = f"""
<main>
  <section class="sec tight" style="background:var(--ink);color:#fff;padding:46px 0">
    <div class="wrap">
      <p class="kicker"><i></i>{c['label']}</p>
      <h1 style="font-size:clamp(30px,5vw,54px);letter-spacing:-.02em">{c['title']}</h1>
      <p style="color:rgba(255,255,255,.72);max-width:62ch;margin-top:12px">{c['desc']}</p>
      <div class="hero-actions" style="margin-top:20px">
        <a class="btn btn-light btn-sm" href="courses.html">كل الكورسات</a>
        <a class="btn btn-crimson btn-sm" href="exam.html">امتحان على الكورس</a>
        <a class="btn btn-light btn-sm" href="library.html">المذكرات</a>
      </div>
    </div>
  </section>
  <section class="sec">
    <div class="wrap">
      <div class="sec-head">
        <div>
          <div class="label"><i></i>الدروس</div>
          <h2>{ar(len(c['lessons']))} دروس</h2>
          <p>افتح الدرس تقرا القاعدة والمثال، وفي الآخر سؤال بيتصحح لوحده.</p>
        </div>
      </div>
      {items}
      <div class="center" style="margin-top:30px">{nav}</div>
    </div>
  </section>
</main>
"""
    (OUT / f"course-{c['id']}.html").write_text(page(f"{c['title']} | منصة عاطف", c["desc"], "courses", body), encoding="utf-8")

# ---------------- بنك الأسئلة ----------------
bank_body = f"""
<main>
  <section class="sec tight" style="background:var(--ink);color:#fff;padding:46px 0">
    <div class="wrap">
      <p class="kicker"><i></i>بنك الأسئلة</p>
      <h1 style="font-size:clamp(30px,5vw,54px);letter-spacing:-.02em">اتدرّب سؤال سؤال</h1>
      <p style="color:rgba(255,255,255,.72);max-width:60ch;margin-top:12px">اختار الصف وعدد الأسئلة، وكل إجابة بتتصحح فورًا مع سبب الإجابة الصح.</p>
    </div>
  </section>
  <section class="sec">
    <div class="wrap">
      <div class="form-row" style="max-width:720px">
        <select id="grade" class="field">
          <option value="all">كل الصفوف</option>
          <option value="1">أولى إعدادي</option>
          <option value="2">تانية إعدادي</option>
          <option value="3">تالتة إعدادي</option>
        </select>
        <select id="count" class="field">
          <option value="5">٥ أسئلة</option>
          <option value="10" selected>١٠ أسئلة</option>
          <option value="20">٢٠ سؤال</option>
        </select>
        <button id="start" class="btn btn-ink" style="flex:0 0 auto">ابدأ التدريب</button>
      </div>
      <div id="summary" class="strip" style="margin-top:14px;display:none"></div>
      <div id="list" style="margin-top:22px"></div>
    </div>
  </section>
</main>
"""
(OUT / "bank.html").write_text(page("بنك الأسئلة | منصة عاطف",
    "بنك أسئلة النحو للمرحلة الإعدادية بتصحيح فوري وشرح لكل إجابة.", "bank", bank_body), encoding="utf-8")

# ---------------- الامتحان ----------------
exam_body = f"""
<main>
  <section class="sec tight" style="background:var(--ink);color:#fff;padding:46px 0">
    <div class="wrap">
      <p class="kicker"><i></i>امتحان إلكتروني</p>
      <h1 style="font-size:clamp(30px,5vw,54px);letter-spacing:-.02em">امتحن نفسك</h1>
      <p style="color:rgba(255,255,255,.72);max-width:60ch;margin-top:12px">١٠ أسئلة، ١٠ دقايق، والتصحيح فوري. في الآخر بتشوف درجتك والإجابة الصح لكل سؤال.</p>
    </div>
  </section>
  <section class="sec">
    <div class="wrap">
      <div class="form-row" style="max-width:640px">
        <select id="grade" class="field">
          <option value="1">أولى إعدادي</option>
          <option value="2">تانية إعدادي</option>
          <option value="3">تالتة إعدادي</option>
          <option value="all">منهج كامل (مختلط)</option>
        </select>
        <button id="start" class="btn btn-crimson" style="flex:0 0 auto">ابدأ الامتحان</button>
      </div>
      <div id="bar" style="display:none;margin-top:20px" class="strip">
        <span>الوقت الباقي: <span id="timer" class="timer">١٠:٠٠</span></span>
        <span style="margin-inline-start:auto" id="progress"></span>
      </div>
      <div id="list" style="margin-top:22px"></div>
      <div id="submit-wrap" style="display:none;margin-top:20px">
        <button id="submit" class="btn btn-ink">سلّم الامتحان</button>
      </div>
      <div id="result" style="margin-top:24px"></div>
    </div>
  </section>
</main>
"""
(OUT / "exam.html").write_text(page("الامتحان | منصة عاطف",
    "امتحان نحو إلكتروني بوقت محدد وتصحيح فوري.", "exam", exam_body), encoding="utf-8")

# ---------------- المذكرات ----------------
lib_body = f"""
<main>
  <section class="sec tight" style="background:var(--ink);color:#fff;padding:46px 0">
    <div class="wrap">
      <p class="kicker"><i></i>المذكرات</p>
      <h1 style="font-size:clamp(30px,5vw,54px);letter-spacing:-.02em">ملازم PDF للتحميل</h1>
      <p style="color:rgba(255,255,255,.72);max-width:60ch;margin-top:12px">كل مذكرة جاهزة للطباعة، ومقسمة على دروس المنهج.</p>
    </div>
  </section>
  <section class="sec">
    <div class="wrap">
      <div id="pdfs"></div>
      <div class="strip" style="margin-top:26px">
        <b>ملحوظة:</b> المذكرات المعلّمة بـ«للمشتركين» بتتفتح بكود الاشتراك. <a href="access.html" style="border-bottom:1px solid var(--ink)">فعّل كودك</a>
      </div>
    </div>
  </section>
</main>
"""
(OUT / "library.html").write_text(page("المذكرات | منصة عاطف",
    "مذكرات النحو PDF للمرحلة الإعدادية.", "library", lib_body), encoding="utf-8")

# ---------------- الاشتراك ----------------
access_body = f"""
<main>
  <section class="sec tight" style="background:var(--ink);color:#fff;padding:46px 0">
    <div class="wrap">
      <p class="kicker"><i></i>الاشتراك</p>
      <h1 style="font-size:clamp(30px,5vw,54px);letter-spacing:-.02em">اشتراك شهري أو سنوي</h1>
      <p style="color:rgba(255,255,255,.72);max-width:62ch;margin-top:12px">الاشتراك بيفتح المذكرات الكاملة والدروس الجديدة. الدفع تحويل على إنستا باي أو فودافون كاش، وبعد التأكيد بوصلك كود بيفتح المحتوى على جهازك.</p>
    </div>
  </section>
  <section class="sec">
    <div class="wrap">
      <div class="grid g2">
        <div class="panel">
          <div class="label" style="margin-bottom:8px"><i></i>الخطة</div>
          <h3>شهري / سنوي</h3>
          <p class="mute" style="font-size:14px">السعر بيتفق عليه مع الأستاذ عاطف على واتساب حسب الصف والمدة. مدة الاشتراك بتبدأ من يوم تأكيد التحويل.</p>
          <a class="btn btn-ink btn-sm" href="https://wa.me/{WA}?text=السلام%20عليكم%20يا%20أستاذ%20عاطف،%20عايز%20أشترك%20في%20المنصة.">اتفق على الاشتراك</a>
        </div>
        <div class="panel bone">
          <div class="label" style="margin-bottom:8px"><i></i>عندك كود؟</div>
          <h3>فعّل كود الطلاب</h3>
          <p class="mute" style="font-size:14px">اكتب الكود اللي وصلك بعد التحويل. الكود شغال على الجهاز اللي هتفتح منه، وبيتقفل في تاريخ الانتهاء.</p>
          <div class="form-row" style="margin-top:6px">
            <input id="code" class="field" placeholder="ATEF-XXXX-XXXX" autocomplete="off" spellcheck="false">
            <button id="activate" class="btn btn-crimson" style="flex:0 0 auto">فعّل</button>
          </div>
          <div id="status" style="margin-top:12px;font-size:14px"></div>
        </div>
      </div>
      <div class="strip" style="margin-top:14px">
        <b>طرق الدفع:</b> إنستا باي · فودافون كاش على رقم <b>{PHONE}</b> — أكد المبلغ مع الأستاذ على واتساب قبل التحويل.
      </div>
    </div>
  </section>
</main>
"""
(OUT / "access.html").write_text(page("الاشتراك | منصة عاطف",
    "اشتراك شهري وسنوي في منصة عاطف وتفعيل كود الطلاب.", "access", access_body), encoding="utf-8")

# ---------------- codes.js ----------------
lines = ["/* أكواد الاشتراك — مخزّنة كـ SHA-256 (النص الأصلي مش موجود في الموقع) */", "var CODES = ["]
for c in CODES:
    h = hashlib.sha256(c["code"].strip().upper().encode()).hexdigest()
    lines.append('  {h:"%s", plan:"%s", exp:"%s"},' % (h, c["plan"], c["exp"]))
lines.append("];")
(OUT / "assets/codes.js").write_text("\n".join(lines) + "\n", encoding="utf-8")

# ---------------- library.js ----------------
import json
(OUT / "assets/library.js").write_text(
    "/* مذكرات المنصة — تُضاف هنا وبتظهر في صفحة المذكرات */\nvar PDFS = "
    + json.dumps(PDFS, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")

print("pages ok | lessons", NL, "| questions", NQ, "| pdfs", len(PDFS), "| codes", len(CODES))
