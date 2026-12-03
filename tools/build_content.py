# Builds www/content.json (knowledge items in Arabic and English).
# Edit this file or content.json directly; each item has: ref, lang, type, title, stage, dim, mins, date + summary/sections.
import json, sys
OUT = sys.argv[1]
VERSION = '2026-12-02'
items = []
def add(ref, typ, stage, dim, mins, date, ar, en, **extra):
    for lang, d in (('ar', ar), ('en', en)):
        it = {'ref': ref, 'lang': lang, 'type': typ, 'title': d['title'], 'stage': stage, 'dim': dim,
              'mins': mins, 'date': date, 'summary': d.get('summary', ''), 'sections': d.get('sections', [])}
        it.update(extra)
        items.append(it)
S = lambda h, p=None, **k: dict({'h': h, **({'p': p} if p else {})}, **k)

# ---------- stage guides ----------
STAGES = [
 ('العقل','Mind',
  'الأفكار والمعتقدات حول الهدف تحدد ما يبدو ممكنًا. هذه المرحلة تكشف الأفكار الداعمة والمعيقة، والمعرفة المطلوبة للتقدم.',
  'Your thoughts and beliefs about a goal decide what seems possible. This stage uncovers the thoughts that help or hold you back, and the knowledge you need.',
  'الأفكار تسبق الأفعال؛ فكرة «لن أنجح» وحدها قد توقف أفضل خطة.','Thoughts come before actions; the thought "I won\'t make it" alone can stop the best plan.',
  ['تكرار جملة «لا أستطيع» أو «ليس الآن»','نقص المعلومات عن طريقة تحقيق الهدف','الشعور بأن الهدف بعيد جدًا'],
  ['Repeating "I can\'t" or "not now"','Not knowing how to reach the goal','Feeling the goal is very far away'],
  'هدف الادخار: فكرة «الراتب لا يكفي» تتحول إلى «يمكن البدء بمبلغ صغير ثابت».','Saving goal: "my salary isn\'t enough" becomes "I can start with a small fixed amount".',
  'الفكرة ليست حقيقة ثابتة؛ يمكن اختبارها وتغييرها.','A thought is not a fixed fact; it can be tested and changed.',
  'كتابة فكرة معيقة واحدة، ثم إعادة صياغتها بصيغة داعمة وواقعية.','Write one limiting thought, then rewrite it in a supportive, realistic way.'),
 ('الروح','Spirit',
  'الاستعانة بالله، والتوكل، والدعاء، وربط الهدف بمعنى أكبر من الذات.','Seeking God\'s help, trusting Him, making du\'a, and linking the goal to a meaning bigger than yourself.',
  'المعنى يمنح الصبر حين يضعف الحماس، والاستعانة بالله تخفف ثقل القلق من النتائج.','Meaning gives patience when enthusiasm fades, and seeking God\'s help lightens worry about results.',
  ['الهدف يبدو مهمة جافة بلا معنى','القلق الزائد من النتيجة','فقدان الدافع بعد البداية'],
  ['The goal feels like a dry task','Too much worry about the outcome','Losing motivation after starting'],
  'هدف الرياضة: نية الحفاظ على الصحة كأمانة، ودعاء قبل الخروج للمشي.','Exercise goal: the intention of caring for health as a trust, and a du\'a before going for a walk.',
  'النية الواضحة تحوّل الهدف من مهمة إلى معنى.','A clear intention turns a goal from a task into a meaning.',
  'كتابة نية واضحة للهدف في جملة أو جملتين.','Write a clear intention for the goal in one or two sentences.'),
 ('النفس','Self',
  'النفس هي منظومة القيم والصورة التي نريد أن نكونها. حين يتوافق الهدف مع القيم يصبح الالتزام أسهل وأصدق.','The self is your system of values and the person you want to be. When a goal fits your values, commitment becomes easier and more honest.',
  'الهدف المتوافق مع القيم يُلتزم به دون صراع داخلي.','A goal that fits your values is kept without inner conflict.',
  ['تأجيل الهدف رغم أهميته','الشعور بأن الهدف «مفروض» من الخارج','تعارض الهدف مع أولويات أخرى'],
  ['Putting the goal off despite its importance','Feeling the goal is imposed from outside','The goal clashing with other priorities'],
  'هدف التعلّم مرتبط بقيمة «النمو»، وجملة الهوية: «أنا شخص يتعلم كل يوم».','A learning goal linked to "growth", with the identity sentence "I am someone who learns every day".',
  'السؤال الأقوى: من الشخص الذي يحقق هذا الهدف بسهولة؟','The strongest question: who is the person who reaches this goal with ease?',
  'جملة هوية: «أنا شخص ___» تعبّر عن القيمة التي يحتاجها الهدف.','An identity sentence: "I am someone who ___" expressing the value your goal needs.'),
 ('المشاعر','Emotions',
  'كل هدف تصاحبه مشاعر: حماس، وخوف، وتردد. تسمية هذه المشاعر وفهمها يقلل من سيطرتها.','Every goal comes with feelings: excitement, fear and hesitation. Naming and understanding them reduces their grip.',
  'المشاعر غير المفهومة تتحول إلى مقاومة وتأجيل.','Feelings we don\'t understand turn into resistance and putting things off.',
  ['التأجيل المتكرر دون سبب واضح','التوتر عند التفكير في الهدف','الحماس الشديد ثم التوقف المفاجئ'],
  ['Repeated delays with no clear reason','Tension when thinking about the goal','Strong enthusiasm, then a sudden stop'],
  'خوف من الفشل في هدف مهني يُسمّى بوضوح، مع خطة: «إذا ظهر الخوف، أبدأ بخطوة 5 دقائق».','A fear of failing at a career goal is named clearly, with a plan: "if the fear shows up, I start with a 5-minute step".',
  'الشعور الذي نسمّيه نستطيع التعامل معه.','A feeling we can name is a feeling we can handle.',
  'تسمية خوف واحد، وكتابة أسوأ احتمال وطريقة التعامل معه لو حدث.','Name one fear, write the worst case and how you would handle it.'),
 ('الجسد','Body',
  'الجسد هو الأداة التي يتحقق بها الهدف. النوم والحركة والتغذية تؤثر مباشرة على الطاقة والتركيز.','Your body is the tool you reach your goal with. Sleep, movement and food directly affect energy and focus.',
  'بلا طاقة لا تكفي الإرادة؛ النوم والحركة أساس أي تغيير.','Without energy, willpower isn\'t enough; sleep and movement underpin any change.',
  ['التعب الدائم','قلة النوم أو اضطرابه','ضعف التركيز في نهاية اليوم'],
  ['Constant tiredness','Short or broken sleep','Poor focus at the end of the day'],
  'هدف مالي: النوم مبكرًا يقلل الشراء الليلي العشوائي.','A money goal: going to bed earlier cuts random late-night shopping.',
  'الطاقة تُدار ولا تُستنزف.','Energy is managed, not drained.',
  'ملاحظة النوم والطاقة 3 أيام وكتابة الملاحظات.','Track your sleep and energy for 3 days and note what you see.'),
 ('السلوك','Behaviour',
  'هنا تتحول الرغبة إلى فعل: خطوات صغيرة جدًا، مرتبطة بعادة موجودة، تتكرر حتى تصبح جزءًا من اليوم.','This is where wanting becomes doing: tiny steps, linked to an existing habit, repeated until they\'re part of your day.',
  'السلوك المتكرر هو ما يصنع النتائج، وليس الحماس المؤقت.','Repeated behaviour produces results, not temporary enthusiasm.',
  ['خطط كثيرة وتنفيذ قليل','البدء بخطوات كبيرة ثم التوقف','غياب وقت ثابت للهدف'],
  ['Many plans, little doing','Starting big, then stopping','No fixed time for the goal'],
  '«بعد صلاة العشاء أقرأ 10 دقائق» بدل «سأقرأ أكثر».','"After Isha I read for 10 minutes" instead of "I\'ll read more".',
  'خطوة صغيرة تتكرر أقوى من خطوة كبيرة تتوقف.','A small step you repeat beats a big step you stop.',
  'تصميم العادة: بعد ___ أقوم بـ ___ لمدة ___.','Design the habit: after ___ I will ___ for ___.'),
 ('الواقع','Reality',
  'تهيئة العالم المحيط: الموارد، والأشخاص الداعمون، والبيئة، والفرص، حتى يصبح الهدف قابلًا للتحقق.','Preparing the world around you: resources, supportive people, environment and opportunities, so the goal becomes achievable.',
  'البيئة المناسبة تجعل الخطوة الصحيحة هي الأسهل، وتقلل الاعتماد على قوة الإرادة.','The right environment makes the right step the easiest one and reduces reliance on willpower.',
  ['مشتتات كثيرة في المكان','غياب أشخاص داعمين','نقص الأدوات أو الموارد'],
  ['Lots of distractions around you','No supportive people','Missing tools or resources'],
  'هدف القراءة: كتاب بجانب السرير والهاتف خارج الغرفة.','A reading goal: a book by the bed and the phone outside the room.',
  'البيئة المناسبة تجعل الخطوة الصحيحة هي الأسهل.','The right environment makes the right step the easiest one.',
  'خريطة دعم: 3 أشخاص + 3 موارد + فرصة واحدة.','A support map: 3 people + 3 resources + 1 opportunity.'),
]
for i, (an, en_, al, el, aw, ew, asg, esg, aex, eex, ai, ei, ae, ee) in enumerate(STAGES):
    add(f'stage-{i}', 'stage', i, None, 3, '2026-10-01',
        {'title': an, 'summary': al, 'sections': [S('لماذا هي مهمة؟', aw), S('علامات الحاجة إليها', list=asg), S('مثال عملي', aex, style='example'), {'style':'note','p':'💡 الفكرة الأساسية: '+ai}, S('⚡ تمرين سريع', ae, style='tool')]},
        {'title': en_, 'summary': el, 'sections': [S('Why it matters', ew), S('Signs you need it', list=esg), S('Example', eex, style='example'), {'style':'note','p':'💡 Key idea: '+ei}, S('⚡ Quick exercise', ee, style='tool')]})

