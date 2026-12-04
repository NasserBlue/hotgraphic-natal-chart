/**
 * Enriched Positive Astrological Knowledge Base (English + Arabic)
 * Grounded directly in your 5 Mastering-the-Zodiac PDFs + HotGraphic Arabic sign articles.
 * Tone: warm, balanced, official, empowering, zero harsh/negative sections.
 */

export const PLANETS = [
  {
    key: "Sun",
    symbol: "☉",
    color: "#d97706",
    tier: "core",
    rank: 1,
    en: {
      name: "Sun",
      attitude: "Emitting outer awareness, vital life-force energy, confidence, creativity, and how you shine in the outer world",
      experiences: "excitement, passion, focus, creativity, expressiveness, outer awareness, will, vitality"
    },
    ar: {
      name: "الشمس",
      attitude: "إشعاع الوعي الخارجي، والطاقة الحيوية، والثقة، والإبداع، والطريقة التي تبرز بها أمام العالم",
      experiences: "الحماس، الشغف، التركيز، الإبداع، التعبير عن الذات، الإرادة، الحيوية"
    }
  },
  {
    key: "Moon",
    symbol: "☽",
    color: "#4f46e5",
    tier: "core",
    rank: 2,
    en: {
      name: "Moon",
      attitude: "Receiving inner awareness, emotional receptivity, deep comfort, security, and the private heart shared with loved ones",
      experiences: "emotion, inner awareness, security, receptiveness, nurturance, caring, comfort"
    },
    ar: {
      name: "القمر",
      attitude: "استقبال الوعي الداخلي، والجانب العاطفي العميق، والأمان، والراحة النفسية التي تظهر للمقربين فقط",
      experiences: "المشاعر، الوعي الداخلي، الأمان العاطفي، الاستقبال، الرعاية، الطمأنينة"
    }
  },
  {
    key: "Mercury",
    symbol: "☿",
    color: "#0284c7",
    tier: "high",
    rank: 3,
    en: {
      name: "Mercury",
      attitude: "Curiosity, rational insight, active learning, and the natural flow of exchanging ideas and information",
      experiences: "curiosity, rationality, insight, thoughts, interactivity, practicality, learning"
    },
    ar: {
      name: "عطارد",
      attitude: "الفضول، والتفكير المنطقي، وحب التعلم المستمر، وتبادل الأفكار والمعلومات",
      experiences: "الفضول، العقلانية، البصيرة، الأفكار، التفاعل، العملية، تبادل المعلومات"
    }
  },
  {
    key: "Venus",
    symbol: "♀",
    color: "#059669",
    tier: "high",
    rank: 4,
    en: {
      name: "Venus",
      attitude: "Enjoyment, harmony, appreciation, attraction, and connecting warmly with what and who brings genuine value",
      experiences: "enjoyment, connectedness, attraction, affinity, pleasure, reciprocity, appreciation"
    },
    ar: {
      name: "الزهرة",
      attitude: "الاستمتاع، والرغبة الإيجابية، والسعادة، والتواصل الدافئ مع ما يقدّره ويستمتع به يومياً",
      experiences: "الاستمتاع، الترابط، الجاذبية، المتعة، التبادلية، الجمال، التقدير"
    }
  },
  {
    key: "Mars",
    symbol: "♂",
    color: "#dc2626",
    tier: "high",
    rank: 5,
    en: {
      name: "Mars",
      attitude: "Unstoppable self-determined drive, courageous initiative, removing barriers, and protecting what matters most",
      experiences: "drive, motivation, intent, removal of barriers, confidence, ambition, attainment, victory"
    },
    ar: {
      name: "المريخ",
      attitude: "الاندفاع القوي، والمبادرة الشجاعة، وإزالة الحواجز، والإصرار على تحقيق الهدف وحماية الذات",
      experiences: "الدافع، الحماس، النية، إزالة العوائق، الثقة، الطموح، الإنجاز، الانتصار"
    }
  },
  {
    key: "Jupiter",
    symbol: "♃",
    color: "#7c3aed",
    tier: "deep",
    rank: 6,
    en: {
      name: "Jupiter",
      attitude: "Envisioning what is possible, expansive optimism, wisdom, and spotting growth opportunities others overlook",
      experiences: "optimism, wisdom, expansion, possibility, opening, adventure, opportunity"
    },
    ar: {
      name: "المشتري",
      attitude: "تصوّر ما هو ممكن، واتساع النظرة، والتفاؤل، والحكمة، واقتناص فرص التطور والتوسع",
      experiences: "التفاؤل، الحكمة، التوسع، الإمكانيات، الانفتاح، الفرص، المغامرة"
    }
  },
  {
    key: "Saturn",
    symbol: "♄",
    color: "#475569",
    tier: "deep",
    rank: 7,
    en: {
      name: "Saturn",
      attitude: "Patient mastery, structured commitment, maturity, steady perseverance, and building things that endure",
      experiences: "discipline, consolidation, patience, hard work, responsibility, maturity, perseverance"
    },
    ar: {
      name: "زحل",
      attitude: "المثابرة الصبورة، والالتزام الجاد، والمسؤولية، والنضج، وبناء أسس ثابتة تدوم طويلاً",
      experiences: "الانضباط، الصبر، الاجتهاد، المسؤولية، الواقعية، النضج، المثابرة"
    }
  },
  {
    key: "Uranus",
    symbol: "♅",
    color: "#0891b2",
    tier: "deep",
    rank: 8,
    en: {
      name: "Uranus",
      attitude: "Fresh originality, liberating breakthroughs, creative reinvention, and welcoming progressive change",
      experiences: "freedom, liberation, breakthrough change, enlightenment, inspiration, originality"
    },
    ar: {
      name: "أورانوس",
      attitude: "التحرر من الجمود، والتجديد المبتكر، والتغيير الجذري الذي يفتح آفاقاً غير تقليدية",
      experiences: "الحرية، التحرر، التغيير الإبداعي، الإلهام، التجديد، الابتكار"
    }
  },
  {
    key: "Neptune",
    symbol: "♆",
    color: "#2563eb",
    tier: "deep",
    rank: 9,
    en: {
      name: "Neptune",
      attitude: "Graceful acceptance, quiet resilience with the unexpected, compassion, intuition, and visionary calm",
      experiences: "faith, acceptance, compassion, visions, stillness, adaptability, spiritual depth"
    },
    ar: {
      name: "نبتون",
      attitude: "التأقلم الهادئ مع المفاجآت، والقبول الواعي، والسكينة، والرحمة، والرؤية الإبداعية العميقة",
      experiences: "القبول، التأقلم، النمو الروحي، التعاطف، الرؤى، السكينة"
    }
  },
  {
    key: "Pluto",
    symbol: "♇",
    color: "#6d28d9",
    tier: "deep",
    rank: 10,
    en: {
      name: "Pluto",
      attitude: "Deep renewal, fearless clarity, releasing outdated patterns, and emerging stronger through transformation",
      experiences: "depth, clarity, transformation, renewal, unveiling truth, fresh beginnings"
    },
    ar: {
      name: "بلوتو",
      attitude: "التحول العميق، وكشف الحقيقة بشفافية، والتحرر من التعلقات القديمة لصنع بدايات أقوى",
      experiences: "العمق، الشفافية، التحول الجذري، كشف الحقيقة، التجدد، البدايات الجديدة"
    }
  }
];