# ---------- tools ----------
def tool(ref, icon, stage, date, a, e):
    add(ref, 'tool', stage, None, 3, date,
        {'title': a[0], 'summary': a[1], 'sections': [S('متى تُستخدم؟', a[2]), S('الخطوات', steps=a[3]), S('مثال', a[4], style='example')]},
        {'title': e[0], 'summary': e[1], 'sections': [S('When to use it', e[2]), S('Steps', steps=e[3]), S('Example', e[4], style='example')]},
        icon=icon, applyStage=stage)
tool('tool-woop','🌟',3,'2026-10-05',
 ('تمرين WOOP','تفاؤل واقعي يتغلب على العوائق: أمنية ← نتيجة ← عائق ← خطة.','عند الحماس للهدف مع تعثر متكرر.',['الأمنية: هدف واحد محدد','النتيجة: تخيّل أجمل ما سيحدث','العائق: الشعور أو العادة الداخلية التي تعيق','الخطة: إذا ظهر العائق، فسأقوم بـ...'],'أمنية: المشي يوميًا. العائق: التعب بعد العمل. الخطة: إذا ظهر التعب، أمشي 5 دقائق فقط.'),
 ('WOOP exercise','Realistic optimism that beats obstacles: Wish → Outcome → Obstacle → Plan.','When you\'re keen on a goal but keep stumbling.',['Wish: one specific goal','Outcome: picture the best result','Obstacle: the inner feeling or habit in the way','Plan: if the obstacle shows up, I will…'],'Wish: walk daily. Obstacle: tiredness after work. Plan: if I\'m tired, I walk just 5 minutes.'))
tool('tool-ifthen','🔗',5,'2026-10-05',
 ('خطة «إذا… فسأقوم بـ»','قرار جاهز مسبقًا يربط الخطوة بموقف محدد.','عند نسيان الخطوة أو تأجيلها.',['اختيار موقف ثابت في اليوم (بعد الفطور، بعد الصلاة...)','ربط الخطوة به في جملة واحدة','إضافة الجملة إلى خطة المرحلة'],'إذا انتهيت من العشاء، فسأكتب مصروفات اليوم.'),
 ('"If… then I will" plan','A decision made in advance that links a step to a specific moment.','When you forget or postpone the step.',['Pick a fixed moment in your day (after breakfast, after prayer…)','Link the step to it in one sentence','Add the sentence to the stage plan'],'If I finish dinner, then I will write down today\'s spending.'))
tool('tool-values','💎',2,'2026-10-05',
 ('اكتشاف القيم','لماذا يهم هذا الهدف حقًا؟','عند الشعور بأن الهدف بلا روح أو مفروض.',['اختيار أهم 3 قيم','ربط الهدف بقيمة واحدة منها','كتابة جملة هوية: «أنا شخص ___»'],'قيمة «الأسرة» ← هدف الادخار ← «أنا شخص يحمي أمان أسرته».'),
 ('Discover your values','Why does this goal really matter?','When the goal feels lifeless or imposed.',['Choose your top 3 values','Link the goal to one of them','Write an identity sentence: "I am someone who ___"'],'"Family" → saving goal → "I am someone who protects my family\'s security".'))