export const SIGNS = [
  {
    index: 0,
    house: 1,
    key: "Aries",
    symbol: "♈",
    elementKey: "Fire",
    rulerKey: "Mars",
    balancingKey: "Libra",
    en: {
      name: "Aries",
      dates: "March 21 – April 19",
      element: "Fire",
      modality: "Cardinal",
      ruler: "Mars",
      balancingSign: "Libra",
      harmoniousSigns: "Leo, Sagittarius, Gemini, Aquarius",
      nameMeaning: "Aries is represented by the Ram — a timeless symbol of courageous leadership, fresh beginnings, and forward momentum.",
      overview: "Aries carries a vibrant spark of initiative and self-confidence. You naturally step forward when others hesitate, bring honest energy into every room, and turn bold ideas into real action with inspiring speed.",
      strengths: [
        "Natural Initiative: You start projects with courage and turn hesitation into momentum.",
        "Direct Honesty: People always know where they stand with your clear, authentic communication.",
        "Resilient Courage: Challenges energize you rather than holding you back.",
        "Independent Spirit: You trust your instincts and inspire confidence in those around you.",
        "Dynamic Vitality: Your enthusiasm uplifts teams and sparks fresh beginnings."
      ],
      uniqueGift: "Pioneering Courage — the rare ability to take the very first bold step and open doors others didn't realize were possible.",
      theme: "Growing self-awareness and confidence through asserting your will into the world",
      balanced: "self-aware, assertive, initiating, daring, direct, active, independent",
      over: "overly hurried, fiercely competitive, impatient with slow paces, pushing too hard at once",
      under: "hesitant to speak up, holding back initiative, waiting too long for permission",
      examples: {
        balanced: "Launching a new idea calmly and clearly, inviting others in while leading confidently from the front.",
        over: "Trying to finish a month-long plan in one afternoon and feeling restless when teammates move at a normal pace.",
        under: "Holding back a brilliant solution in a meeting out of fear of rocking the boat."
      },
      dos: [
        "Speak clearly, honestly, and get straight to the point.",
        "Give them space to lead, initiate, and take ownership.",
        "Celebrate their bold moves and forward momentum.",
        "Keep goals active, fresh, and challenging."
      ],
      donts: [
        "Avoid micromanaging their every step or slowing them down unnecessarily.",
        "Avoid passive hints when a direct, respectful conversation works better.",
        "Avoid trapping them in repetitive routines with no room for initiative.",
        "Avoid dismissing their enthusiasm before hearing their idea out."
      ]
    },
    ar: {
      name: "الحمل",
      dates: "21 مارس – 19 أبريل",
      element: "ناري",
      modality: "قيادي",
      ruler: "المريخ",
      balancingSign: "الميزان",
      harmoniousSigns: "الأسد، القوس، الجوزاء، الدلو",
      nameMeaning: "يُرمز لبرج الحمل بالكبش — وهو رمز أصيل للمبادرة الشجاعة، والبدايات الجديدة، والانطلاق بثقة نحو الأمام.",
      overview: "يحمل برج الحمل شرارة مميزة من المبادرة والثقة بالنفس. تتمتع بطاقة حقيقية تدفعك للتقدم عندما يتردد الآخرون، وتجلب الصراحة والحيوية لكل مكان تدخله، وتحول الأفكار الجريئة إلى خطوات واقعية بسرعة ملهة.",
      strengths: [
        "المبادرة الطبيعية: يبدأ المشاريع بشجاعة ويحول التردد إلى حركة وإنجاز.",
        "الصراحة الواضحة: يقدّر الناس وضوحه وأصالته في التعبير.",
        "الشجاعة والمرونة: التحديات تحفزه وتوقظ أفضل ما فيه.",
        "روح الاستقلالية: يثق بحدسه ويمنح من حوله شعوراً بالقوة.",
        "الحيوية المتجددة: حماسه يرفع طاقة الفريق ويفتح آفاقاً جديدة."
      ],
      uniqueGift: "شجاعة الريادة — القدرة الفريدة على أخذ الخطوة الأولى وفتح طرق جديدة لم يجرؤ غيرك على طرقها.",
      theme: "زيادة الوعي الذاتي والثقة من خلال التعبير عن إرادته في العالم",
      balanced: "يدرك الذات، متحمس، مبادر، جريء، مباشر، نشط، مستقل",
      over: "التسرع، نفاد الصبر عند البطء، الحماس المفرط الذي يضغط على النفس والآخرين",
      under: "التردد في إظهار الرأي، كبت المبادرة، انتظار الإذن من الآخرين",
      examples: {
        balanced: "تقديم فكرة جديدة بهدوء وثقة، وقيادة التنفيذ بروح إيجابية تشجع الفريق.",
        over: "الرغبة في إنهاء مشروع طويل في يوم واحد والشعور بالتوتر من وتيرة الآخرين الهادئة.",
        under: "الاحتفاظ بفكرة ممتازة لنفسك في اجتماع خشية ألا يتقبلها الآخرون."
      },
      dos: [
        "تحدث معه بوضوح ومباشرة واحترام.",
        "امنحه مساحة للمبادرة والقيادة وتحمل المسؤولية.",
        "قدّر خطواته الجريئة وسرعة إنجازه.",
        "حافظ على التجديد والتحدي الإيجابي في الأهداف المشتركة."
      ],
      donts: [
        "تجنب التحكم في تفاصيل خطواته الصغيرة أو تقييد حركته.",
        "تجنب التلميح الغامض حين يكون الحوار الصريح أسرع وأوضح.",
        "تجنب وضعهم في روتين ممل بلا مساحة للتجديد.",
        "تجنب إطفاء حماسه قبل الاستماع الكامل لفكرته."
      ]
    }
  },
  {
    index: 1,
    house: 2,
    key: "Taurus",
    symbol: "♉",
    elementKey: "Earth",
    rulerKey: "Venus",
    balancingKey: "Scorpio",
    en: {
      name: "Taurus",
      dates: "April 20 – May 20",
      element: "Earth",
      modality: "Fixed",
      ruler: "Venus",
      balancingSign: "Scorpio",
      harmoniousSigns: "Virgo, Capricorn, Cancer, Pisces",
      nameMeaning: "Taurus is symbolized by the Bull — representing grounded strength, patience, craftsmanship, and lasting prosperity.",
      overview: "Taurus blends calm reliability with refined taste and practical wisdom. You know how to build lasting value step by step, appreciate genuine quality in life, and provide steady reassurance that people deeply trust.",
      strengths: [
        "Steady Reliability: When you commit to something, people know they can count on you.",
        "Resourceful Builder: You excel at turning effort into durable comfort, stability, and value.",
        "Refined Appreciation: You have a natural eye for quality, aesthetics, and harmony.",
        "Calm Patience: You stay composed under pressure and play the long game wisely.",
        "Warm Loyalty: You nurture lasting relationships built on sincerity and care."
      ],
      uniqueGift: "Enduring Craftsmanship — the ability to patiently cultivate stability, beauty, and real long-term value.",
      theme: "Cultivating self-reliance and the enjoyment of your values through working with the natural world",
      balanced: "self-reliant, resourceful, grateful, sensual, appreciative of quality, supportive, practical",
      over: "holding too tightly to familiar routines, resisting helpful updates, over-focusing on comfort",
      under: "undervaluing your own worth, neglecting rest and enjoyment, doubting your resources",
      examples: {
        balanced: "Steadily saving and building a high-quality project while enjoying peaceful moments with loved ones.",
        over: "Sticking to an old habit even after a simpler, smarter approach becomes clearly available.",
        under: "Working nonstop while forgetting to appreciate your own achievements or reward yourself."
      },
      dos: [
        "Respect their steady pace and give them clear time to decide.",
        "Keep your promises — consistency earns their deepest trust.",
        "Appreciate quality, comfort, and practical results.",
        "Show sincere gratitude for their loyalty and support."
      ],
      donts: [
        "Avoid rushing them into sudden, unannounced changes.",
        "Avoid breaking commitments or offering vague, ungrounded plans.",
        "Avoid pushing aggressively when calm reasoning works far better.",
        "Avoid overlooking the steady care they invest behind the scenes."
      ]
    },
    ar: {
      name: "الثور",
      dates: "20 أبريل – 20 مايو",
      element: "ترابي",
      modality: "ثابت",
      ruler: "الزهرة",
      balancingSign: "العقرب",
      harmoniousSigns: "العذراء، الجدي، السرطان، الحوت",
      nameMeaning: "يُرمز لبرج الثور بالقوة الراسخة والثبات — وهو رمز للإتقان، والصبر، وبناء الوفرة التي تدوم.",
      overview: "يجمع برج الثور بين الهدوء الموثوق والذوق الرفيع والحكمة العملية. تعرف كيف تبني القيمة خطوة بخطوة، وتُقدّر الجودة الحقيقية في الحياة، وتمنح من حوله شعوراً عميقاً بالاستقرار والأمان.",
      strengths: [
        "الموثوقية الثابتة: حين يعد بأمر يثق الجميع بأنه سيُنجزه بإتقان.",
        "بناء القيمة والوفرة: يتقن تحويل الجهد إلى استقرار وموارد دائمة.",
        "الذوق الرفيع: يمتلك حساً طبيعياً للجمال والجودة والتفاصيل الهادئة.",
        "الصبر الهادئ: يبقى متزناً تحت الضغط ويجيد التخطيط بعيد المدى.",
        "الوفاء الدافئ: يبني علاقات طويلة الأمد قائمة على الصدق والاهتمام."
      ],
      uniqueGift: "الإتقان المستدام — قدرته الهادئة على تحويل الأفكار إلى استقرار وجمال وقيمة طويلة الأمد.",
      theme: "زراعة الاعتماد على الذات والاستمتاع بقيمه من خلال العمل مع العالم الطبيعي",
      balanced: "يعتمد على الذات، مبدع، ممتن، حسي، مقدّر للجودة، ثري، مدعوم، مقتصد",
      over: "التمسك الزائد بالروتين المعتاد، وتأجيل التغيير المفيد، والمبالغة في التعلق بالمألوف",
      under: "التقليل من قيمة الذات، وإهمال الراحة والاستمتاع بثمار الجهد",
      examples: {
        balanced: "بناء مشروع متقن بخطوات ثابتة مع الاستمتاع بوقت هادئ ومريح مع الأحباء.",
        over: "الاستمرار على طريقة قديمة رغم ظهور وسيلة أسهل وأفضل بوضوح.",
        under: "العمل المستمر مع نسيان مكافأة نفسك أو تقدير ما أنجزته."
      },
      dos: [
        "احترم وتيرته الهادئة وامنحه وقتاً كافياً لاتخاذ القرار.",
        "التزم بوعودك؛ فالثبات هو أسرع طريق لكسب ثقته العميقة.",
        "قدّر الجودة والنتائج العملية الواضحة.",
        "أظهر الامتنان الصادق لولائه ودعمه المستمر."
      ],
      donts: [
        "تجنب استعجاله أو فرض تغييرات مفاجئة دون تمهيد.",
        "تجنب الوعود غير المدروسة أو الخطط غير الواقعية.",
        "تجنب الضغط الشديد عندما ينجح الحوار الهادئ بسهولة.",
        "تجنب إغفال الجهد الهادئ الذي يقدمه باستمرار."
      ]
    }
  },
  {
    index: 2,
    house: 3,
    key: "Gemini",
    symbol: "♊",
    elementKey: "Air",
    rulerKey: "Mercury",
    balancingKey: "Sagittarius",
    en: {
      name: "Gemini",
      dates: "May 21 – June 20",
      element: "Air",
      modality: "Mutable",
      ruler: "Mercury",
      balancingSign: "Sagittarius",
      harmoniousSigns: "Libra, Aquarius, Aries, Leo",
      nameMeaning: "The name Gemini comes from the Latin word for 'Twins' — symbolizing mental agility, curiosity, and the gift of seeing multiple sides of every idea.",
      overview: "Gemini is gifted with quick intelligence, natural communication, and remarkable adaptability. You learn rapidly, connect ideas across diverse fields, bring fresh lighthearted energy into conversations, and thrive wherever curiosity and learning are alive.",
      strengths: [
        "Sharp Intelligence: You absorb new information rapidly and simplify complex ideas.",
        "Expressive Communication: You speak and write with clarity, wit, and engaging warmth.",
        "Effortless Adaptability: You adjust smoothly to new environments, people, and shifts.",
        "Boundless Curiosity: You love exploring new skills, stories, and perspectives.",
        "Multi-Talented Versatility: You naturally weave multiple interests into creative solutions."
      ],
      uniqueGift: "Living Curiosity & Mental Agility — the rare gift of connecting ideas, people, and knowledge faster than anyone in the room.",
      theme: "Learning about the rational aspects of life through communicating with and learning from others",
      balanced: "inquisitive, curious, sociable, communicative, practical, flexible, lighthearted",
      over: "scattered attention, mental restlessness, talking or over-thinking too fast, switching tracks too soon",
      under: "pulling back from conversation, feeling uninspired, losing interest when life feels monotonous",
      examples: {
        balanced: "Turning a complex topic into a clear, engaging discussion where everyone leaves inspired and informed.",
        over: "Juggling five exciting ideas at once and feeling mentally wired from over-analyzing every angle.",
        under: "Going unusually quiet and detached when stuck in a repetitive routine with no new learning."
      },
      dos: [
        "Engage them in fresh, stimulating conversations and idea sharing.",
        "Give them variety, breathing room, and freedom to explore.",
        "Appreciate their quick humor, curiosity, and mental flexibility.",
        "Focus on the big picture and exciting possibilities together."
      ],
      donts: [
        "Avoid trapping them in rigid, repetitive routines with no variety.",
        "Avoid heavy emotional pressure or overly rigid labels.",
        "Avoid forcing endless tedious micro-details when big-picture thinking shines.",
        "Avoid letting conversations become one-sided or monotonous."
      ]
    },
    ar: {
      name: "الجوزاء",
      dates: "21 مايو – 20 يونيو",
      element: "هوائي",
      modality: "مرن",
      ruler: "عطارد",
      balancingSign: "القوس",
      harmoniousSigns: "الميزان، الدلو، الحمل، الأسد",
      nameMeaning: "اسم «الجوزاء» مشتق من الكلمة اللاتينية التي تعني «التوأمان» — وهو رمز للذكاء المرن، وتعدد المواهب، والقدرة الرائعة على رؤية أكثر من جانب في كل موقف.",
      overview: "يتمتع برج الجوزاء بقوة التواصل وسرعة البديهة والقدرة الفائقة على التكيف. تتعلم بسرعة، وتربط الأفكار والمفاهيم بذكاء لافت، وتضيف روحاً مرحة ومنفتحة لكل حوار، وتتألق في كل بيئة تفتح لك أبواب المعرفة والاستكشاف.",
      strengths: [
        "الذكاء وسرعة الاستيعاب: يفهم المعلومات الجديدة بسرعة ويتعامل مع الأفكار المعقدة بسلاسة.",
        "براعة التواصل: يعبّر عن أفكاره بطلاقة ووضوح ويبني جسوراً سهلة مع الآخرين.",
        "المرونة والتكيف: يتأقلم بسلاسة مع المتغيرات والبيئات الجديدة.",
        "الفضول المعرفي: شغفه بالتعلم يجعل حياته مليئة بالاكتشافات المتجددة.",
        "تعدد المواهب والروح المرحة: يجمع بين تنوع الاهتمامات والقدرة على نشر البهجة."
      ],
      uniqueGift: "الذكاء والفضول الحي — قدرته الفريدة على التقاط الأفكار وربطها وإلهام من حوله بالمعرفة والحوار.",
      theme: "التعلم عن الجوانب العقلانية في الحياة من خلال التواصل مع الآخرين والتعلم منهم",
      balanced: "فضولي، متحمس للتعلم، اجتماعي، متواصل، عملي، مرن، مرح",
      over: "تشتت الانتباه، التسرع الذهني، كثرة التفكير أو الكلام عند زيادة التوتر، وتغيير الاتجاه بسرعة",
      under: "الانسحاب من التواصل، الشعور بالملل وفقدان الشغف عند غياب التجديد",
      examples: {
        balanced: "تبسيط فكرة معقدة في حوار ممتع يجعل الجميع يفهمونها ويخرجون بإلهام جديد.",
        over: "فتح خمسة مشاريع شيّقة في الوقت نفسه والشعور بإرهاق ذهني من كثرة التحليل.",
        under: "الابتعاد والهدوء غير المعتاد عند البقاء طويلاً في روتين مكرر بلا تعلم جديد."
      },
      dos: [
        "شاركه الحوارات الشيّقة والأفكار المتجددة.",
        "امنحه مساحة من التنوع والحرية والاستكشاف.",
        "قدّر سرعة بديهته وروحه المرحة ومرونته.",
        "ركز معه على الصورة الكبيرة والفرص المبتكرة."
      ],
      donts: [
        "تجنب فرض القيود الشديدة عليه أو إبقائه في روتين ممل ومتكرر.",
        "تجنب التسرع في الحكم عليه أو وضعه في قالب ثابت.",
        "تجنب إغراقه في تفاصيل دقيقة مملة بلا رؤية عامة.",
        "تجنب الإفراط في الضغط العاطفي الثقيل والمباشر."
      ]
    }
  },
  {
    index: 3,
    house: 4,
    key: "Cancer",
    symbol: "♋",
    elementKey: "Water",
    rulerKey: "Moon",
    balancingKey: "Capricorn",
    en: {
      name: "Cancer",
      dates: "June 21 – July 22",
      element: "Water",
      modality: "Cardinal",
      ruler: "Moon",
      balancingSign: "Capricorn",
      harmoniousSigns: "Scorpio, Pisces, Taurus, Virgo",
      nameMeaning: "Cancer is symbolized by the protective Crab — representing deep emotional intelligence, loyalty, and the instinct to create safety and belonging.",
      overview: "Cancer combines sharp intuition with heartfelt warmth and devotion. You sense what people feel before they speak, create welcoming spaces where others feel genuinely cared for, and protect your loved ones with quiet strength.",
      strengths: [
        "Deep Emotional Intelligence: You read subtle feelings and unspoken needs with remarkable accuracy.",
        "Genuine Nurturing Care: People feel safe, heard, and supported around you.",
        "Fierce Loyalty: You stand faithfully beside the people and values you cherish.",
        "Intuitive Wisdom: Your inner compass guides you well in people and life decisions.",
        "Reflective Depth: You honor meaningful memories, roots, and lasting bonds."
      ],
      uniqueGift: "Heartfelt Intuition — the ability to create emotional sanctuary and understand others at a soul-deep level.",
      theme: "Embracing your feelings and sentiments through caring for and nurturing others",
      balanced: "receptive, accepting, nurturing, caring, gentle, protective, reflective",
      over: "worrying too much about loved ones, feeling extra sensitive, holding onto past hurts too long",
      under: "retreating into your shell, guarding feelings tightly, stepping back from closeness",
      examples: {
        balanced: "Noticing a friend is overwhelmed and offering calm, thoughtful support without being asked.",
        over: "Replaying a minor remark all evening out of deep care for how someone feels about you.",
        under: "Pulling back quietly and saying 'I'm fine' when you actually need gentle reassurance."
      },
      dos: [
        "Build genuine trust with warmth, kindness, and consistency.",
        "Listen attentively to their feelings without rushing to dismiss them.",
        "Respect their home, family, and personal privacy.",
        "Offer sincere appreciation for the care they give."
      ],
      donts: [
        "Avoid harsh criticism or cold, dismissive remarks.",
        "Avoid taking their loyalty or emotional care for granted.",
        "Avoid pushing them to open up before they feel emotionally safe.",
        "Avoid mocking memories, traditions, or people they love."
      ]
    },
    ar: {
      name: "السرطان",
      dates: "21 يونيو – 22 يوليو",
      element: "مائي",
      modality: "قيادي",
      ruler: "القمر",
      balancingSign: "الجدي",
      harmoniousSigns: "العقرب، الحوت، الثور، العذراء",
      nameMeaning: "يُرمز لبرج السرطان بالحماية والاحتواء — وهو رمز للذكاء العاطفي العميق، والوفاء، وبناء الأمان والانتماء.",
      overview: "يجمع برج السرطان بين الحدس القوي والدفء الإنساني الصادق. تشعر بما يدور في نفوس الآخرين قبل أن يتحدثوا، وتصنع بيئة آمنة يشعر فيها من حوله بالراحة والاحتواء، وتحمي من تحب بقوة هادئة.",
      strengths: [
        "الذكاء العاطفي العميق: يقرأ المشاعر الدقيقة واحتياجات الآخرين بحدس لافت.",
        "الرعاية والاحتواء الصادق: يشعر الناس بالأمان والإنصات الحقيقي بجانبه.",
        "الوفاء الأصيل: يقف بثبات وإخلاص مع من تحب ومع قيمه.",
        "حكمة الحدس: بوصلته الداخلية تساعدك في فهم الناس والمواقف.",
        "العمق والتأمل: يقدّر الروابط الحقيقية والجذور والذكريات الثمينة."
      ],
      uniqueGift: "الحدس القلبي — قدرته النادرة على فهم مشاعر الآخرين بعمق ومنحهم شعوراً فورياً بالأمان.",
      theme: "اعتناق مشاعرك من خلال العناية والتربية للآخرين",
      balanced: "استقبالي، قبول، رعاية، لطيف، حماية، تأملي",
      over: "الحساسية الزائدة، كثرة القلق على المقربين، التمسك بمواقف الماضي لفترة طويلة",
      under: "الانسحاب الهادئ داخل القوقعة، التحفظ الدفاعي، إخفاء المشاعر الحقيقية",
      examples: {
        balanced: "ملاحظة إرهاق صديق وتقديم دعم هادئ ولطيف يشعره فوراً بالارتياح.",
        over: "التفكير طويلاً في تعليق عابر بسبب شدة اهتمامك بمشاعر من تحب.",
        under: "الابتعاد بصمت وقول «أنا بخير» بينما تحتاج في الحقيقة إلى طمأنة دافئة."
      },
      dos: [
        "ابنِ الثقة بالدفء واللطف والاهتمام الصادق.",
        "استمع لمشاعره بإنصات حقيقي دون استعجال.",
        "احترم خصوصيته وبيته وأسرته.",
        "عبّر عن تقديرك الدائم لرعايته ووفائه."
      ],
      donts: [
        "تجنب النقد القاسي أو الأسلوب البارد المتجاهل للمشاعر.",
        "تجنب اعتبار اهتمامه ووفائه أمراً مفروغاً منه.",
        "تجنب الضغط عليه للبوح قبل أن يشعر بالأمان الكامل.",
        "تجنب التقليل من قيمة ذكرياته أو الأشخاص المقربين منهم."
      ]
    }
  },
  {
    index: 4,
    house: 5,
    key: "Leo",
    symbol: "♌",
    elementKey: "Fire",
    rulerKey: "Sun",
    balancingKey: "Aquarius",
    en: {
      name: "Leo",
      dates: "July 23 – August 22",
      element: "Fire",
      modality: "Fixed",
      ruler: "Sun",
      balancingSign: "Aquarius",
      harmoniousSigns: "Aries, Sagittarius, Gemini, Libra",
      nameMeaning: "Leo is symbolized by the Lion — representing radiant confidence, big-hearted generosity, creative leadership, and warm dignity.",
      overview: "Leo brings natural light, creativity, and generous warmth wherever you go. You inspire others simply by being authentically expressive, take pride in doing meaningful work well, and uplift everyone in your circle with loyalty and enthusiasm.",
      strengths: [
        "Creative Self-Expression: You bring originality, flair, and life to every project.",
        "Warm Generosity: You give freely with an open heart and love seeing others succeed.",
        "Natural Leadership: Your confidence and presence naturally rally people around a vision.",
        "Playful Joy: You turn ordinary moments into memorable, uplifting experiences.",
        "Loyal Dignity: You stand proudly and faithfully by the people you care about."
      ],
      uniqueGift: "Radiant Inspiration — the natural warmth and creative confidence that lights up a room and motivates others to believe in themselves.",
      theme: "Expressing yourself through creativity, playfulness, and sharing who you are with others",
      balanced: "self-expressive, creative, playful, self-assured, loving, generous, passionate",
      over: "seeking extra spotlight, leaning too hard on pride, feeling frustrated when effort goes unnoticed",
      under: "dimming your own light, holding back creative gifts, hesitating to share your voice",
      examples: {
        balanced: "Sharing a creative vision with contagious enthusiasm while spotlighting everyone's contributions.",
        over: "Feeling stung when a big personal effort isn't acknowledged and pushing harder for recognition.",
        under: "Staying in the background and hiding a creative talent out of self-doubt."
      },
      dos: [
        "Recognize and genuinely celebrate their effort and creativity.",
        "Treat them with respect, warmth, and sincerity.",
        "Give them room to shine and express their unique style.",
        "Match their loyalty with honest encouragement."
      ],
      donts: [
        "Avoid embarrassing or criticizing them publicly.",
        "Avoid ignoring their generous gestures or creative pride.",
        "Avoid dimming their enthusiasm with constant cynicism.",
        "Avoid competing for status when collaboration wins both sides."
      ]
    },
    ar: {
      name: "الأسد",
      dates: "23 يوليو – 22 أغسطس",
      element: "ناري",
      modality: "ثابت",
      ruler: "الشمس",
      balancingSign: "الدلو",
      harmoniousSigns: "الحمل، القوس، الجوزاء، الميزان",
      nameMeaning: "يُرمز لبرج الأسد بالقوة النبيلة والإشراق — وهو رمز للثقة الدافئة، والكرم الكبير، والقيادة الإبداعية.",
      overview: "يجلب برج الأسد النور والإبداع والدفء الكريم أينما حل. تله من حوله بعفويته وثقته، وتعتز بتقديم عمل مميز يترك أثراً جميلاً، وتدعم دائرتك القريبة بكرم ووفاء وحماس صادق.",
      strengths: [
        "التعبير الإبداعي: يضيف لمسة فنية وحضوراً حياً لكل مشروع تلمسه.",
        "الكرم والقلب الكبير: يعطي بسخاء ويفرح بنجاح من حوله.",
        "القيادة الطبيعية: حضورك الواثق يجمع الناس حول رؤية واضحة.",
        "روح المرح والبهجة: يحوّل اللحظات العادية إلى ذكريات لا تُنسى.",
        "الوفاء والكرامة: يقف بفخر وإخلاص بجانب من تحب."
      ],
      uniqueGift: "الإلهام المشرق — دفء الحضور والثقة الإبداعية التي ترفع المعنويات وتدفع الآخرين للإيمان بأنفسهم.",
      theme: "التعبير عن نفسك من خلال الإبداع واللعب ومشاركة من تكون مع الآخرين",
      balanced: "معبر عن الذات، مبدع، مرح، واثق من النفس، محب، كريم، سخي، عاطفي",
      over: "البحث الزائد عن التقدير، والحساسية تجاه الكبرياء عند عدم ملاحظة الجهد",
      under: "إخفاء الموهبة الإبداعية، والتردد في الظهور أو مشاركة الصوت الخاص",
      examples: {
        balanced: "عرض رؤية إبداعية بحماس مُعدٍ مع الإشادة بدور كل فرد في الفريق.",
        over: "الشعور بالانزعاج عند عدم تقدير جهد كبير بذلته بقلب صادق.",
        under: "البقاء في الظل وتأجيل عرض إبداعه خشية عدم القبول."
      },
      dos: [
        "قدّر جهوده وإبداعه بإشادة صادقة وواضحة.",
        "تعامل معه باحترام ودفء وصدق.",
        "امنحه مساحة للتألق والتعبير عن أسلوبه الخاص.",
        "بادله الوفاء والتشجيع الإيجابي."
      ],
      donts: [
        "تجنب انتقاده أو إحراجه أمام الآخرين.",
        "تجنب تجاهل كرمه أو التقليل من فخره بإنجازاته.",
        "تجنب إطفاء حماسهم بالتشاؤم المستمر.",
        "تجنب الدخول في صراع مكانة حين يكون التعاون أجمل وأنجح."
      ]
    }
  },
  {
    index: 5,
    house: 6,
    key: "Virgo",
    symbol: "♍",
    elementKey: "Earth",
    rulerKey: "Mercury",
    balancingKey: "Pisces",
    en: {
      name: "Virgo",
      dates: "August 23 – September 22",
      element: "Earth",
      modality: "Mutable",
      ruler: "Mercury",
      balancingSign: "Pisces",
      harmoniousSigns: "Taurus, Capricorn, Cancer, Scorpio",
      nameMeaning: "Virgo symbolizes thoughtful refinement, craftsmanship, and practical service — turning raw potential into polished excellence.",
      overview: "Virgo possesses an extraordinary eye for improvement, clarity, and helpful precision. You naturally spot how to make systems smoother, solve problems calmly, and uplift the people around you through thoughtful, practical care.",
      strengths: [
        "Precision & Clarity: You notice important details others miss and bring order to chaos.",
        "Continuous Improvement: You love refining skills, methods, and environments.",
        "Practical Problem-Solving: You offer realistic, actionable solutions that truly work.",
        "Thoughtful Service: You show care by genuinely making life easier for others.",
        "Organized Excellence: Your structured habits create trustworthy, high-quality results."
      ],
      uniqueGift: "Masterful Refinement — the ability to see how anything can work better and gently elevate it to excellence.",
      theme: "Developing your skills and abilities through improving yourself, your environment, and helping others improve",
      balanced: "bettering, improving, organizing, enhancing, growing, assisting, helping",
      over: "chasing perfection too tightly, over-analyzing small details, working without enough rest",
      under: "feeling overwhelmed by clutter, losing rhythm, putting off organization",
      examples: {
        balanced: "Streamlining a messy workflow into a clean checklist that saves the entire team hours every week.",
        over: "Polishing a finished report five extra times instead of celebrating and sharing it.",
        under: "Stepping away from a task because it feels too disorganized to start cleanly."
      },
      dos: [
        "Be clear, organized, and respectful of their time and effort.",
        "Thank them specifically for the thoughtful details they handle.",
        "Welcome their practical suggestions — they genuinely want to help.",
        "Encourage healthy balance between excellence and rest."
      ],
      donts: [
        "Avoid sloppy, last-minute chaos when clear planning is easy.",
        "Avoid mistaking their helpful feedback for personal criticism.",
        "Avoid ignoring the quiet daily work they do to keep everything running.",
        "Avoid pressuring them with vague instructions and no structure."
      ]
    },
    ar: {
      name: "العذراء",
      dates: "23 أغسطس – 22 سبتمبر",
      element: "ترابي",
      modality: "مرن",
      ruler: "عطارد",
      balancingSign: "الحوت",
      harmoniousSigns: "الثور، الجدي، السرطان، العقرب",
      nameMeaning: "يرمز برج العذراء إلى الإتقان والتطوير الهادئ والخدمة العملية — أي تحويل الأفكار الخام إلى جودة منظمة ومثمرة.",
      overview: "يمتلك برج العذراء عيناً استثنائية للتحسين والوضوح والدقة العملية. تلاحظ بسهولة كيف تجعل الأمور تعمل بشكل أفضل، وتحل المشكلات بهدوء ومنطق، وتدعم من حوله بمساعدة عملية حقيقية تسهل حياتهم.",
      strengths: [
        "الدقة والوضوح: يلاحظ التفاصيل المهمة ويعيد التنظيم لكل فوضى.",
        "التطوير المستمر: يحب تحسين مهاراته وأساليبه وبيئته باستمرار.",
        "حل المشكلات بواقعية: يقدم حلولاً عملية قابلة للتنفيذ فوراً.",
        "روح المساعدة الصادقة: يعبّر عن اهتمامه بتسهيل حياة الآخرين.",
        "جودة التنظيم: عاداته المرتبة تصنع نتائج موثوقة وعالية المستوى."
      ],
      uniqueGift: "فن الإتقان والتحسين — قدرته الفريدة على رؤية كيف يصبح أي عمل أفضل والارتقاء به بهدوء.",
      theme: "تطوير مهاراته وقدراتك من خلال تحسين نفسك وبيئته ومساعدة الآخرين على التحسين",
      balanced: "التحسين، التنظيم، التعزيز، النمو، المساعدة، التعاون، الإنجاز",
      over: "المبالغة في طلب الكمال، والتركيز الزائد على التفاصيل الصغيرة، وإرهاق النفس في العمل",
      under: "الشعور بالتعب من الفوضى وتأجيل التنظيم عند فقدان الإيقاع",
      examples: {
        balanced: "تحويل عمل معقد إلى خطوات مرتبة توفر على الفريق ساعات طويلة كل أسبوع.",
        over: "إعادة تعديل ملف جاهز مرات كثيرة بدلاً من إطلاقه والاحتفال بإنجازه.",
        under: "تأجيل مهمة لأنها تبدو غير منظمة بما يكفي للبداية النظيفة."
      },
      dos: [
        "كن واضحاً ومنظماً واحترم وقته وجهده.",
        "اشكره بشكل محدد على التفاصيل الدقيقة التي يعتني بها.",
        "رحّب باقتراحاته العملية؛ فهدفه الحقيقي هو المساعدة.",
        "شجعه بلطف على التوازن بين الإتقان والراحة."
      ],
      donts: [
        "تجنب الفوضى المفاجئة حين يكون الترتيب المسبق ممكناً.",
        "تجنب إساءة فهم ملاحظاته البناءة على أنها انتقاد شخصي.",
        "تجنب إغفال الجهد اليومي الهادئ الذي يبذله باستمرار.",
        "تجنب إعطائه توجيهات غامضة بلا هيكل واضح."
      ]
    }
  },
  {
    index: 6,
    house: 7,
    key: "Libra",
    symbol: "♎",
    elementKey: "Air",
    rulerKey: "Venus",
    balancingKey: "Aries",
    en: {
      name: "Libra",
      dates: "September 23 – October 22",
      element: "Air",
      modality: "Cardinal",
      ruler: "Venus",
      balancingSign: "Aries",
      harmoniousSigns: "Gemini, Aquarius, Leo, Sagittarius",
      nameMeaning: "Libra is symbolized by the Scales — representing fairness, graceful diplomacy, aesthetic harmony, and balanced partnership.",
      overview: "Libra brings grace, fairness, and diplomatic wisdom into every relationship. You naturally see both sides of any discussion, cultivate beauty and peace in your surroundings, and excel at creating win-win partnerships.",
      strengths: [
        "Fair & Conscientious Judgment: You weigh perspectives thoughtfully and champion fairness.",
        "Graceful Diplomacy: You bridge differences and calm tension effortlessly.",
        "Collaborative Spirit: You shine in partnerships where mutual respect thrives.",
        "Aesthetic Taste: You naturally bring beauty, polish, and balance to spaces and ideas.",
        "Warm Social Ease: People feel welcomed, respected, and valued in your company."
      ],
      uniqueGift: "Harmonious Bridge-Building — the gift of turning tension into cooperation and creating fairness and beauty wherever you go.",
      theme: "Keeping balance and mutuality through conscientious action in relationships",
      balanced: "conscientious, moral, cooperative, fair, just, agreeable, impartial, harmonious",
      over: "saying yes too quickly to keep the peace, putting others' preferences ahead of your own needs",
      under: "hesitating too long between options, stepping back from decisions to avoid friction",
      examples: {
        balanced: "Guiding two people with opposite views to a fair agreement where both feel respected.",
        over: "Agreeing to a schedule that exhausts you just to avoid disappointing someone.",
        under: "Weighing two great choices for days without picking one and moving forward."
      },
      dos: [
        "Communicate with politeness, fairness, and mutual respect.",
        "Invite their perspective and treat decisions as a partnership.",
        "Create pleasant, calm, aesthetically thoughtful environments.",
        "Encourage them to voice their own honest preferences too."
      ],
      donts: [
        "Avoid loud hostility, unfairness, or aggressive ultimatums.",
        "Avoid taking advantage of their kindness and willingness to compromise.",
        "Avoid pressuring them into instant choices without weighing options.",
        "Avoid creating one-sided arrangements where they give far more than they receive."
      ]
    },
    ar: {
      name: "الميزان",
      dates: "23 سبتمبر – 22 أكتوبر",
      element: "هوائي",
      modality: "قيادي",
      ruler: "الزهرة",
      balancingSign: "الحمل",
      harmoniousSigns: "الجوزاء، الدلو، الأسد، القوس",
      nameMeaning: "يُرمز لبرج الميزان بكفتي العدل — وهو رمز للإنصاف، والدبلوماسية الراقية، والجمال، والشراكة المتوازنة.",
      overview: "يجلب برج الميزان اللباقة والعدل والحكمة الدبلوماسية لكل علاقة. ترى جانبي أي موضوع بإنصاف، وتصنع الجمال والهدوء في محيطك، وتبرع في بناء شراكات متوازنة يربح فيها الجميع.",
      strengths: [
        "الإنصاف والحكمة: يزن الآراء بوعي وينحاز دائماً للعدل.",
        "الدبلوماسية الراقية: يقرّب وجهات النظر ويهدئ الخلافات بسلاسة.",
        "روح الشراكة والتعاون: يتألق في العمل الجماعي والعلاقات المتبادلة.",
        "الذوق الجمالي: يضيف لمسة من الأناقة والتناسق أينما تواجدت.",
        "اللطف الاجتماعي: يشعر الناس بالترحيب والاحترام في حضوره."
      ],
      uniqueGift: "بناء الجسور والتناغم — قدرته النادرة على تحويل الخلاف إلى تعاون ونشر الجمال والإنصاف.",
      theme: "الحفاظ على التوازن والتبادلية من خلال العمل الضميري في العلاقات",
      balanced: "ضميري، أخلاقي، تعاوني، عادل، مستساغ، نزيه، متناغم",
      over: "الموافقة السريعة إرضاءً للآخرين على حساب احتياجاته الشخصية",
      under: "التردد الطويل بين الخيارات أو تأجيل الحسم لتجنب أي احتكاك",
      examples: {
        balanced: "التوفيق بين رأيين مختلفين للوصول إلى حل عادل يرضي الطرفين باحترام.",
        over: "قبول التزام إضافي يرهقك فقط حتى لا تخيّب ظن أحد.",
        under: "المقارنة لأيام بين خيارين ممتازين دون حسم أحدهما والانطلاق."
      },
      dos: [
        "تواصل معه بلطف وإنصاف واحترام متبادل.",
        "أشركه في الرأي واجعل القرارات تشاركية.",
        "اهتم بخلق أجواء هادئة وجميلة ومنظمة.",
        "شجعه على التعبير عن رغباته الخاصة بحرية."
      ],
      donts: [
        "تجنب الأسلوب الفظ أو الظلم أو فرض الأمر الواقع.",
        "تجنب استغلال لطفه واستعداده للتعاون.",
        "تجنب إجباره على قرار لحظي دون فرصة للموازنة.",
        "تجنب العلاقات غير المتكافئة التي يعطي فيها أكثر مما يأخذ."
      ]
    }
  },
  {
    index: 7,
    house: 8,
    key: "Scorpio",
    symbol: "♏",
    elementKey: "Water",
    rulerKey: "Mars",
    balancingKey: "Taurus",
    en: {
      name: "Scorpio",
      dates: "October 23 – November 21",
      element: "Water",
      modality: "Fixed",
      ruler: "Mars",
      balancingSign: "Taurus",
      harmoniousSigns: "Cancer, Pisces, Virgo, Capricorn",
      nameMeaning: "Scorpio symbolizes deep perception, transformative resilience, and fearless authenticity — seeing beneath the surface to what is truly real.",
      overview: "Scorpio carries remarkable focus, emotional depth, and inner strength. You see straight to the truth of matters, stay fiercely loyal to those who earn your trust, and possess an extraordinary ability to reinvent and rise stronger from every chapter.",
      strengths: [
        "Penetrating Insight: You look beyond surface appearances and grasp deep truths quickly.",
        "Unshakable Focus: When you set your mind on a goal, your determination is unmatched.",
        "Authentic Loyalty: Your trust is deeply meaningful and steadfast once earned.",
        "Transformative Resilience: You turn challenges into personal growth and renewal.",
        "Honest Depth: You value meaningful, transparent connections over shallow small talk."
      ],
      uniqueGift: "Transformative Depth — the fearless clarity to uncover truth, heal deeply, and rebuild stronger than ever.",
      theme: "Exposing the truth through deep involvements and penetrating the depths of life",
      balanced: "transparent, honest, deeply perceptive, accepting, loyal, open, resilient",
      over: "diving too intensely into every detail, guarding control tightly, feeling emotions at maximum volume",
      under: "keeping everything guarded in silence, holding back trust, staying overly cautious",
      examples: {
        balanced: "Having an honest, transformative conversation that clears the air and deepens lifelong trust.",
        over: "Focusing so intensely on solving a mystery or challenge that you forget to relax.",
        under: "Keeping your true thoughts completely private until someone proves 100% trustworthy."
      },
      dos: [
        "Be completely honest, transparent, and true to your word.",
        "Respect their privacy and earn trust patiently through actions.",
        "Engage in meaningful, substantive conversations.",
        "Honor their depth, loyalty, and determination."
      ],
      donts: [
        "Avoid half-truths, hidden agendas, or breaking confidentiality.",
        "Avoid prying impatiently into private matters before they share.",
        "Avoid superficial promises that lack real follow-through.",
        "Avoid attempting power struggles when open honesty builds instant alliance."
      ]
    },
    ar: {
      name: "العقرب",
      dates: "23 أكتوبر – 21 نوفمبر",
      element: "مائي",
      modality: "ثابت",
      ruler: "المريخ",
      balancingSign: "الثور",
      harmoniousSigns: "السرطان، الحوت، العذراء، الجدي",
      nameMeaning: "يرمز برج العقرب إلى البصيرة العميقة والقدرة الاستثنائية على التجدد — أي رؤية الحقيقة خلف السطح والنهوض بقوة أكبر.",
      overview: "يمتلك برج العقرب تركيزاً مذهلاً وعمقاً إنسانياً وقوة داخلية لافتة. تدرك جوهر الأمور سريعاً، وتمنح ولاءً عميقاً وصادقاً لمن يكسب ثقته، وتتمتع بقدرة فريدة على التجدد والتحول الإيجابي في كل مرحلة.",
      strengths: [
        "البصيرة العميقة: يرى ما خلف الظاهر ويفهم حقائق المواقف بسرعة.",
        "التركيز الصلب: حين يحدد هدفاً تصبح إرادته استثنائية في تحقيقه.",
        "الوفاء الصادق: ثقته ثمينة وثابتة مع من يستحقها.",
        "قوة التجدد: يحوّل التحديات إلى نمو حقيقي وبدايات أقوى.",
        "الشفافية والعمق: يقدّر الصدق الحقيقي والعلاقات العميقة."
      ],
      uniqueGift: "عمق البصيرة والتجدد — الشجاعة الهادئة لكشف الحقيقة وتحويل كل تجربة إلى قوة متجددة.",
      theme: "كشف الحقيقة من خلال الانخراطات العميقة واختراق أعماق الحياة",
      balanced: "شفاف، صادق، متعمق، متقبل، متواصل، منفتح، غير متعلق",
      over: "الشدة الزائدة في التعمق والتركيز، والرغبة المفرطة في الإحاطة بكل شيء",
      under: "الكتمان الزائد، والحذر المفرط في منح الثقة، والانغلاق الصامت",
      examples: {
        balanced: "خوض حوار صريح وشفاف يزيل أي لبس ويعمّق الثقة لسنوات طويلة.",
        over: "الاستغراق الشديد في تحليل موقف حتى تنسى أخذ قسط من الراحة.",
        under: "الاحتفاظ بكل أفكاره لنفسك تماماً حتى تتأكد مئة بالمئة من صدق الطرف الآخر."
      },
      dos: [
        "كن صادقاً وشفافاً تماماً والتزم بكلمته.",
        "احترم خصوصيتهم واكسب ثقته بالأفعال لا بالكلام.",
        "شاركه الحوارات العميقة ذات المعنى الحقيقي.",
        "قدّر وفاءه وعزيمته القوية."
      ],
      donts: [
        "تجنب إخفاء الحقائق أو كسر الثقة والخصوصية.",
        "تجنب التطفل على شؤونه الخاصة قبل أن يبادر بالمشاركة.",
        "تجنب الوعود السطحية التي لا تتبعها أفعال.",
        "تجنب صراعات النفوذ؛ فالوضوح الصادق يكسبه فوراً."
      ]
    }
  },
  {
    index: 8,
    house: 9,
    key: "Sagittarius",
    symbol: "♐",
    elementKey: "Fire",
    rulerKey: "Jupiter",
    balancingKey: "Gemini",
    en: {
      name: "Sagittarius",
      dates: "November 22 – December 21",
      element: "Fire",
      modality: "Mutable",
      ruler: "Jupiter",
      balancingSign: "Gemini",
      harmoniousSigns: "Aries, Leo, Libra, Aquarius",
      nameMeaning: "Sagittarius is symbolized by the Archer aiming high — representing optimism, wisdom, freedom, and the joyful pursuit of higher purpose.",
      overview: "Sagittarius radiates uplifting optimism, big-picture wisdom, and adventurous curiosity. You inspire others to think bigger, embrace learning and growth across horizons, and move through life with refreshing honesty and purpose.",
      strengths: [
        "Uplifting Optimism: You spot hope, opportunity, and silver linings naturally.",
        "Big-Picture Wisdom: You connect everyday experiences to meaningful life lessons.",
        "Adventurous Spirit: New cultures, ideas, and horizons energize your creativity.",
        "Refreshing Honesty: Your openness brings clarity and genuine warmth.",
        "Purposeful Freedom: You thrive when aligned with meaningful vision and growth."
      ],
      uniqueGift: "Expansive Vision — the inspiring ability to see grand possibilities and lift others toward higher purpose and optimism.",
      theme: "Exploring life and life's purpose through expanding your mind, body, and spirit",
      balanced: "adventurous, philosophical, open-minded, optimistic, freedom-loving, purposeful",
      over: "speaking too bluntly in excitement, overcommitting to huge plans without practical pacing",
      under: "feeling restless or boxed in, losing sight of purpose when daily life lacks inspiration",
      examples: {
        balanced: "Encouraging a friend to pursue a bold dream while sharing wise, uplifting perspective.",
        over: "Promising an ambitious timeline out of pure enthusiasm before checking the small logistics.",
        under: "Feeling uninspired and adrift when kept inside a narrow routine with no room to grow."
      },
      dos: [
        "Respect their independence, curiosity, and love of exploration.",
        "Share big ideas, meaningful conversations, and new adventures.",
        "Appreciate their optimism, humor, and honest heart.",
        "Keep vision and purpose clear in everything you build together."
      ],
      donts: [
        "Avoid confining them with tight, controlling rules.",
        "Avoid constant pessimism that shuts down possibilities.",
        "Avoid bogging them down in pointless routine without purpose.",
        "Avoid taking their candid enthusiasm as harshness."
      ]
    },
    ar: {
      name: "القوس",
      dates: "22 نوفمبر – 21 ديسمبر",
      element: "ناري",
      modality: "مرن",
      ruler: "المشتري",
      balancingSign: "الجوزاء",
      harmoniousSigns: "الحمل، الأسد، الميزان، الدلو",
      nameMeaning: "يُرمز لبرج القوس بالرامي الذي يصوّب نحو الآفاق العالية — وهو رمز للتفاؤل، والحكمة، والحرية، والغرض النبيل.",
      overview: "يشع برج القوس بالتفاؤل المله والحكمة الواسعة وروح الاستكشاف. تله من حوله للتفكير بأفق أوسع، وتحب التعلم والسفر الفكري والمعرفي، وتعيش الحياة بصدق منعش وهدف واضح.",
      strengths: [
        "التفاؤل المله: يرى الأمل والفرص والإمكانات بطبيعته.",
        "حكمة الصورة الكبيرة: يربط التجارب اليومية بمعانٍ عميقة وهادفة.",
        "روح المغامرة والتوسع: الثقافات والأفكار الجديدة تشعل إبداعه.",
        "الصدق العفوي: صراحته النقية تجلب الوضوح والدفء.",
        "الحرية الهادفة: يتألق حين تقترن حريته برؤية ذات معنى."
      ],
      uniqueGift: "اتساع الرؤية — قدرته الملهة على رؤية الإمكانات الكبيرة ورفع همم الآخرين نحو التفاؤل والهدف.",
      theme: "استكشاف الحياة والغرض من الحياة من خلال توسيع عقله وجسدك وروحك",
      balanced: "مغامر، فلسفي، متفتح العقل، متفائل، محب للحرية، هادف",
      over: "الحماس الزائد في إطلاق وعود كبيرة قبل ترتيب التفاصيل العملية، أو الصراحة السريعة",
      under: "الشعور بالتقيد والملل أو فقدان البوصلة عند غياب التجدد والإلهام",
      examples: {
        balanced: "تشجيع صديق على تحقيق حلم كبير مع مشاركته رؤية حكيمة ومتفائلة.",
        over: "الالتزام بمشروع ضخم بدافع الحماس الصادق قبل مراجعة خطوات التنفيذ الدقيقة.",
        under: "الشعور بفتور الهة عند البقاء طويلاً في روتين ضيق بلا هدف مله."
      },
      dos: [
        "احترم استقلاليته وشغفه بالتعلم والاستكشاف.",
        "شاركه الأفكار الكبيرة والحوارات العميقة والمغامرات الجديدة.",
        "قدّر تفاؤله وروحهم المرحة وصراحته الصادقة.",
        "اجعل الهدف والمعنى واضحين في أي عمل مشترك."
      ],
      donts: [
        "تجنب تقييده بقوانين صارمة بلا مبرر.",
        "تجنب التشاؤم المستمر الذي يغلق أبواب الأمل.",
        "تجنب إغراقهم في روتين رتيب بلا هدف واضح.",
        "تجنب سوء فهم صراحته العفوية على أنها قسوة."
      ]
    }
  },
  {
    index: 9,
    house: 10,
    key: "Capricorn",
    symbol: "♑",
    elementKey: "Earth",
    rulerKey: "Saturn",
    balancingKey: "Cancer",
    en: {
      name: "Capricorn",
      dates: "December 22 – January 19",
      element: "Earth",
      modality: "Cardinal",
      ruler: "Saturn",
      balancingSign: "Cancer",
      harmoniousSigns: "Taurus, Virgo, Scorpio, Pisces",
      nameMeaning: "Capricorn is symbolized by the sure-footed Mountain Goat — representing patient mastery, integrity, responsibility, and climbing steadily to lasting legacy.",
      overview: "Capricorn unites calm discipline with strategic ambition and dependable character. You turn long-term visions into real achievements step by step, earn deep respect through integrity, and build foundations that stand the test of time.",
      strengths: [
        "Steady Discipline: You follow through consistently even when goals take time.",
        "Strategic Mastery: You plan ahead wisely and build systems that last.",
        "Dependable Integrity: People deeply trust your word, maturity, and responsibility.",
        "Quiet Perseverance: Obstacles strengthen your resolve rather than discouraging you.",
        "Legacy Mindset: You focus on meaningful achievements that truly matter."
      ],
      uniqueGift: "Architectural Perseverance — the steady power to climb any mountain step by step and build a lasting legacy.",
      theme: "Building a legacy through discipline, patience, and perseverance",
      balanced: "responsible, committed, hard-working, mature, determined, dedicated, persistent",
      over: "carrying too much pressure alone, setting overly strict standards, forgetting to pause and enjoy success",
      under: "feeling discouraged by slow milestones, doubting your progress, postponing big goals",
      examples: {
        balanced: "Mapping out a clear 1-year plan and steadily hitting every milestone while staying calm and supportive.",
        over: "Working late every night on a project that is already strong and forgetting to rest.",
        under: "Putting off a worthy ambition because the mountain looks steep at the very start."
      },
      dos: [
        "Show respect, preparation, and follow-through on your commitments.",
        "Value their practical wisdom, reliability, and long-term vision.",
        "Give them clear goals and space to execute cleanly.",
        "Remind them warmly to celebrate milestones along the climb."
      ],
      donts: [
        "Avoid flaky commitments, wasted time, or empty hype.",
        "Avoid undermining their authority or hard-earned credibility.",
        "Avoid rushing quality work for quick shortcuts.",
        "Avoid taking their quiet dependability for granted."
      ]
    },
    ar: {
      name: "الجدي",
      dates: "22 ديسمبر – 19 يناير",
      element: "ترابي",
      modality: "قيادي",
      ruler: "زحل",
      balancingSign: "السرطان",
      harmoniousSigns: "الثور، العذراء، العقرب، الحوت",
      nameMeaning: "يُرمز لبرج الجدي بالصعود الواثق نحو القمة — وهو رمز للانضباط الصبور، والنزاهة، والمسؤولية، وبناء إرث دائم.",
      overview: "يجمع برج الجدي بين الانضباط الهادئ والطموح الاستراتيجي والشخصية الموثوقة. تحوّل الرؤى بعيدة المدى إلى إنجازات واقعية خطوة بخطوة، وتكسب احترام الجميع بنزاهته، وتبني أسساً متينة تصمد مع الزمن.",
      strengths: [
        "الانضباط الثابت: يواصل العمل بثبات حتى في المشاريع طويلة المدى.",
        "الإتقان الاستراتيجي: يخطط بحكمة ويبني أنظمة قوية ومستدامة.",
        "النزاهة والموثوقية: يثق الناس بكلمته ونضجه وتحمله للمسؤولية.",
        "المثابرة الهادئة: الصعوبات تزيده صلابة وتصميماً.",
        "عقلية الإرث: يركز على الإنجازات الحقيقية ذات القيمة المستمرة."
      ],
      uniqueGift: "مثابرة القمم — قدرته الهادئة على صعود أصعب الأهداف خطوة بخطوة وبناء أثر يدوم.",
      theme: "بناء تراث عبر الانضباط والصبر والمثابرة",
      balanced: "مسؤول، ملتزم، مجتهد، ناضج، مصمم، مخلص، مستمر",
      over: "تحمّل ضغط زائد بمفردك، ووضع معايير شديدة الصرامة، ونسيان الاستمتاع بالنجاح",
      under: "فقدان الصبر أمام النتائج البطيئة أو تأجيل الأهداف الكبيرة عند الشعور بالإرهاق",
      examples: {
        balanced: "وضع خطة واضحة لمدة عام وتحقيق مراحلها بهدوء وثبات مع دعم الفريق.",
        over: "الاستمرار في العمل لساعات متأخرة على إنجاز ممتاز بالفعل دون منح النفس راحة.",
        under: "تأجيل طموح مهم لأن الطريق في بدايته يبدو طويلاً."
      },
      dos: [
        "أظهر الاحترام والجدية والالتزام بمواعيدك ووعودك.",
        "قدّر حكمته العملية وموثوقيته ورؤيته بعيدة المدى.",
        "وفّر له أهدافاً واضحة ومساحة للتنفيذ المتقن.",
        "ذكّره بلطف بالاحتفال بإنجازاته أثناء الطريق."
      ],
      donts: [
        "تجنب عدم الالتزام أو إضاعة الوقت في وعود بلا تنفيذ.",
        "تجنب التقليل من خبرته أو مكانته التي بناها بجهده.",
        "تجنب التسرع على حساب جودة العمل وإتقانه.",
        "تجنب اعتبار اعتماديته الهادئة أمراً عادياً بلا تقدير."
      ]
    }
  },
  {
    index: 10,
    house: 11,
    key: "Aquarius",
    symbol: "♒",
    elementKey: "Air",
    rulerKey: "Saturn",
    balancingKey: "Leo",
    en: {
      name: "Aquarius",
      dates: "January 20 – February 18",
      element: "Air",
      modality: "Fixed",
      ruler: "Saturn",
      balancingSign: "Leo",
      harmoniousSigns: "Gemini, Libra, Aries, Sagittarius",
      nameMeaning: "Aquarius is symbolized by the Water-Bearer pouring wisdom for all — representing innovation, originality, humanitarian vision, and future thinking.",
      overview: "Aquarius sees tomorrow clearly while others are still looking at yesterday. You bring inventive ideas, independent thinking, and a genuine desire to improve communities and systems in smart, forward-looking ways.",
      strengths: [
        "Original Innovation: You generate fresh solutions outside conventional boxes.",
        "Future-Focused Vision: You spot emerging trends and better systems early.",
        "Humanitarian Heart: You care about fairness, community progress, and uplifting groups.",
        "Independent Clarity: You think objectively without being swayed by crowd pressure.",
        "Inventive Problem-Solving: You merge logic with creativity effortlessly."
      ],
      uniqueGift: "Visionary Originality — the gift of imagining smarter futures and turning unconventional ideas into progress for everyone.",
      theme: "Changing the world through innovative ideas and inducing social change",
      balanced: "progressive, inventive, humanitarian, unconventional, original, envisioning",
      over: "pushing back against rules purely to stay different, staying overly fixed on one radical theory",
      under: "pulling back emotionally, feeling disconnected from groups, leaving bright ideas ungrounded",
      examples: {
        balanced: "Designing a fresh, tech-powered way to help a whole community save time and grow together.",
        over: "Debating a concept so intensely that practical compromise gets temporarily overlooked.",
        under: "Stepping away into quiet isolation when a group feels resistant to fresh ideas."
      },
      dos: [
        "Respect their originality, intellect, and personal freedom.",
        "Explore futuristic ideas, systems, and meaningful causes together.",
        "Treat them as an equal partner in honest, open-minded dialogue.",
        "Appreciate their unique perspective rather than trying to make them fit a mold."
      ],
      donts: [
        "Avoid forcing outdated 'because we always did it this way' rules.",
        "Avoid clingy expectations that crowd their breathing space.",
        "Avoid dismissing unconventional ideas before exploring their logic.",
        "Avoid forcing conformity when individuality is their superpower."
      ]
    },
    ar: {
      name: "الدلو",
      dates: "20 يناير – 18 فبراير",
      element: "هوائي",
      modality: "ثابت",
      ruler: "زحل",
      balancingSign: "الأسد",
      harmoniousSigns: "الجوزاء، الميزان، الحمل، القوس",
      nameMeaning: "يُرمز لبرج الدلو بساقي المعرفة للجميع — وهو رمز للابتكار، والأصالة الفكرية، والرؤية الإنسانية المستقبلية.",
      overview: "يرى برج الدلو المستقبل بوضوح بينما ينشغل الآخرون بالماضي. تجلب أفكاراً مبتكرة وتفكيراً مستقلاً ورغبة صادقة في تطوير المجتمعات والأنظمة بطرق ذكية ومتقدمة.",
      strengths: [
        "الابتكار الأصيل: يبتكر حلولاً جديدة خارج الصندوق التقليدي.",
        "الرؤية المستقبلية: يلتقط التوجهات والفرص الجديدة مبكراً.",
        "الروح الإنسانية: يهتم بتطوير المجتمع والفرق وخدمة الصالح العام.",
        "الاستقلالية الفكرية: يفكر بموضوعية دون الانسياق وراء الضغوط.",
        "الذكاء التنظيمي المبدع: يمزج المنطق بالإبداع بسلاسة."
      ],
      uniqueGift: "الأصالة الرؤيوية — قدرته الفريدة على تخيّل مستقبل أفضل وتحويل الأفكار المبتكرة إلى نفع للجميع.",
      theme: "تغيير العالم من خلال الأفكار المبتكرة وتعزيز التغيير الاجتماعي",
      balanced: "تقدمي، مبتكر، إنساني، غير تقليدي، رؤيوي، متفرد",
      over: "التمرد الزائد لمجرد الاختلاف، أو التمسك الشديد بفكرة واحدة دون مرونة",
      under: "الابتعاد والانفصال عن المجموعات، أو ترك الأفكار اللامعة دون تطبيق عملي",
      examples: {
        balanced: "ابتكار أداة ذكية تساعد مجتمعاً كاملاً على توفير الوقت والنمو معاً.",
        over: "التمسك الشديد برؤية نظرية لدرجة تأجيل الحل العملي البسيط.",
        under: "الانسحاب الهادئ عندما تشعر أن المجموعة لا ترحب بالأفكار الجديدة."
      },
      dos: [
        "احترم تفرده وذكاءه وحريته الشخصية.",
        "ناقش معه الأفكار المستقبلية والأنظمة والمشاريع الهادفة.",
        "تعامل معه بندّية وحوار مفتوح وعقلاني.",
        "قدّر نظرته المختلفة بدلاً من محاولة قولبته."
      ],
      donts: [
        "تجنب فرض قواعد تقليدية بلا منطق مقنع.",
        "تجنب التعلق المفرط الذي يضيّق مساحته الشخصية.",
        "تجنب رفض أفكاره غير التقليدية قبل فهم منطقها.",
        "تجنب إجباره على التشابه مع الجميع؛ فالاختلاف مصدر قوته."
      ]
    }
  },
  {
    index: 11,
    house: 12,
    key: "Pisces",
    symbol: "♓",
    elementKey: "Water",
    rulerKey: "Jupiter",
    balancingKey: "Virgo",
    en: {
      name: "Pisces",
      dates: "February 19 – March 20",
      element: "Water",
      modality: "Mutable",
      ruler: "Jupiter",
      balancingSign: "Virgo",
      harmoniousSigns: "Cancer, Scorpio, Taurus, Capricorn",
      nameMeaning: "Pisces is symbolized by Two Fish swimming in harmony — representing deep intuition, compassion, spiritual peace, and creative imagination.",
      overview: "Pisces carries gentle wisdom, boundless empathy, and serene imaginative depth. You connect intuitively with people's hearts, bring calm healing energy into stressful moments, and envision beauty and meaning that enrich every life you touch.",
      strengths: [
        "Gentle Empathy: You understand others with rare compassion and grace.",
        "Sharp Intuition: You sense subtle truths and inner guidance effortlessly.",
        "Creative Imagination: Your artistic and visionary mind sees endless beauty.",
        "Peaceful Presence: You bring calm, acceptance, and comfort wherever you go.",
        "Spiritual Depth: You stay connected to higher meaning, faith, and inner serenity."
      ],
      uniqueGift: "Compassionate Intuition — the serene ability to sense what heals the heart and bring peace, imagination, and soulful connection.",
      theme: "Seeking and finding peace through connecting with the ebb and flow of life",
      balanced: "intuitive, present, tranquil, trusting, mindful, empathic, compassionate, connected",
      over: "drifting into daydreams to escape noise, absorbing others' emotions too deeply",
      under: "feeling drained or stressed, losing touch with faith and quiet reflection",
      examples: {
        balanced: "Listening calmly to a loved one and offering gentle insight that immediately brings them peace.",
        over: "Daydreaming about ideal possibilities for hours instead of taking one small grounding step.",
        under: "Feeling stressed and disconnected after spending days in noisy environments without quiet recharge time."
      },
      dos: [
        "Speak with gentleness, warmth, and sincere kindness.",
        "Respect their need for quiet reflection and creative recharge.",
        "Appreciate their intuition, compassion, and imaginative ideas.",
        "Offer gentle, grounded support when turning dreams into simple steps."
      ],
      donts: [
        "Avoid harsh, insensitive tones or chaotic pressure.",
        "Avoid dismissing their intuition or heartfelt feelings.",
        "Avoid draining their kindness without giving care back.",
        "Avoid crowding out their quiet moments of peace and reflection."
      ]
    },
    ar: {
      name: "الحوت",
      dates: "19 فبراير – 20 مارس",
      element: "مائي",
      modality: "مرن",
      ruler: "المشتري",
      balancingSign: "العذراء",
      harmoniousSigns: "السرطان، العقرب، الثور، الجدي",
      nameMeaning: "يُرمز لبرج الحوت بسمكتين تسبحان في تناغم — وهو رمز للحدس العميق، والرحمة، والسلام الروحي، والخيال الإبداعي.",
      overview: "يحمل برج الحوت حكمة هادئة وتعاطفاً واسعاً وعمقاً روحانياً جميلاً. تتواصل بحدسه مع قلوب الآخرين، وتنشر السكينة والطمأنينة في أوقات التوتر، وترى الجمال والمعنى العميق في تفاصيل الحياة.",
      strengths: [
        "التعاطف والرحمة: يفهم الآخرين بلطف نادر وقلب واسع.",
        "الحدس الصادق: يلتقط الإشارات والمعاني العميقة ببديهة لافتة.",
        "الخيال الإبداعي: عقله الفني والرؤيوي يرى جمالاً لا حدود له.",
        "الحضور الهادئ: يجلب السكينة والقبول والراحة لكل مكان.",
        "العمق الروحاني: يعيش اتصالاً جميلاً بالإيمان والمعنى والسلام الداخلي."
      ],
      uniqueGift: "الحدس الرحيم — قدرته الهادئة على استشعار ما يريح القلوب ونشر السلام والخيال والإلهام.",
      theme: "السعي والعثور على السلام من خلال الاتصال بتدفق الحياة",
      balanced: "بديهي، حاضر، هادئ، موثوق، واعٍ، متعاطف، رحيم، متصل",
      over: "السرحان الزائد في أحلام اليقظة، أو امتصاص مشاعر وتوتر الآخرين بشدة",
      under: "الشعور بالتوتر والانفصال عند الابتعاد عن لحظات الهدوء والتأمل والإيمان",
      examples: {
        balanced: "الإنصات الهادئ لشخص مقرب وتقديم كلمة لطيفة تعيد إليه السلام فوراً.",
        over: "الاستغراق ساعات في التخيل الجميل بدلاً من اتخاذ خطوة عملية صغيرة.",
        under: "الشعور بالإرهاق والتشتت بعد أيام مزدحمة بلا وقت هادئ للراحة والتأمل."
      },
      dos: [
        "تحدث معه بلطف ودفء وصدق.",
        "احترم حاجته إلى أوقات الهدوء والتأمل وتجديد الطاقة.",
        "قدّر حدسه وتعاطفه وأفكاره الإبداعية.",
        "سانده بهدوء لتحويل رؤاه الجميلة إلى خطوات بسيطة."
      ],
      donts: [
        "تجنب القسوة في الكلام أو الضغط الفوضوي المستمر.",
        "تجنب الاستهانة بحدسه أو مشاعره الصادقة.",
        "تجنب استنزاف طيبته دون مبادلته الاهتمام.",
        "تجنب حرمانه من لحظات الصفاء والسكينة."
      ]
    }
  }
];

export const HOUSES = {
  1: {
    balancedBy: 7,
    en: {
      label: "1st House",
      short: "Self-Identity & Personal Presence",
      summary: "Matters relating to self-awareness, personal image, independence, and asserting your will into the world",
      internal: "self-awareness, physical energy, independence, self-confidence, assertiveness",
      external: "self-image, personal appearance, aspirations, personality, personal belongings tied to identity, new beginnings",
      exampleContext: "personal appearance, individual freedom, reputation, or how they present themselves to the world"
    },
    ar: {
      label: "المنزل الأول",
      short: "النفس والذات والصورة الظاهرة",
      summary: "النفس، والذات، والصورة الظاهرة، والاستقلالية، والثقة بالنفس",
      internal: "الوعي الذاتي، الطاقة الجسدية، الاستقلالية، الثقة بالنفس، الحزم",
      external: "الصورة الذاتية، المظهر، السمعة، الممتلكات الشخصية المعبرة عن الذات، البدايات الجديدة",
      exampleContext: "مظهره الشخصي أو استقلاليته أو سمعته أو قراراته الخاصة بذاته"
    }
  },
  2: {
    balancedBy: 8,
    en: {
      label: "2nd House",
      short: "Wealth, Resources & Self-Reliance",
      summary: "Matters relating to self-reliance, personal values, finances, wealth, and building practical resources",
      internal: "self-reliance, resourcefulness, inner talents, personal values, self-worth",
      external: "finances, income streams, wealth building, possessions, material stability",
      exampleContext: "building income sources, managing finances, acquiring skills that create wealth, or growing self-reliance"
    },
    ar: {
      label: "المنزل الثاني",
      short: "المال والمصادر والاعتماد على الذات",
      summary: "المال، وتعدد المصادر، والاعتماد على الذات، والقيم الشخصية، وبناء الثروة",
      internal: "الاعتماد على الذات، الموارد الداخلية، المواهب، القيم، تقدير الذات",
      external: "المال، مصادر الدخل، بناء الثروة، الممتلكات، الاستقرار المادي",
      exampleContext: "بناء مصادر الدخل وزيادة الثروة وتعلم مهارات الاعتماد على الذات"
    }
  },
  3: {
    balancedBy: 9,
    en: {
      label: "3rd House",
      short: "Communication, Learning & Ideas",
      summary: "Matters relating to the rational mind, communication, practical ideas, and learning from others",
      internal: "practicality, sociability, communication, flexibility, analytical thinking",
      external: "conversations, writing, exchanging experiences, everyday learning, peers, siblings",
      exampleContext: "exchanging ideas, understanding others' perspectives, writing, reading, or lively conversations"
    },
    ar: {
      label: "المنزل الثالث",
      short: "التواصل والتعلم وتبادل الخبرات",
      summary: "التواصل، والتعلم، والذكاء المنطقي، والاستفادة من خبرات الآخرين",
      internal: "العملية، الاجتماعية، التواصل، المرونة، التفكير التحليلي",
      external: "الحوارات، الكتابة، تبادل الخبرات، التعلم اليومي، الأقران والأصدقاء",
      exampleContext: "أساليب التواصل وفهم آراء الآخرين وتبادل الخبرات والتعلم المستمر"
    }
  },
  4: {
    balancedBy: 10,
    en: {
      label: "4th House",
      short: "Home, Family & Emotional Roots",
      summary: "Matters relating to home, family, emotional security, roots, and nurturing traditions",
      internal: "receptiveness, affection, emotional security, inner foundation, peace at home",
      external: "home environment, family bonds, heritage, domestic comfort, privacy",
      exampleContext: "creating a warm home, protecting family harmony, or honoring meaningful roots and privacy"
    },
    ar: {
      label: "المنزل الرابع",
      short: "البيت والعائلة والأمان العاطفي",
      summary: "البيت، والعائلة، والجذور، والأمان العاطفي، والخصوصية الأسرية",
      internal: "الاستقبال، المودة، الأمان العاطفي، الطمأنينة الداخلية",
      external: "البيت، العائلة، التقاليد، الراحة المنزلية، الخصوصية",
      exampleContext: "بناء بيت دافئ ومريح والاهتمام بالأسرة والخصوصية العائلية"
    }
  },
  5: {
    balancedBy: 11,
    en: {
      label: "5th House",
      short: "Creativity, Passion & Joy",
      summary: "Matters relating to self-expression, creative projects, passion, romance, and joyful ventures",
      internal: "self-expression, creativity, passion, playfulness, excitement",
      external: "creative projects, startups, arts, romance, children, enjoyable hobbies",
      exampleContext: "launching creative projects, artistic hobbies, playful expression, or entrepreneurial ideas"
    },
    ar: {
      label: "المنزل الخامس",
      short: "الإبداع والشغف والمشاريع الريادية",
      summary: "التعبير عن الذات، والإبداع، والشغف، والمرح، والمشاريع الإبداعية",
      internal: "التعبير الذاتي، الإبداع، الشغف، المرح، البهجة",
      external: "المشاريع الإبداعية، المبادرات الريادية، الفنون، الهوايات الممتعة، الأبناء",
      exampleContext: "إطلاق مشاريع إبداعية أو هوايات فنية أو مبادرات تعبّر عن شغفه"
    }
  },
  6: {
    balancedBy: 12,
    en: {
      label: "6th House",
      short: "Skill Mastery, Daily Work & Service",
      summary: "Matters relating to self-improvement, precision, daily work, wellness, and helping others improve",
      internal: "self-improvement, refinement, organization, helpfulness, dedication",
      external: "daily work, methods, habits, crafts, health, quality improvement, supporting others",
      exampleContext: "improving work methods, refining skills, supporting teammates, or optimizing healthy daily habits"
    },
    ar: {
      label: "المنزل السادس",
      short: "التطور والدقة والعمل اليومي ومساعدة الغير",
      summary: "التطوير، والدقة، والصحة، والعمل اليومي، ومساعدة الآخرين على التحسن",
      internal: "تطوير الذات، الإتقان، التنظيم، خدمة ومساعدة الآخرين",
      external: "العمل اليومي، الأساليب، العادات، الصحة، تحسين الجودة، دعم الآخرين",
      exampleContext: "تطوير أساليب العمل، والدقة في الإنجاز، ومساعدة الآخرين على التطور"
    }
  },
  7: {
    balancedBy: 1,
    en: {
      label: "7th House",
      short: "Partnerships & One-on-One Harmony",
      summary: "Matters relating to mutuality, fairness, marriage, partnerships, and trusted agreements",
      internal: "balance, harmony, fairness, cooperation, mutual respect",
      external: "one-on-one relationships, business partnerships, marriage, agreements, collaborations",
      exampleContext: "building fair partnerships, strengthening close relationships, or negotiating win-win agreements"
    },
    ar: {
      label: "المنزل السابع",
      short: "الشراكات والعلاقات الثنائية والتوازن",
      summary: "التوازن، والعدل، والشراكات، والزواج، والاتفاقيات المتبادلة",
      internal: "التوازن، الانسجام، الإنصاف، التعاون، الاحترام المتبادل",
      external: "العلاقات الثنائية، الشراكات المهنية، الزواج، الاتفاقيات والتعاون",
      exampleContext: "بناء شراكات عادلة ومتوازنة وتقوية العلاقات القريبة والاتفاقيات الواضحة"
    }
  },
  8: {
    balancedBy: 2,
    en: {
      label: "8th House",
      short: "Depth, Transparency & Renewal",
      summary: "Matters relating to deep bonds, transparency, shared resources, healing, and transformative clarity",
      internal: "transparency, regeneration, non-attachment, deep understanding, acceptance",
      external: "deep trust, shared resources, major renewals, uncovering hidden insights, emotional healing",
      exampleContext: "speaking with complete transparency, understanding root causes, or embracing deep positive transformation"
    },
    ar: {
      label: "المنزل الثامن",
      short: "الشفافية وعمق الحياة والتجدد",
      summary: "الشفافية، وعمق الحياة، وكشف المستور، والتجدد، والموارد المشتركة",
      internal: "الشفافية، التجدد، الفهم العميق، القبول، القوة الداخلية",
      external: "الثقة العميقة، الموارد المشتركة، التحولات الكبرى، كشف الحقائق بوضوح",
      exampleContext: "التحدث بشفافية كاملة وفهم جذور المواقف والاستعداد للتطور الجذري"
    }
  },
  9: {
    balancedBy: 3,
    en: {
      label: "9th House",
      short: "Higher Vision, Wisdom & Horizons",
      summary: "Matters relating to life purpose, higher learning, travel, philosophy, teaching, and expanding horizons",
      internal: "open-mindedness, optimism, purpose, wisdom, freedom",
      external: "higher education, teaching, publishing, travel, global perspectives, inspiring philosophies",
      exampleContext: "exploring big philosophies, traveling, teaching others, or expanding into global horizons"
    },
    ar: {
      label: "المنزل التاسع",
      short: "الحكمة والتوسع المعرفي والغرض من الحياة",
      summary: "استكشاف الحياة، والغرض الأعلى، والتعليم العالي، والسفر، ونشر المعرفة",
      internal: "تفتح العقل، التفاؤل، الهدف، الحكمة، الحرية الفكرية",
      external: "التعليم العالي، التدريس، النشر، السفر، الآفاق العالمية",
      exampleContext: "التعلم العميق والسفر وتوسيع الأفق الفكري ومشاركة الحكمة مع الآخرين"
    }
  },
  10: {
    balancedBy: 4,
    en: {
      label: "10th House",
      short: "Vocation, Public Life & Legacy",
      summary: "Matters relating to career path, vocation, public reputation, leadership, and long-term legacy",
      internal: "commitment, determination, mastery, responsibility, discipline",
      external: "vocation, career evolution, public recognition, achievements, long-term legacy",
      exampleContext: "career direction, mastering different crafts/professions over life, public achievements, or building a lasting reputation"
    },
    ar: {
      label: "المنزل العاشر",
      short: "المهنة والحياة العامة والإرث",
      summary: "المهنة، والمسار المهني، والحياة العامة، والإنجازات، وبناء السمعة والإرث",
      internal: "الالتزام، التصميم، الإتقان، المسؤولية، الانضباط",
      external: "المهنة، المسار المهني، الإنجازات العامة، التقدير، الإرث المستدام",
      exampleContext: "المسار المهني وتطور المهن عبر الحياة وتحقيق الإنجازات وبناء السمعة المهنية"
    }
  },
  11: {
    balancedBy: 5,
    en: {
      label: "11th House",
      short: "Communities, Teams & Shared Vision",
      summary: "Matters relating to groups, friendships, organizations, communities, and shared ideals",
      internal: "contribution, shared visions, group loyalty, humanitarian ideals",
      external: "teams, friend circles, organizations, communities, collaborative networks",
      exampleContext: "staying dedicated to their team, study group, friend circle, or community organization"
    },
    ar: {
      label: "المنزل الحادي عشر",
      short: "المجموعات والفرق والمجتمعات",
      summary: "المجموعات، والأصدقاء، والمنظمات، وفرق العمل، والرؤى المشتركة",
      internal: "المساهمة، الرؤى المشتركة، الوفاء للمجموعة، العمل الجماعي",
      external: "فرق العمل، دوائر الأصدقاء، المنظمات، المجتمعات، الشبكات المهنية",
      exampleContext: "الالتزام تجاه فريقه أو مجموعة أصدقائه أو المنظمة التي ينتمي إليها"
    }
  },
  12: {
    balancedBy: 6,
    en: {
      label: "12th House",
      short: "Inner Peace, Intuition & Spirituality",
      summary: "Matters relating to inner peace, reflection, faith, subconscious intuition, and compassionate stillness",
      internal: "intuition, mindfulness, faith, empathy, inner serenity, spiritual connection",
      external: "quiet reflection, rest, dreams, spiritual growth, behind-the-scenes wisdom",
      exampleContext: "spiritual reflection, calm intuition, quiet recharge moments, and inner peace"
    },
    ar: {
      label: "المنزل الثاني عشر",
      short: "السلام الداخلي والحدس والروحانية",
      summary: "السلام الداخلي، والروحانية، والعقل الباطن، والحدس، والتأمل، والاتصال الروحي",
      internal: "الحدس، الوعي، الإيمان، التعاطف، السكينة الداخلية",
      external: "التأمل، الراحة الهادئة، النمو الروحي، الحكمة الداخلية العميقة",
      exampleContext: "التأمل الهادئ، والروحانية، والحدس العميق، والسكينة الداخلية"
    }
  }
};