tool('tool-shrink','🪜',None,'2026-10-05',
 ('تصغير الخطوة','حين يصعب الالتزام، صغّر الخطوة بدل أن تتركها.','عند انخفاض نسبة التنفيذ عن 50%.',['اختيار الخطوة الأقل تنفيذًا','تقليلها لنصف حجمها أو مدتها','الالتزام بالنسخة الصغيرة أسبوعًا'],'من «30 دقيقة مشي» إلى «10 دقائق مشي».'),
 ('Shrink the step','When commitment is hard, shrink the step instead of dropping it.','When execution falls below 50%.',['Pick the step you do least','Cut it to half its size or length','Stick with the small version for a week'],'From "30-minute walk" to "10-minute walk".'))
tool('tool-support','🗺️',6,'2026-10-05',
 ('خريطة الدعم','من وما الذي يساعد؟','عند الشعور بالوحدة في الطريق أو نقص الموارد.',['3 أشخاص يمكن أن يدعموا','3 موارد متاحة (وقت، مال، أدوات)','فرصة واحدة يمكن استغلالها'],'صديق يشارك المشي، تطبيق خطوات، حديقة قريبة.'),
 ('Support map','Who and what can help?','When you feel alone on the way or short of resources.',['3 people who could support you','3 available resources (time, money, tools)','1 opportunity to use'],'A friend to walk with, a step-counter app, a nearby park.'))

# ---------- facts ----------
def fact(ref, icon, stage, date, a, e):
    add(ref, 'fact', stage, None, 1, date, {'title': a[0], 'summary': a[1], 'sections': [S('المصدر', a[2])]}, {'title': e[0], 'summary': e[1], 'sections': [S('Source', e[2])]}, icon=icon)
fact('fact-habit','⏳',5,'2026-10-10',('العادة تحتاج وقتًا','دراسة شهيرة وجدت أن الوسيط نحو 66 يومًا، ومراجعة علمية (2024) وجدت أن تكوين العادة الصحية يستغرق غالبًا شهرين أو أكثر، ويختلف كثيرًا بين الناس.','Lally وزملاؤها (2010)؛ ومراجعة منهجية لدراسات تكوين العادات الصحية منشورة عام 2024.'),
 ('Habits take time','A well-known study found a median of about 66 days, and a 2024 review found healthy habits usually take two months or more, varying widely between people.','Lally et al. (2010); a 2024 systematic review of health habit formation studies.'))
fact('fact-miss','🌱',5,'2026-10-10',('التعثر لا يلغي التقدم','تفويت يوم واحد لم يؤثر كثيرًا على تكوين العادة في الدراسات؛ المهم ألا يتكرر الانقطاع.','Lally وزملاؤها (2010).'),
 ('A slip doesn\'t erase progress','Missing a single day did not meaningfully affect habit formation in studies; what matters is not letting the break repeat.','Lally et al. (2010).'))
fact('fact-fresh','🌅',None,'2026-10-10',('البداية الجديدة','بدايات الأسابيع والشهور لحظات يزيد فيها إقبال الناس على أهدافهم؛ استخدمها للعودة بعد التوقف.','Dai وMilkman وRiis (2014): «أثر البداية الجديدة».'),
 ('The fresh start','People turn to their goals more at the start of a week or month; use these moments to come back after a break.','Dai, Milkman & Riis (2014), "The Fresh Start Effect".'))
fact('fact-env','🏡',6,'2026-10-10',('البيئة أقوى من الإرادة','تسهيل الخطوة الصحيحة وتصعيب الخاطئة يغني عن مقاومة يومية.','أبحاث تصميم السلوك والعادات.'),
 ('Environment beats willpower','Making the right step easy and the wrong one harder saves you a daily fight.','Research on behaviour design and habits.'))
fact('fact-plan','📝',5,'2026-10-10',('التحديد يصنع الالتزام','تحديد متى وأين تُنفذ الخطوة («إذا… فسأقوم بـ») يرفع احتمال تنفيذها بوضوح في عشرات الدراسات.','تحليل Gollwitzer وSheeran (2006) لـ 94 دراسة.'),
 ('Being specific builds commitment','Deciding when and where you\'ll act ("if… then I will") clearly raises the chance of following through across dozens of studies.','Gollwitzer & Sheeran (2006), a meta-analysis of 94 studies.'))

# ---------- tips (one per wheel area) ----------
TIPS = [('البداية بتحسين النوم؛ فهو أساس الطاقة والتركيز.','Start by improving your sleep; it is the base of energy and focus.'),
 ('10 دقائق يوميًا بلا هاتف لملاحظة المشاعر وتسميتها.','10 phone-free minutes a day to notice and name your feelings.'),
 ('مهارة واحدة يطلبها سوق العمل، و20 دقيقة تعلّم يوميًا.','One skill the job market wants, and 20 minutes of learning a day.'),
 ('تسجيل المصروفات أسبوعًا واحدًا فقط؛ الوعي يسبق التغيير.','Track your spending for just one week; awareness comes before change.'),
 ('موعد عائلي أسبوعي ثابت لا يُلغى.','A fixed weekly family time that never gets cancelled.'),
 ('لحظة ثابتة يوميًا للذكر أو التأمل في المعنى.','A fixed daily moment for dhikr or reflecting on meaning.'),
 ('سؤال يثير الفضول، وشيء جديد يُتعلّم عنه كل يوم.','One question that sparks curiosity, and something new about it every day.'),
 ('الراحة ليست ترفًا: تخطيط وقت ممتع كتخطيط العمل.','Rest isn\'t a luxury: plan fun time the way you plan work.')]
for d, (a, e) in enumerate(TIPS):
    add(f'tip-{d}', 'tip', None, d, 1, '2026-10-01', {'title': 'نصيحة', 'summary': a}, {'title': 'Tip', 'summary': e})

# ---------- articles ----------
def art(ref, icon, stage, dim, mins, date, a, e):
    add(ref, 'article', stage, dim, mins, date, a, e, icon=icon)
art('a-wheel','🎡',None,None,3,'2026-10-15',
 {'title':'كيف تقرأ عجلة حياتك','summary':'عجلة الحياة أداة لرؤية التوازن بين جوانب الحياة الثمانية. الغاية ليست 10 في كل جانب، بل الانتباه للجوانب المهملة قبل أن تؤثر على الباقي.','sections':[S('ابدأ بالأدنى','الجانب الأقل تقييمًا غالبًا هو المكان الذي تصنع فيه خطوة صغيرة فرقًا كبيرًا.'),S('راقب الاتجاه لا الرقم','مقارنة التقييمات عبر الأسابيع أهم من أي تقييم منفرد. سجل العجلة في «تقاريري» يُظهر ذلك.'),S('الصدق قبل الطموح','تقييم صادق اليوم أفضل من تقييم مُجامِل لا يساعدك على التغيير.')]},
 {'title':'How to read your Wheel of Life','summary':'The Wheel of Life shows the balance between eight areas of life. The aim isn\'t a 10 everywhere, but noticing neglected areas before they affect the rest.','sections':[S('Start with the lowest','Your lowest-rated area is often where a small step makes a big difference.'),S('Watch the trend, not the number','Comparing ratings over weeks matters more than any single rating. The wheel history in Reports shows this.'),S('Honesty before ambition','An honest rating today beats a flattering one that doesn\'t help you change.')]})