export const ASPECTS = [
  { key: "Conjunction", symbol: "☌", angle: 0, orb: 7, color: "#d97706", en: { name: "Conjunction (0°)", meaning: "Connection & blend" }, ar: { name: "اقتران (0°)", meaning: "اتصال واندماج" } },
  { key: "Opposition", symbol: "☍", angle: 180, orb: 7, color: "#e11d48", en: { name: "Opposition (180°)", meaning: "Balance & duality" }, ar: { name: "مقابلة (180°)", meaning: "توازن وتقابل" } },
  { key: "Trine", symbol: "△", angle: 120, orb: 6, color: "#0284c7", en: { name: "Trine (120°)", meaning: "Harmony & natural flow" }, ar: { name: "تثليث (120°)", meaning: "انسجام وتدفق طبيعي" } },
  { key: "Square", symbol: "□", angle: 90, orb: 6, color: "#dc2626", en: { name: "Square (90°)", meaning: "Growth catalyst" }, ar: { name: "تربيع (90°)", meaning: "محفز للنمو والتطور" } },
  { key: "Sextile", symbol: "✶", angle: 60, orb: 5, color: "#059669", en: { name: "Sextile (60°)", meaning: "Opportunity & synergy" }, ar: { name: "تسديس (60°)", meaning: "فرصة وتآزر" } }
];