art('a-seven','🧭',None,None,3,'2026-10-15',
 {'title':'لماذا 7 مراحل لكل هدف؟','summary':'الهدف لا يتحقق بالخطة وحدها. التغيير الحقيقي يبدأ من الأفكار والقيم والمشاعر والطاقة، ثم يظهر في السلوك والبيئة.','sections':[S('من الداخل إلى الخارج','العقل والروح والنفس والمشاعر تعالج «لماذا» و«ماذا يعيقني»، والجسد والسلوك والواقع تعالج «كيف» و«أين».'),S('نفس المراحل لكل هدف','أيًا كان الهدف، تمر رحلته بالمحطات نفسها، فتتعلم الطريقة مرة وتطبقها على كل أهدافك.')]},
 {'title':'Why 7 stages for every goal?','summary':'A plan alone doesn\'t reach a goal. Real change starts with thoughts, values, feelings and energy, then shows up in behaviour and environment.','sections':[S('From the inside out','Mind, Spirit, Self and Emotions deal with "why" and "what holds me back"; Body, Behaviour and Reality deal with "how" and "where".'),S('The same stages for every goal','Whatever the goal, its journey passes the same stations, so you learn the method once and use it for all your goals.')]})
art('a-blind','👁️',None,None,3,'2026-10-20',
 {'title':'النقاط العمياء: ما لا نراه في أنفسنا','summary':'جوانب لا نراها في أنفسنا بوضوح. ملاحظة التراجعات الهادئة، والفجوة بين الخطة والتنفيذ، تكشف الكثير منها.','sections':[S('التراجع الهادئ','انخفاض درجتين في جانب خلال أسابيع قليلة نادرًا ما نلاحظه وهو يحدث.'),S('الخطة مقابل التنفيذ','حين تكون نسبة التنفيذ منخفضة باستمرار، فالمشكلة غالبًا في حجم الخطوة لا في الإرادة.')]},
 {'title':'Blind spots: what we don\'t see in ourselves','summary':'Parts of ourselves we don\'t see clearly. Noticing quiet declines and the gap between plan and execution reveals many of them.','sections':[S('The quiet decline','A two-point drop in an area over a few weeks is rarely noticed while it happens.'),S('Plan vs execution','When execution stays low, the issue is usually the size of the step, not willpower.')]})
art('a-money-belief','💰',0,3,4,'2026-11-30',
 {'title':'«الراتب لا يكفي»: كيف تختبر معتقدًا ماليًا','summary':'كثير من أفكارنا عن المال لم نختبرها قط. هذه طريقة بسيطة لتحويل المعتقد إلى تجربة صغيرة.','sections':[S('اكتب المعتقد كما هو','مثل: «لا أستطيع الادخار براتبي الحالي».'),S('حوّله إلى تجربة','ادّخر مبلغًا صغيرًا جدًا لمدة شهر واحد، وراقب ما الذي تغيّر فعلًا في حياتك.'),S('قيّم النتيجة','إن لم يتأثر يومك، فالمعتقد كان أقوى من الواقع. ارفع المبلغ تدريجيًا.',style='example')]},
 {'title':'"My salary isn\'t enough": testing a money belief','summary':'Many of our beliefs about money have never been tested. Here is a simple way to turn a belief into a small experiment.','sections':[S('Write the belief as it is','For example: "I can\'t save on my current salary."'),S('Turn it into an experiment','Save a very small amount for one month and notice what actually changed in your life.'),S('Review the result','If your days didn\'t suffer, the belief was stronger than reality. Raise the amount gradually.',style='example')]})
art('a-sleep','🌙',4,0,4,'2026-11-28',
 {'title':'النوم أولًا: لماذا تبدأ الطاقة من الليل','summary':'التوصيات الصحية للبالغين 7 ساعات نوم أو أكثر ليلًا. قلة النوم تضعف التركيز وضبط النفس، فتصعب كل الأهداف الأخرى.','sections':[S('موعد ثابت','النوم والاستيقاظ في وقت متقارب يوميًا يساعد الجسم على الانتظام.'),S('ساعة بلا شاشات','إبعاد الهاتف قبل النوم بنصف ساعة إلى ساعة خطوة صغيرة بأثر كبير.'),S('ابدأ بـ 15 دقيقة','قدّم موعد نومك 15 دقيقة فقط هذا الأسبوع، ثم 15 أخرى.',style='example')]},
 {'title':'Sleep first: why energy starts at night','summary':'Health guidance recommends 7 or more hours of sleep a night for adults. Too little sleep weakens focus and self-control, making every other goal harder.','sections':[S('A steady schedule','Going to bed and waking at similar times each day helps your body settle into a rhythm.'),S('A screen-free hour','Putting the phone away 30–60 minutes before bed is a small step with a big effect.'),S('Start with 15 minutes','Move your bedtime just 15 minutes earlier this week, then another 15.',style='example')]})
art('a-name-feel','💛',3,1,3,'2026-12-01',
 {'title':'سمِّ شعورك: خطوة صغيرة تهدّئ الكثير','summary':'تشير أبحاث «تسمية المشاعر» إلى أن وصف الشعور بالكلمات يخفف حدته. التسمية ليست ضعفًا، بل بداية التعامل معه.','sections':[S('كلمة واحدة تكفي','بدل «أنا متضايق»، جرّب كلمة أدق: قلق، محبَط، مُرهَق، خائف من الحكم.'),S('اربطه بالهدف','اسأل: متى يظهر هذا الشعور تحديدًا وأنا أعمل على هدفي؟'),S('تمرين المساء','3 دقائق كل مساء: ماذا شعرت اليوم؟ وما الذي ساعدني؟',style='tool')]},
 {'title':'Name your feeling: a small step that calms a lot','summary':'"Affect labelling" research suggests that putting a feeling into words softens its intensity. Naming it isn\'t weakness; it\'s where handling it begins.','sections':[S('One word is enough','Instead of "I\'m upset", try something more precise: anxious, frustrated, drained, afraid of being judged.'),S('Link it to the goal','Ask: when exactly does this feeling show up while I work on my goal?'),S('Evening exercise','3 minutes each evening: what did I feel today, and what helped?',style='tool')]})
art('a-habit','🔁',5,None,4,'2026-11-10',
 {'title':'كيف تصمم عادة لا تنساها','summary':'العادة القوية تبدأ صغيرة جدًا وترتبط بشيء تفعله كل يوم أصلًا.','sections':[S('اختر المرساة','عادة موجودة: بعد القهوة، بعد الصلاة، بعد تنظيف الأسنان.'),S('صغّر الخطوة','نسخة تستغرق دقيقتين يصعب الاعتذار عنها.'),S('اجعلها مرئية','ضع ما تحتاجه أمام عينيك، وعلّم الخطوة في «متابعة اليوم».'),S('الصيغة','بعد ___ أقوم بـ ___ لمدة ___.',style='example')]},
 {'title':'How to design a habit you won\'t forget','summary':'A strong habit starts very small and is tied to something you already do every day.','sections':[S('Choose an anchor','An existing habit: after coffee, after prayer, after brushing your teeth.'),S('Shrink the step','A two-minute version that\'s hard to make excuses about.'),S('Make it visible','Keep what you need in sight, and tick the step in Today.'),S('The formula','After ___ I will ___ for ___.',style='example')]})
art('a-support','🤝',6,4,3,'2026-11-05',
 {'title':'لا أحد يتغير وحده','summary':'وجود شخص يعرف هدفك ويسأل عنه يجعل الاستمرار أسهل. اختر داعمًا واحدًا هذا الأسبوع.','sections':[S('من تختار؟','شخص يشجعك دون أن يحكم عليك، ويمكنك التواصل معه بسهولة.'),S('ماذا تطلب؟','طلب محدد: «اسألني كل جمعة هل التزمت بالمشي؟».')]},
 {'title':'Nobody changes alone','summary':'Someone who knows your goal and asks about it makes it easier to keep going. Pick one supporter this week.','sections':[S('Who to choose?','Someone who encourages you without judging, and whom you can reach easily.'),S('What to ask for?','A specific request: "Ask me every Friday whether I kept up my walks."')]})
art('a-intention','🤲',1,5,3,'2026-11-01',
 {'title':'النية: كيف يتحول الهدف إلى معنى','summary':'حين يرتبط الهدف بنية صادقة، يصبح الجهد اليومي عبادة وأجرًا، لا مجرد مهمة.','sections':[S('جدّد النية','قبل الخطوة اليومية، ذكّر نفسك لماذا تفعلها.'),S('الدعاء والتوكل','ابذل جهدك، ثم اترك النتيجة لله بقلب مطمئن.')]},
 {'title':'Intention: how a goal becomes meaning','summary':'When a goal is tied to a sincere intention, daily effort becomes worship and reward, not just a task.','sections':[S('Renew your intention','Before the daily step, remind yourself why you do it.'),S('Du\'a and trust','Do your part, then leave the outcome to God with a settled heart.')]})
art('a-values','💎',2,2,4,'2026-11-12',
 {'title':'لماذا نؤجل ما نقول إنه مهم؟','summary':'التأجيل المتكرر لهدف مهم قد يعني أن الهدف لا يعبّر عن قيمة حقيقية لديك، أو يتعارض مع قيمة أخرى.','sections':[S('اسأل «لماذا» ثلاث مرات','لماذا أريد الترقية؟ لماذا يهمني ذلك؟ تصل غالبًا إلى قيمة مثل الأمان أو النمو.'),S('حل التعارض','إن تعارض الهدف مع قيمة أخرى (كالأسرة)، عدّل الخطة لتحترم القيمتين.')]},
 {'title':'Why do we put off what we say matters?','summary':'Repeatedly postponing an important goal may mean it doesn\'t express a real value of yours, or that it clashes with another one.','sections':[S('Ask "why" three times','Why do I want the promotion? Why does that matter? You often reach a value like security or growth.'),S('Resolve the clash','If the goal clashes with another value (like family), adjust the plan to respect both.')]})
art('a-learn20','📚',0,6,3,'2026-11-18',
 {'title':'20 دقيقة يوميًا تكفي لتتعلم','summary':'التعلم القليل المنتظم يتراكم أكثر من جلسات طويلة متقطعة.','sections':[S('موضوع واحد','اختر مهارة واحدة لثلاثة أشهر بدل خمس مهارات معًا.'),S('وقت ثابت','اربط الـ 20 دقيقة بوقت ثابت، واحفظ ما تتعلمه في «مكتبتي».')]},
 {'title':'20 minutes a day is enough to learn','summary':'A little regular learning adds up to more than long, scattered sessions.','sections':[S('One topic','Pick one skill for three months instead of five at once.'),S('A fixed time','Tie the 20 minutes to a fixed time, and save what you learn in My Library.')]})
art('a-leisure','🎨',5,7,3,'2026-11-20',
 {'title':'الراحة جزء من الخطة','summary':'الترفيه المنتظم ليس هروبًا من الأهداف، بل وقود للاستمرار فيها.','sections':[S('ضعها في الجدول','ساعة أسبوعية لهواية تحبها، بنفس جدية أي موعد عمل.'),S('بلا ذنب','الوقت الممتع المخطط له يقلل الإرهاق ويرفع التركيز بقية الأسبوع.')]},
 {'title':'Rest is part of the plan','summary':'Regular leisure isn\'t an escape from your goals; it\'s fuel for keeping at them.','sections':[S('Put it in the calendar','A weekly hour for a hobby you love, taken as seriously as any work meeting.'),S('Without guilt','Planned fun time reduces burnout and lifts focus for the rest of the week.')]})

json.dump({'version': VERSION, 'note': 'محتوى «معرفتي». حدّث version عند أي تعديل. Knowledge content; bump version on every change.', 'items': items}, open(OUT, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(len(items), 'items')
