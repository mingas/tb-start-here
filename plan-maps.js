/* ============================================================================
 * plan-maps.js 3.0.0 · Start Here / My Hormone Plan · content and selection
 * ----------------------------------------------------------------------------
 * Full rewrite, January 2027. Every pick is chosen by hand: no keyword ranking.
 * Page names (LABEL) are written by the build script from the live site, and
 * the build fails if a page does not exist.
 *
 * Input:  { track, ageBand, goal, stage, periods? }   periods: women only
 * Output: HormonePlan.buildPlan(answers, { weekIndex }) -> plan object
 * Saved plans from version 2 (no `periods`) keep working: age decides instead.
 * ==========================================================================*/
(function (root) {
  'use strict';
  var VERSION = '3.0.0';

  /* page names, written by the build */
  var LABEL = {
   "/age-well": "Age Well: strength, balance and the long run",
   "/foods/alcohol": "Alcohol",
   "/foods/almonds": "Almonds",
   "/foods/apples": "Apples",
   "/foods/bananas": "Bananas",
   "/foods/barley": "Barley",
   "/foods/beans": "Beans",
   "/foods/beer": "Beer",
   "/foods/beets": "Beetroot",
   "/foods/blueberries": "Berries",
   "/foods/broccoli": "Broccoli",
   "/foods/cabbage": "Cabbage",
   "/foods/chamomile-tea": "Chamomile tea",
   "/foods/chicken": "Chicken",
   "/foods/citrus": "Oranges and citrus",
   "/foods/coffee": "Coffee",
   "/foods/cottage-cheese": "Cottage cheese",
   "/foods/eggs": "Eggs",
   "/foods/energy-drinks": "Energy drinks",
   "/foods/extra-virgin-olive-oil": "Extra-virgin olive oil",
   "/foods/grass-fed-beef": "Lean beef",
   "/foods/greek-yogurt": "Greek yoghurt",
   "/foods/high-mercury-fish": "High-mercury predatory fish",
   "/foods/kale": "Kale",
   "/foods/kiwi": "Kiwi",
   "/foods/lentils": "Lentils",
   "/foods/milk": "Milk",
   "/foods/oats": "Oats",
   "/foods/potatoes": "Potatoes",
   "/foods/pre-workout-stimulants": "Pre-workout stimulants",
   "/foods/processed-meat": "Processed meat",
   "/foods/red-peppers": "Red peppers",
   "/foods/salmon": "Salmon",
   "/foods/sardines": "Sardines",
   "/foods/soy-tofu": "Tofu and edamame",
   "/foods/spinach": "Spinach",
   "/foods/sugary-drinks": "Sugary drinks",
   "/foods/tomatoes": "Tomatoes",
   "/foods/tuna": "Tuna",
   "/foods/ultra-processed-foods": "Ultra-processed foods",
   "/foods/walnuts": "Walnuts",
   "/home-hormone-audit": "Home hormone audit",
   "/hormone-tracker": "90-day symptom tracker",
   "/how-to-read-blood-test-results": "How to read your blood test results",
   "/hrt-checker": "HRT checker",
   "/libido": "Low desire in men: causes and what helps",
   "/meal-plan-generator": "Meal plan generator",
   "/medications-that-lower-libido": "Medicines that can lower desire",
   "/menopause-stage-quiz": "Menopause stage check",
   "/mens-articles/best-diet-for-testosterone": "The Best Diet for Testosterone: Low-Fat, Keto, Vegan and Fasting Compared",
   "/mens-articles/cold-showers-ice-baths-testosterone": "Cold Showers and Ice Baths: What They Do, and Don't Do, for Testosterone",
   "/mens-articles/creatine-hair-loss-kidneys-testosterone": "Creatine for Men: Hair Loss, Kidneys and Testosterone Myths",
   "/mens-articles/does-cannabis-lower-testosterone": "Does Cannabis Lower Testosterone? What the Evidence Actually Shows",
   "/mens-articles/does-lifting-increase-testosterone": "Does Lifting Weights Increase Testosterone? What the Research Actually Shows",
   "/mens-articles/erectile-dysfunction-and-testosterone": "Erectile Dysfunction and Testosterone: Is Low T to Blame?",
   "/mens-articles/fatherhood-and-testosterone": "Fatherhood and Testosterone: Why New Dads' Levels Fall, and Why That's Normal",
   "/mens-articles/fatty-liver-and-testosterone": "Fatty Liver and Testosterone: The Loop Nobody Explains",
   "/mens-articles/glp1-and-testosterone": "GLP-1 Medications and Testosterone in Men: The Trade Nobody Explains",
   "/mens-articles/gynaecomastia-causes-men": "Man Boobs or Gynaecomastia? The Causes in Men Who Have Never Touched Steroids",
   "/mens-articles/low-testosterone-and-lifespan": "Does Low Testosterone Shorten Your Life? What 24,000 Men Revealed",
   "/mens-articles/pelvic-floor-exercises-for-men": "Pelvic Floor Exercises for Men: Erections, Leaks and Control",
   "/mens-articles/prolactin-and-testosterone": "Prolactin: The Test That Changes the Diagnosis",
   "/mens-articles/sarcopenia-muscle-loss-after-50": "Muscle Loss After 50: Sarcopenia, Testosterone and What Actually Slows It",
   "/mens-articles/sauna-and-testosterone": "Sauna and Testosterone: Heart, Hormones and Sperm",
   "/mens-articles/shift-work-and-testosterone": "Night Shifts and Testosterone: What Shift Work Does to Your Hormones",
   "/mens-articles/sleep-apnoea-and-testosterone": "Sleep Apnoea and Testosterone: Why Treating One Does Not Fix the Other",
   "/mens-articles/testosterone-and-bone-health": "Testosterone and Bone Health in Men: Why Density Is Not the Same as Strength",
   "/mens-articles/testosterone-and-depression": "Low Testosterone and Depression: Which One Are You Dealing With?",
   "/mens-articles/testosterone-and-diabetes": "Testosterone and Type 2 Diabetes: What the Trials Actually Found",
   "/mens-articles/testosterone-anxiety-irritability": "Low Testosterone, Anxiety and Irritability: What's Hormonal and What Isn't",
   "/mens-articles/thyroid-and-testosterone": "Thyroid and Testosterone in Men: The Overlap Your Blood Test Can Miss",
   "/mens-articles/trt-and-fertility": "Will TRT Make You Infertile? What to Know Before You Start",
   "/mens-articles/trt-and-heart-health": "Is TRT Safe for Your Heart? What the Largest Trial Actually Found",
   "/mens-articles/trt-before-and-after": "TRT Before and After: What Actually Changes, and When",
   "/mens-articles/trt-side-effects": "TRT Side Effects: What's Normal, What's Fixable, What Needs Checking",
   "/mens-articles/under-eating-and-testosterone": "Dieting Too Hard: What Under-Eating Does to Men's Testosterone",
   "/mens-articles/vaping-nicotine-pouches-testosterone": "Vaping, Nicotine Pouches and Testosterone: What Nicotine Really Does to Men",
   "/mens-articles/what-causes-low-testosterone": "What Causes Low Testosterone? The Full List, Most Common First",
   "/perimenopause-blood-test": "Perimenopause blood test guide",
   "/questions/am-i-in-perimenopause": "Am I in perimenopause? How to tell.",
   "/questions/best-diet-for-menopause": "What's the best diet for menopause?",
   "/questions/can-perimenopause-cause-anxiety": "Can perimenopause cause anxiety?",
   "/questions/do-i-have-low-testosterone": "Do I have low testosterone? How to tell.",
   "/questions/do-testosterone-supplements-work": "Do testosterone supplements actually work?",
   "/questions/does-alcohol-lower-testosterone": "Does alcohol lower testosterone?",
   "/questions/does-cardio-lower-testosterone": "Does too much cardio lower testosterone?",
   "/questions/does-inositol-help-pcos": "Does inositol help with PCOS?",
   "/questions/does-magnesium-help-sleep": "Does magnesium help you sleep?",
   "/questions/does-sleep-affect-testosterone": "Does poor sleep lower testosterone?",
   "/questions/does-stress-lower-testosterone": "Does stress lower testosterone?",
   "/questions/does-testosterone-build-muscle": "Does testosterone actually build muscle?",
   "/questions/does-testosterone-slow-ageing": "Does testosterone slow ageing?",
   "/questions/hormone-imbalance-symptoms": "What are the signs of a hormonal imbalance?",
   "/questions/how-to-sleep-better-after-40": "How can I sleep better after 40?",
   "/questions/how-to-start-strength-training-after-40": "How do I start strength training after 40?",
   "/questions/hrt-benefits": "What are the benefits of HRT?",
   "/questions/increase-testosterone-naturally": "How can you increase testosterone naturally?",
   "/questions/low-testosterone-erectile-dysfunction": "Can low testosterone cause erectile dysfunction?",
   "/questions/low-testosterone-symptoms": "What are the signs and symptoms of low testosterone?",
   "/questions/low-testosterone-weight-gain": "Can low testosterone cause weight gain or belly fat?",
   "/questions/menopause-fatigue": "Why am I so tired? Fatigue in menopause",
   "/questions/morning-vs-evening-testosterone": "Is morning testosterone really higher than evening?",
   "/questions/normal-testosterone-levels-by-age": "What's a normal testosterone level by age?",
   "/questions/pcos-symptoms": "What are the symptoms of PCOS?",
   "/questions/supplements-for-menopause": "What supplements help with menopause?",
   "/questions/waking-up-3am-perimenopause": "Why do I wake up at 3am during perimenopause?",
   "/questions/what-helps-with-hot-flashes": "What helps with hot flushes?",
   "/questions/what-is-free-testosterone": "What is free testosterone (and why it matters)?",
   "/questions/what-is-shbg": "What does SHBG mean on a blood test?",
   "/questions/what-slows-skin-ageing-men-women": "What slows skin ageing in men and women?",
   "/questions/when-to-start-hrt": "When should you start HRT?",
   "/supplements/adaptogen-blends": "Adaptogen Blends",
   "/supplements/apple-cider-vinegar": "Apple Cider Vinegar",
   "/supplements/black-cohosh": "Black Cohosh",
   "/supplements/calcium-b6": "Calcium",
   "/supplements/creatine": "Creatine Monohydrate",
   "/supplements/creatine-women": "Creatine Monohydrate",
   "/supplements/detox-cleanse": "Detox & Cleanse Products",
   "/supplements/dhea": "DHEA",
   "/supplements/dong-quai": "Dong Quai",
   "/supplements/ecdysterone": "Ecdysterone",
   "/supplements/evening-primrose-oil": "Evening Primrose Oil",
   "/supplements/forskolin": "Forskolin",
   "/supplements/ginseng": "Ginseng (Panax)",
   "/supplements/hormone-balancing-blends": "'Hormone-Balancing' Blends",
   "/supplements/inositol": "Myo-Inositol",
   "/supplements/iron": "Iron",
   "/supplements/l-citrulline": "L-Citrulline",
   "/supplements/maca": "Maca",
   "/supplements/magnesium": "Magnesium",
   "/supplements/phytoestrogens": "Soya or red clover",
   "/supplements/pregnenolone": "Pregnenolone",
   "/supplements/proprietary-blends": "Proprietary 'T-Booster' Blends",
   "/supplements/saffron": "Saffron",
   "/supplements/st-johns-wort": "St John's Wort",
   "/supplements/tongkat-ali": "Tongkat Ali",
   "/supplements/tribulus": "Tribulus Terrestris",
   "/supplements/turkesterone": "Turkesterone",
   "/supplements/vitamin-b12": "Vitamin B12",
   "/supplements/vitamin-b12-women": "Vitamin B12",
   "/supplements/vitamin-d3-k2": "Vitamin D",
   "/supplements/vitamin-d3-k2-women": "Vitamin D",
   "/supplements/vitamin-e": "Vitamin E",
   "/supplements/vitex": "Vitex / Chasteberry",
   "/supplements/wild-yam": "Wild Yam",
   "/supplements/zinc": "Zinc",
   "/supplements/zma": "ZMA",
   "/testosterone-blood-test": "Testosterone blood test guide",
   "/testosterone-levels-by-age": "Testosterone by age",
   "/testosterone-test": "Testosterone symptom check",
   "/tools/cortisol-stress-check": "Cortisol & Stress Check",
   "/tools/erection-health-check": "Erection Health Check",
   "/tools/free-testosterone-calculator": "Free Testosterone Calculator",
   "/tools/hormone-imbalance-check": "Hormone Imbalance Check",
   "/tools/low-testosterone-score": "Low Testosterone Symptom Score",
   "/tools/menopause-symptom-score": "Menopause Symptom Score",
   "/tools/menopause-weight-quiz": "Menopause Weight-Gain Check",
   "/tools/ovulation-cycle-calculator": "Ovulation & Cycle Calculator",
   "/tools/pcos-symptom-checker": "PCOS Symptom Checker",
   "/tools/protein-intake-calculator": "Protein Intake Calculator",
   "/tools/sleep-quality-score": "Sleep Quality Score",
   "/tools/testosterone-gains-quiz": "Is Testosterone Limiting Your Gains?",
   "/tools/waist-to-height-ratio": "Waist-to-Height Ratio",
   "/wake-up-tired-after-8-hours": "Why you wake up tired after eight hours",
   "/womens-articles/adenomyosis-explained": "Adenomyosis: The Condition Behind Heavy, Painful Periods",
   "/womens-articles/adrenal-fatigue-myth": "\"Adrenal Fatigue\": What's Real, What's Not, and What to Do Instead",
   "/womens-articles/alcohol-and-womens-hormones": "Alcohol and Your Hormones: The Honest Picture for Women",
   "/womens-articles/bone-health-menopause-osteoporosis": "Protecting Your Bones Before and After Menopause",
   "/womens-articles/caffeine-and-womens-hormones": "Caffeine and Your Hormones: Friend, Foe, or Just Complicated?",
   "/womens-articles/cervical-screening-after-40": "Cervical Screening in Your 40s, 50s and 60s: What's Changed and What to Expect",
   "/womens-articles/coming-off-the-pill-hormones": "Coming Off the Pill: What Actually Happens to Your Hormones",
   "/womens-articles/cortisol-stress-hormones-women": "Cortisol and Your Hormones: How Stress Hijacks the System",
   "/womens-articles/does-hrt-cause-weight-gain": "Does HRT Cause Weight Gain? What the Evidence Actually Shows",
   "/womens-articles/early-menopause-before-45": "Early Menopause: When It Arrives Before You Expected",
   "/womens-articles/eating-for-your-hormones": "Eating for Your Hormones: A No-Nonsense Plate",
   "/womens-articles/endometriosis-period-pain": "Endometriosis: When Period Pain Isn't Just \"Bad Periods\"",
   "/womens-articles/fezolinetant-elinzanetant-hot-flushes": "Fezolinetant and Elinzanetant: The New Non-Hormonal Hot Flush Treatments",
   "/womens-articles/fibroids-heavy-periods": "Fibroids: A Common Cause of Heavy Periods Few People Mention",
   "/womens-articles/glp1-and-womens-hormones": "GLP-1 Medications and Women's Hormones: What Nobody Tells You",
   "/womens-articles/hormonal-vs-nonhormonal-contraception": "Hormonal vs Non-Hormonal Contraception: A Plain Guide",
   "/womens-articles/hot-flushes-night-sweats-what-helps": "Hot Flushes and Night Sweats: What's Really Happening (and What Helps)",
   "/womens-articles/how-long-do-menopause-symptoms-last": "How Long Do Menopause Symptoms Actually Last?",
   "/womens-articles/hrt-patches-gel-spray-or-tablets": "HRT Patches, Gel, Spray or Tablets: How to Choose",
   "/womens-articles/hrt-progestogen-options": "Choosing the Progestogen in Your HRT: Utrogestan, Synthetic Progestogens or the Coil",
   "/womens-articles/hrt-side-effects": "HRT Side Effects: What Settles, What Needs Changing, What Needs Checking",
   "/womens-articles/hypothalamic-amenorrhea-training": "When Hard Training Stops Your Periods: Hypothalamic Amenorrhea",
   "/womens-articles/intermittent-fasting-women-hormones": "Is Intermittent Fasting Right for Women's Hormones?",
   "/womens-articles/iron-deficiency-heavy-periods-fatigue": "Iron, Fatigue and Heavy Periods: The Link That's Easy to Miss",
   "/womens-articles/low-oestrogen-symptoms": "Low Oestrogen: The Symptoms, and Why It Isn't Only Menopause",
   "/womens-articles/menopause-after-breast-cancer": "Menopause After Breast Cancer: Managing Symptoms When HRT Isn't an Option",
   "/womens-articles/menopause-and-diabetes-risk": "Menopause and Type 2 Diabetes: What Actually Drives the Risk",
   "/womens-articles/menopause-at-work": "Navigating Menopause at Work: A Practical Survival Guide",
   "/womens-articles/menopause-autoimmune": "Menopause or Autoimmune? The Overlap That Delays Diagnosis for Years",
   "/womens-articles/menopause-brain-fog": "Menopause Brain Fog: Why It Happens and When It Lifts",
   "/womens-articles/menopause-depression": "Menopause and Depression: When Low Mood Is Hormonal",
   "/womens-articles/menopause-hearing-tinnitus": "Ringing Ears and Menopause: What the Evidence Shows",
   "/womens-articles/menopause-heart-health": "The Heart-Health Shift Every Woman Should Know at Menopause",
   "/womens-articles/menopause-hrt-dementia-risk": "Menopause, HRT and Dementia: What the Evidence Actually Says",
   "/womens-articles/menopause-sleep-apnoea": "Sleep Apnoea After Menopause: The Cause of Exhaustion Women Miss",
   "/womens-articles/menopause-sleep-hormones": "Can't Sleep the Way You Used To? How Hormones Hijack Your Rest",
   "/womens-articles/menopause-tendon-pain": "Menopause and tendon pain: heel, Achilles and hip pain explained",
   "/womens-articles/menopause-weight-loss": "Losing Weight in Menopause: What Actually Works After 45",
   "/womens-articles/menstrual-cycle-phases-explained": "Your Cycle, Phase by Phase: A Simple Map",
   "/womens-articles/ovarian-cancer-symptoms-menopause": "Ovarian Cancer Symptoms: Why They're Mistaken for Menopause or IBS",
   "/womens-articles/pcos-explained": "PCOS, Explained: The Most Common Hormone Condition in Women",
   "/womens-articles/pelvic-organ-prolapse-menopause": "Pelvic Organ Prolapse After Menopause: Signs, Causes and Treatments That Work",
   "/womens-articles/perimenopause-adhd-women": "Perimenopause and ADHD: Why So Many Women Are Diagnosed Now",
   "/womens-articles/perimenopause-anxiety-mood": "Why Anxiety Spikes in Perimenopause (and What Calms It)",
   "/womens-articles/perimenopause-diagnosis-2026": "You Can Be in Perimenopause With Regular Periods",
   "/womens-articles/perimenopause-first-signs": "Perimenopause: The First Signs Most Women Miss",
   "/womens-articles/perimenopause-periods-heavy-irregular": "Heavy or Erratic Periods in Perimenopause: What's Normal, What's Not",
   "/womens-articles/perimenopause-rage-irritability": "Perimenopause Rage: Why You Feel So Angry, and What Actually Helps",
   "/womens-articles/perimenopause-social-media-hype": "Perimenopause on social media: what's true and what's hype",
   "/womens-articles/perimenopause-vs-menopause": "Perimenopause vs Menopause: What's the Difference?",
   "/womens-articles/pms-vs-pmdd": "PMS or Something More? Understanding PMDD",
   "/womens-articles/postmenopausal-bleeding": "Bleeding After Menopause: Why It Always Needs Checking (and What It Usually Is)",
   "/womens-articles/postpartum-hormones-explained": "The Hormone Crash After Birth: Postpartum, Honestly",
   "/womens-articles/pregnant-in-perimenopause": "Can You Get Pregnant in Perimenopause? Yes, and Here's How Long It Lasts",
   "/womens-articles/recurrent-utis-after-menopause": "Recurrent UTIs After Menopause: Why They Keep Coming Back and What Prevents Them",
   "/womens-articles/restless-legs-menopause": "Restless Legs in Menopause: Causes and What Helps",
   "/womens-articles/should-you-test-your-hormones": "Should You Get Your Hormones Tested? A Practical Guide",
   "/womens-articles/stopping-hrt": "Stopping HRT: When, How and What to Expect",
   "/womens-articles/strength-training-midlife-hormones": "Why Lifting Weights Is the Best Thing for Midlife Hormones",
   "/womens-articles/supplements-women-hormones-evidence": "Supplements for Women's Hormones: What the Evidence Says (and Doesn't)",
   "/womens-articles/thyroid-or-hormones-women": "Thyroid or Hormones? Why Women Get Misdiagnosed",
   "/womens-articles/vaginal-dryness-intimacy-menopause": "Vaginal Dryness and Intimacy After Menopause, You Have Options",
   "/womens-articles/weighted-vest-rucking-menopause": "Weighted vests and rucking for menopause: do they protect your bones?",
   "/womens-articles/what-age-does-menopause-start": "What Age Does Menopause Start? The Average, the Range and What Moves It",
   "/womens-articles/womens-hormones-explained": "Oestrogen, Progesterone and Testosterone: A Woman's Hormones, Explained",
   "/workout-generator": "Workout generator"
  };

  /* ======================================================================== *
   * CONTENT. Every claim below has its source in SRC. Check both together.
   * ======================================================================== */
  var SRC = {
    endo:     { t: "Endocrine Society, testosterone guideline, 2018", u: "https://pubmed.ncbi.nlm.nih.gov/29562364/" },
    sleepT:   { t: "Sleep and testosterone, 10 young men, 2011", u: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4445839/" },
    travMood: { t: "TRAVERSE trial, mood and energy, 5,204 men, 2024", u: "https://pubmed.ncbi.nlm.nih.gov/38205962/" },
    loseT:    { t: "Weight loss and testosterone, 24 studies, 2013", u: "https://pubmed.ncbi.nlm.nih.gov/23482592/" },
    lift:     { t: "Hormones after lifting and muscle growth, 2010", u: "https://pubmed.ncbi.nlm.nih.gov/19910330/" },
    ed:       { t: "Erection problems and heart disease, review, 2014", u: "https://pubmed.ncbi.nlm.nih.gov/24011423/" },
    cbti:     { t: "Talking therapy for insomnia, 20 trials, 2015", u: "https://pubmed.ncbi.nlm.nih.gov/26054060/" },
    red:      { t: "International Olympic Committee, eating too little for training, 2023", u: "https://pubmed.ncbi.nlm.nih.gov/37752011/" },
    ranger:   { t: "Hormones after US Army Ranger training, 2014", u: "https://pubmed.ncbi.nlm.nih.gov/24423293/" },
    cpap:     { t: "Sleep apnoea treatment and testosterone, 12 studies, 2019", u: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6712440/" },
    ret:      { t: "Strength training and low mood, review of trials, 2018", u: "https://pubmed.ncbi.nlm.nih.gov/29800984/" },
    who:      { t: "World Health Organization, physical activity", u: "https://www.who.int/news-room/fact-sheets/detail/physical-activity" },
    whoDiet:  { t: "World Health Organization, healthy diet", u: "https://www.who.int/news-room/fact-sheets/detail/healthy-diet" },
    trtSafe:  { t: "TRAVERSE trial, heart safety, 2023", u: "https://pubmed.ncbi.nlm.nih.gov/37326322/" },
    ms:       { t: "The Menopause Society, treatment without hormones, 2023", u: "https://pubmed.ncbi.nlm.nih.gov/37252752/" },
    nice:     { t: "NICE menopause guideline, UK", u: "https://www.nice.org.uk/guidance/ng23/chapter/recommendations" },
    straw:    { t: "STRAW+10, the stages of menopause, 2012", u: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3319184/" },
    poi:      { t: "International guideline on early loss of ovary function, 2024", u: "https://pubmed.ncbi.nlm.nih.gov/39660328/" },
    swanMind: { t: "SWAN study, thinking and memory, 2,362 women, 2009", u: "https://pubmed.ncbi.nlm.nih.gov/19470968/" },
    swanBody: { t: "SWAN study, body changes at menopause, 2019", u: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6483504/" },
    ucl:      { t: "University College London, depression in perimenopause, 2024", u: "https://www.ucl.ac.uk/news/2024/may/women-are-40-more-likely-experience-depression-during-perimenopause" },
    cbtMeno:  { t: "Talking therapy for sleep in menopause, review, 2025", u: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12835450/" },
    bone:     { t: "Strength training and bone, review of trials, 2025", u: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12107943/" },
    cdcHeavy: { t: "US CDC, heavy periods", u: "https://cdc.gov/female-blood-disorders/about/heavy-menstrual-bleeding.html" },
    aafp:     { t: "Abnormal bleeding, American Family Physician, 2019", u: "https://www.aafp.org/pubs/afp/issues/2019/0401/p435.html" },
    nTired:   { t: "NHS, UK, tiredness", u: "https://www.nhs.uk/symptoms/tiredness-and-fatigue/" },
    nApnoea:  { t: "NHS, UK, sleep apnoea", u: "https://www.nhs.uk/conditions/sleep-apnoea/" },
    nInsom:   { t: "NHS, UK, insomnia", u: "https://www.nhs.uk/conditions/insomnia/" },
    nED:      { t: "NHS, UK, erection problems", u: "https://www.nhs.uk/conditions/erection-problems-erectile-dysfunction/" },
    nPriap:   { t: "NHS, UK, painful erections", u: "https://www.nhs.uk/symptoms/priapism-painful-erections/" },
    nLibido:  { t: "NHS, UK, low sex drive", u: "https://www.nhs.uk/symptoms/loss-of-libido/" },
    nDep:     { t: "NHS, UK, symptoms of depression", u: "https://www.nhs.uk/mental-health/conditions/depression-in-adults/symptoms/" },
    nT2:      { t: "NHS, UK, type 2 diabetes symptoms", u: "https://www.nhs.uk/conditions/type-2-diabetes/symptoms/" },
    nStroke:  { t: "NHS, UK, stroke symptoms", u: "https://www.nhs.uk/conditions/stroke/symptoms/" },
    nHeart:   { t: "NHS, UK, heart attack symptoms", u: "https://www.nhs.uk/conditions/heart-attack/symptoms/" },
    nSweat:   { t: "NHS, UK, night sweats", u: "https://www.nhs.uk/symptoms/night-sweats/" },
    nPMB:     { t: "NHS, UK, bleeding after menopause", u: "https://www.nhs.uk/symptoms/post-menopausal-bleeding/" },
    nIrreg:   { t: "NHS, UK, irregular periods", u: "https://www.nhs.uk/symptoms/irregular-periods/" },
    nMissed:  { t: "NHS, UK, missed periods", u: "https://www.nhs.uk/symptoms/missed-or-late-periods/" },
    nIron:    { t: "NHS, UK, low iron", u: "https://www.nhs.uk/conditions/iron-deficiency-anaemia/" },
    nConf:    { t: "NHS, UK, sudden confusion", u: "https://www.nhs.uk/symptoms/confusion/" },
    nPMDD:    { t: "NHS, UK, PMDD", u: "https://www.nhs.uk/conditions/pmdd-premenstrual-dysphoric-disorder/" },
    nOvary:   { t: "NHS, UK, ovarian cancer symptoms", u: "https://www.nhs.uk/conditions/ovarian-cancer/symptoms/" },
    nHRTse:   { t: "NHS, UK, side effects of HRT", u: "https://www.nhs.uk/medicines/hormone-replacement-therapy-hrt/side-effects-of-hormone-replacement-therapy-hrt/" },
    nOsteo:   { t: "NHS, UK, osteoporosis", u: "https://www.nhs.uk/conditions/osteoporosis/" },
    nEarly:   { t: "NHS, UK, early menopause", u: "https://www.nhs.uk/conditions/early-or-premature-menopause/" },
    nThy:     { t: "NHS, UK, underactive thyroid", u: "https://www.nhs.uk/conditions/underactive-thyroid-hypothyroidism/" },
    nHyper:   { t: "NHS, UK, overactive thyroid", u: "https://www.nhs.uk/conditions/overactive-thyroid-hyperthyroidism/symptoms/" },
    nB12:     { t: "NHS, UK, low vitamin B12", u: "https://www.nhs.uk/conditions/vitamin-b12-or-folate-deficiency-anaemia/" },
    pelvic:   { t: "Pelvic floor exercises for erection problems, trial, 2005", u: "https://pmc.ncbi.nlm.nih.gov/articles/PMC1324914/" },
    cdcMat:   { t: "US CDC, warning signs in pregnancy and the year after", u: "https://www.cdc.gov/hearher/maternal-warning-signs/index.html" },
    nAfter:   { t: "NHS, UK, your body after the birth", u: "https://www.nhs.uk/pregnancy/labour-and-birth/after-the-birth/your-body/" },
    nPND:     { t: "NHS, UK, depression after a birth", u: "https://www.nhs.uk/mental-health/conditions/postnatal-depression/" },
    nPregW:   { t: "NHS, UK, weight in pregnancy", u: "https://www.nhs.uk/pregnancy/keeping-well/overweight/" },
    nCheck:   { t: "NHS, UK, health check", u: "https://www.nhs.uk/conditions/nhs-health-check/" }
  };

  var GOALS = {
    men:   ['energy', 'libido', 'mood', 'weight', 'sleep', 'strength', 'optimise'],
    women: ['flushes', 'mood', 'cycles', 'brainfog', 'weight', 'energy', 'optimise']
  };
  var GOAL_LABEL = {
    men: { energy: 'Energy', libido: 'Sex drive or erections', mood: 'Mood and motivation', weight: 'Weight and belly fat',
           sleep: 'Sleep', strength: 'Strength and muscle', optimise: 'Staying well' },
    women: { flushes: 'Hot flushes and sweats', mood: 'Mood and anxiety', cycles: 'Periods', brainfog: 'Brain fog',
             weight: 'Weight changes', energy: 'Energy', optimise: 'Staying well' }
  };
  /* question for the weekly check-in, always 1 = bad, 5 = good */
  var CHECK = {
    men: { energy: 'How was your energy this week?', libido: 'How was this side of life this week?', mood: 'How was your mood this week?',
           weight: 'How did eating and moving go this week?', sleep: 'How did you sleep this week?', strength: 'How did training go this week?',
           optimise: 'How did you feel this week?' },
    women: { flushes: 'How did you cope with flushes this week?', mood: 'How was your mood this week?', cycles: 'How did your body feel this week?',
             brainfog: 'How clear was your head this week?', weight: 'How did eating and moving go this week?', energy: 'How was your energy this week?',
             optimise: 'How did you feel this week?' }
  };

  /* ---- headline + first lines. Women have three life stages. -------------- */
  var MIRROR = {
    men: {
      energy:   { h: "Tired by mid-afternoon, even after a night's sleep?",
                  s: "Low testosterone can play a part, but poor sleep, low iron, thyroid problems and low mood are common causes too. This plan starts with what is most likely to help, whatever the cause." },
      libido:   { h: "Less desire, or trouble with erections?",
                  s: "These are two different problems. Desire often follows sleep, stress, medicines and mood. Erections often follow your blood vessels. Hormones are one possible cause of both." },
      mood:     { h: "Flatter mood, less drive, a shorter fuse?",
                  s: "Low testosterone and depression can look alike. Do not wait for a hormone answer before you get help with your mood." },
      weight:   { h: "Weight settling around your middle?",
                  s: "Extra weight lowers testosterone in many men, and losing it raises the level again. So the plan starts with food and muscle, not with a hormone." },
      sleep:    { h: "Broken sleep that leaves you flat the next day?",
                  s: "Testosterone rises while you sleep, and short nights can lower it. But first find out what is breaking your sleep." },
      strength: { h: "Training, but not getting the strength you expect?",
                  s: "For most men the answer is in the training, the food and the rest days. Hormones come last on the list." },
      optimise: { h: "Feeling fine, and want to stay that way?",
                  s: "You do not need to fix a hormone that is not broken. This plan looks after your strength, heart, sleep and balance for the long run." }
    },
    women: {
      young: {
        flushes:  { h: "Hot flushes before 40 deserve a proper look.",
                    s: "Menopause is not the usual cause at your age. Thyroid problems, some medicines, anxiety, an infection or early menopause can all do it, so start with a doctor." },
        mood:     { h: "Mood swings, low days or anxiety that feel unlike you?",
                    s: "Hormones can play a part, above all in the days before a period or after a birth. Stress, poor sleep and depression are common causes too, and all of them can be treated." },
        cycles:   { h: "Periods that are irregular, heavy or missing?",
                    s: "Before 40 this is rarely perimenopause. Pregnancy, PCOS, a thyroid problem, stress, hard training or eating too little are more likely." },
        brainfog: { h: "Losing words and your train of thought?",
                    s: "At your age the usual reasons are poor sleep, stress, low mood, low iron, a thyroid problem or a medicine. Most can be found and treated." },
        weight:   { h: "Weight changing without a clear reason?",
                    s: "Weight changes have many causes: sleep, stress, medicines, food and illness. PCOS and thyroid problems are worth a check if your periods have changed too." },
        energy:   { h: "Tired in a way that rest does not fix?",
                    s: "Low iron, poor sleep, stress and thyroid problems are common at your age. This plan helps you look in the right order." },
        optimise: { h: "Feeling well, and want to stay that way?",
                    s: "You do not need to balance hormones that are not out of balance. Strength, sleep and the right checks do more for you now." }
      },
      peri: {
        flushes:  { h: "Hot flushes and night sweats disturbing your days and nights?",
                    s: "They are among the most common signs of perimenopause and menopause. Good treatments exist, with and without hormones, so you do not have to sit it out." },
        mood:     { h: "Mood swings, low days or anxiety that feel unlike you?",
                    s: "The years around the last period can be harder on mood. That is a reason to get help early, not a reason to put up with it." },
        cycles:   { h: "Periods becoming unpredictable, heavier or further apart?",
                    s: "At your age this is often perimenopause. Some changes are normal, and some need a check. This plan explains which ones." },
        brainfog: { h: "Losing words, names and your train of thought?",
                    s: "Many women notice this in perimenopause. Research suggests that part of it is temporary, so it is worth looking for causes you can change." },
        weight:   { h: "Weight settling around your middle?",
                    s: "Around menopause the body gains fat and loses muscle faster, even when the scales move slowly. Keeping muscle matters most." },
        energy:   { h: "Tired in a way that rest does not fix?",
                    s: "Perimenopause can do this, often through broken sleep. Low iron, a thyroid problem and sleep apnoea feel the same, so check them too." },
        optimise: { h: "Want to go into menopause in good shape?",
                    s: "Know the early signs, build muscle and bone now, and keep up with your checks. That is most of the work." }
      },
      after: {
        flushes:  { h: "Still having hot flushes or night sweats?",
                    s: "They can go on for years after the last period, and treatment still works. Sweats that are new, or come with other symptoms, should be checked." },
        mood:     { h: "Low mood or anxiety that feels unlike you?",
                    s: "After menopause your hormones are steadier, so do not put a new low mood down to them. It deserves help in its own right." },
        cycles:   { h: "Bleeding after menopause always needs a check.",
                    s: "If a year has passed since your last period, any bleeding should be seen by a doctor, even once, even if it is light. Most women who bleed do not have cancer, but it has to be ruled out." },
        brainfog: { h: "Losing words, names and your train of thought?",
                    s: "Research suggests that the fog of perimenopause often lifts afterwards. So memory trouble that is new, or getting worse, is worth a check." },
        weight:   { h: "Weight changing, or muscle slipping away?",
                    s: "After menopause, keeping muscle does more for your health than chasing a number on the scales." },
        energy:   { h: "Tired in a way that rest does not fix?",
                    s: "Sleep apnoea becomes more common after menopause, and thyroid problems, low iron and heart trouble can feel like plain tiredness. Look for the cause first." },
        optimise: { h: "Staying strong and independent after menopause",
                    s: "Bone, muscle, heart and balance matter most now. All four respond to what you do each week, at any age." }
      }
    }
  };

  var AGE_NOTE = {
    men: {
      u30:      "A truly low testosterone level is uncommon in your 20s, and when it happens a doctor should look for the cause.",
      '30s':    "In your 30s, sleep, weight, stress and medicines usually explain more than age.",
      '40s':    "Testosterone falls slowly with age, but being in your 40s does not explain symptoms on its own.",
      '50s':    "In your 50s, weight, illness and medicines matter as well as age.",
      '60plus': "Past 60, strength, balance and heart health matter more than any hormone number."
    }
  };

  /* ---- three priorities. kind: test | foundation | action ------------------ */
  var L = {
    move:    { title: "Move most days, lift twice a week", kind: 'action', src: ['who'], link: "/workout-generator",
               why: "The World Health Organization advises at least 150 minutes of brisk activity a week, plus strength work on two days. Start small. If activity leaves you much worse for a day or more, stop and talk to a doctor." },
    meals:   { title: "Build meals you can keep to", kind: 'foundation', src: ['whoDiet'], link: "/meal-plan-generator",
               why: "Beans, whole grains, vegetables, fruit and a good source of protein fill you up. No single food burns belly fat." },
    liftMood:{ title: "Lift something, walk somewhere", kind: 'foundation', src: ['ret', 'who'], link: "/questions/how-to-start-strength-training-after-40",
               why: "In a review of trials, strength training eased symptoms of low mood, whether or not people got much stronger. It works alongside other treatment, not instead of it." },
    cbti:    { title: "For long insomnia, ask for CBT-I", kind: 'action', src: ['cbti'], link: "/questions/how-to-sleep-better-after-40",
               why: "This talking therapy helped people fall asleep about 19 minutes sooner across 20 trials, and the gain lasted. It is offered online in many countries." }
  };
  var LEVERS = {
    men: {
      energy: [
        { title: "Look for the cause, not only for testosterone", kind: 'test', src: ['nTired', 'nThy', 'travMood'], link: "/mens-articles/thyroid-and-testosterone",
          why: "Low iron, thyroid problems, diabetes, sleep apnoea, low mood and medicines are common causes. In a large trial, testosterone gave men with low levels only a small lift in energy." },
        { title: "Give sleep a real chance", kind: 'foundation', src: ['sleepT'], link: "/questions/does-sleep-affect-testosterone",
          why: "In a small study, a week of five-hour nights lowered daytime testosterone by 10% to 15% in young men. Short nights also make you tired, whatever your hormones do." },
        L.move ],
      libido: [
        { title: "Treat erection problems as a health check", kind: 'test', src: ['ed', 'nED'], link: "/mens-articles/erectile-dysfunction-and-testosterone",
          why: "They often appear before heart disease, because small blood vessels show trouble first. Ask for blood pressure, cholesterol and blood sugar checks as well as testosterone." },
        { title: "Check the everyday causes of low desire", kind: 'foundation', src: ['nLibido'], link: "/medications-that-lower-libido",
          why: "Stress, tiredness, low mood, alcohol, relationship worries and some medicines all lower desire. Ask before you stop a medicine." },
        { title: "Look after your blood vessels", kind: 'action', src: ['nED', 'pelvic'], link: "/mens-articles/pelvic-floor-exercises-for-men",
          why: "Daily activity, not smoking, less stress and a healthy weight are the first advice for erection problems. Pelvic floor exercises can help some men too." } ],
      mood: [
        { title: "Get help with your mood now", kind: 'test', src: ['travMood', 'nDep'], link: "/mens-articles/testosterone-and-depression",
          why: "In a large trial, testosterone improved mood only a little in men with low levels. Talking therapy and medicines for depression work, so do not wait for a hormone answer." },
        L.liftMood,
        { title: "Ease your biggest strain", kind: 'action', src: ['ranger'], link: "/questions/does-stress-lower-testosterone",
          why: "Extreme strain, with too little food and sleep, lowers testosterone. Everyday stress has not clearly been shown to, but it can wear down sleep and mood." } ],
      weight: [
        L.meals,
        { title: "Keep your muscle while you lose fat", kind: 'action', src: ['who'], link: "/workout-generator",
          why: "Strength work on two days a week protects muscle and helps you stay strong and mobile. Start at a level that suits you." },
        { title: "Check your health, not only testosterone", kind: 'test', src: ['loseT'], link: "/questions/low-testosterone-weight-gain",
          why: "In 24 studies, men who lost weight saw testosterone rise, and the more they lost, the more it rose. Ask about blood pressure and blood sugar first." } ],
      sleep: [
        { title: "Rule out sleep apnoea", kind: 'test', src: ['nApnoea', 'cpap'], link: "/mens-articles/sleep-apnoea-and-testosterone",
          why: "Loud snoring, pauses in breathing and sleepiness by day point to it. It needs its own treatment, and treating it has not been shown to raise testosterone." },
        { title: "Keep one wake-up time", kind: 'foundation', src: ['nInsom'], link: "/questions/how-to-sleep-better-after-40",
          why: "The same wake-up time each day helps set your body clock. If you work shifts, keep the pattern as steady as the job allows." },
        L.cbti ],
      strength: [
        { title: "Train regularly and add a little at a time", kind: 'foundation', src: ['lift'], link: "/mens-articles/does-lifting-increase-testosterone",
          why: "Harder training over time builds strength. Testosterone rises for a short while after a session, but that rise does not explain the gains." },
        { title: "Eat enough for your training", kind: 'action', src: ['red'], link: "/mens-articles/under-eating-and-testosterone",
          why: "Eating too little for the work you do can lower testosterone and slow recovery. Spread protein over the day." },
        { title: "Test only if there is a reason", kind: 'test', src: ['endo'], link: "/tools/testosterone-gains-quiz",
          why: "Slow progress alone is rarely hormonal. Low desire, fewer morning erections or past steroid use are better reasons to ask for a test." } ],
      optimise: [
        { title: "Build strength and balance now", kind: 'action', src: ['who'], link: "/age-well",
          why: "Do strength work on two days a week. From 65, add balance work on three days. Two short home tests on our Age Well page show where you stand." },
        { title: "Keep the basics steady", kind: 'foundation', src: ['who', 'whoDiet'], link: "/questions/increase-testosterone-naturally",
          why: "Regular sleep, daily movement, not smoking and mostly simple food protect your health at any testosterone level." },
        { title: "Have the checks that matter", kind: 'test', src: ['endo', 'nCheck'], link: "/questions/do-i-have-low-testosterone",
          why: "If you feel well, you do not need a testosterone test. Blood pressure, cholesterol, blood sugar and the cancer screening offered in your country tell you more." } ]
    },
    women: {
      flushes: {
        peri: [
          { title: "Know the treatments that work", kind: 'test', src: ['ms', 'nice'], link: "/womens-articles/hot-flushes-night-sweats-what-helps",
            why: "HRT is the most effective treatment, and it suits many women. Without hormones, talking therapy (CBT) and some prescribed medicines help. Supplements are not recommended, because trials do not show clear help." },
          { title: "Make nights easier", kind: 'action', src: ['cbtMeno', 'ms'], link: "/womens-articles/menopause-sleep-hormones",
            why: "A cool room, layers and a fan do not cure flushes, but they make nights more comfortable. CBT also improves sleep in menopause." },
          { title: "Find your own pattern", kind: 'foundation', src: ['ms'], link: "/questions/what-helps-with-hot-flashes",
            why: "Some women notice that alcohol, hot drinks or stress set a flush off. Avoiding triggers is not a proven treatment, so keep only the changes that help you." } ],
        young: [
          { title: "Find the cause first", kind: 'test', src: ['nEarly', 'nSweat', 'nHyper'], link: "/womens-articles/early-menopause-before-45",
            why: "Ask about thyroid problems, your medicines and, if your periods have changed or stopped, early menopause. Early menopause needs treatment to protect your bones and heart." },
          { title: "Keep a two-week record", kind: 'foundation', src: ['nSweat'], link: "/womens-articles/thyroid-or-hormones-women",
            why: "Write down when flushes come, how long they last, your period dates, and any fever or weight loss. It makes the appointment far more useful." },
          { title: "Make nights easier", kind: 'action', src: ['ms'], link: "/questions/how-to-sleep-better-after-40",
            why: "A cool room, layers and a fan do not treat the cause, but they make nights more comfortable while you find it." } ]
      },
      mood: {
        peri: [
          { title: "Ask for help early", kind: 'test', src: ['ucl', 'nice'], link: "/womens-articles/menopause-depression",
            why: "Symptoms of depression are more common in perimenopause than before it. Talking therapy, medicines and, for some women, HRT can help." },
          L.liftMood,
          { title: "Protect your sleep", kind: 'action', src: ['cbtMeno', 'nInsom'], link: "/womens-articles/perimenopause-anxiety-mood",
            why: "Broken nights make anxiety and low mood worse. If night sweats wake you, treat the sweats as well." } ],
        young: [
          { title: "See if it follows your cycle", kind: 'foundation', src: ['nPMDD'], link: "/womens-articles/pms-vs-pmdd",
            why: "Note your mood and period dates for two cycles. Low mood that comes in the two weeks before a period and lifts once it starts may be PMS or PMDD, and both can be treated." },
          { title: "Ask for help if it stays", kind: 'test', src: ['nDep'], link: "/womens-articles/cortisol-stress-hormones-women",
            why: "Low mood on most days for two weeks deserves help, whatever your hormones do. So does low mood in the year after a birth." },
          L.liftMood ],
        after: [
          { title: "Treat it as low mood, not as hormones", kind: 'test', src: ['nDep'], link: "/womens-articles/menopause-depression",
            why: "Talking therapy and medicines work at every age. Ask for a check of your thyroid, your medicines and your sleep at the same time." },
          L.liftMood,
          { title: "Keep company and routine", kind: 'action', src: ['who'], link: "/age-well",
            why: "Daily movement, a steady wake-up time and seeing people give the day a shape. Being active also eases symptoms of anxiety and low mood." } ]
      },
      cycles: {
        peri: [
          { title: "Write down dates and flow", kind: 'foundation', src: ['straw'], link: "/menopause-stage-quiz",
            why: "Cycles that keep changing by seven days or more are the usual sign of early perimenopause. A gap of 60 days or more points to the later part." },
          { title: "Know what is not normal", kind: 'test', src: ['cdcHeavy', 'aafp'], link: "/womens-articles/perimenopause-periods-heavy-irregular",
            why: "Bleeding longer than seven days, between periods or after sex needs a check, even in perimenopause. Heavy periods can be treated." },
          { title: "Watch your iron", kind: 'action', src: ['nIron'], link: "/womens-articles/iron-deficiency-heavy-periods-fatigue",
            why: "Heavy periods are a common cause of low iron. Ask for a blood test with ferritin before you take iron tablets." } ],
        young: [
          { title: "Find the cause", kind: 'test', src: ['nIrreg', 'nMissed'], link: "/womens-articles/pcos-explained",
            why: "Do a pregnancy test first if it is possible. Then ask about PCOS, your thyroid, and training or eating that may be too hard on you." },
          { title: "Write down dates and flow", kind: 'foundation', src: ['nIrreg'], link: "/tools/ovulation-cycle-calculator",
            why: "Three cycles of notes help a doctor choose the right tests: first day, number of days, how heavy, how painful." },
          { title: "Watch your iron", kind: 'action', src: ['nIron'], link: "/womens-articles/iron-deficiency-heavy-periods-fatigue",
            why: "Heavy periods are a common cause of low iron. Ask for a blood test with ferritin before you take iron tablets." } ],
        after: [
          { title: "Get any bleeding checked", kind: 'test', src: ['nPMB'], link: "/womens-articles/postmenopausal-bleeding",
            why: "Thinning of the lining and small growths called polyps are the most common causes. A scan, and sometimes a small sample, shows the cause." },
          { title: "Dryness and pain can be treated", kind: 'action', src: ['nice'], link: "/womens-articles/vaginal-dryness-intimacy-menopause",
            why: "Vaginal oestrogen works for dryness and soreness, and very little of it reaches the rest of the body. Moisturisers and lubricants help too." },
          { title: "Look after your bones", kind: 'foundation', src: ['bone', 'nOsteo'], link: "/womens-articles/bone-health-menopause-osteoporosis",
            why: "Bone thins faster after menopause. Strength work, enough calcium and vitamin D, and not smoking all protect it." } ]
      },
      brainfog: {
        peri: [
          { title: "Know that it often passes", kind: 'foundation', src: ['swanMind'], link: "/womens-articles/menopause-brain-fog",
            why: "In a study of 2,362 women, learning slowed in perimenopause and, on average, recovered afterwards. Trouble that stays or gets worse should be checked." },
          { title: "Check the common causes", kind: 'test', src: ['nThy', 'nB12', 'nApnoea'], link: "/womens-articles/thyroid-or-hormones-women",
            why: "Thyroid problems, low iron, low vitamin B12, sleep apnoea, low mood and some medicines all cloud thinking." },
          { title: "Sleep first, then one thing at a time", kind: 'action', src: ['cbtMeno'], link: "/womens-articles/menopause-sleep-hormones",
            why: "Better nights often mean clearer days. Until then, lists and one task at a time take the pressure off." } ],
        young: [
          { title: "Check the common causes", kind: 'test', src: ['nThy', 'nIron', 'nB12'], link: "/womens-articles/iron-deficiency-heavy-periods-fatigue",
            why: "Low iron, thyroid problems, low vitamin B12, low mood and some medicines all cloud thinking. Tell your doctor about heavy periods." },
          { title: "Protect your sleep", kind: 'foundation', src: ['nInsom'], link: "/questions/how-to-sleep-better-after-40",
            why: "Short or broken nights slow memory and attention in anyone. Keep one wake-up time for two weeks and see what changes." },
          L.move ],
        after: [
          { title: "Have new memory trouble checked", kind: 'test', src: ['swanMind', 'nThy', 'nB12'], link: "/womens-articles/menopause-hrt-dementia-risk",
            why: "Hearing loss, low mood, poor sleep, thyroid problems, low vitamin B12 and medicines can all be treated. See a doctor if it gets worse or gets in the way of daily life." },
          { title: "Sleep first, then one thing at a time", kind: 'foundation', src: ['cbtMeno'], link: "/womens-articles/menopause-sleep-apnoea",
            why: "Better nights often mean clearer days. Snoring and sleepiness by day are worth a check for sleep apnoea." },
          L.move ]
      },
      weight: {
        peri: [
          { title: "Keep your muscle", kind: 'action', src: ['swanBody', 'who'], link: "/womens-articles/strength-training-midlife-hormones",
            why: "In a long study, women gained fat and lost muscle faster around the last period. Strength work on two days a week pushes back." },
          L.meals,
          { title: "Look for other causes", kind: 'test', src: ['nHRTse'], link: "/womens-articles/does-hrt-cause-weight-gain",
            why: "Thyroid problems, poor sleep and some medicines add weight. There is little evidence that most types of HRT do." } ],
        young: [
          L.meals,
          { title: "Keep your muscle", kind: 'action', src: ['who'], link: "/workout-generator",
            why: "Strength work on two days a week helps you keep muscle while you lose fat. Very strict diets can stop your periods." },
          { title: "Look for other causes", kind: 'test', src: ['nIrreg'], link: "/womens-articles/pcos-explained",
            why: "If your periods have changed or you have new facial hair or acne, ask about PCOS and your thyroid. Some medicines add weight too." } ]
      },
      energy: {
        peri: [
          { title: "Check iron, thyroid and B12", kind: 'test', src: ['nIron', 'nThy', 'nB12'], link: "/womens-articles/iron-deficiency-heavy-periods-fatigue",
            why: "If your periods are heavy, ask for ferritin as well as a blood count. Do not take iron without a test." },
          { title: "Fix what breaks your sleep", kind: 'foundation', src: ['cbtMeno', 'nApnoea'], link: "/questions/waking-up-3am-perimenopause",
            why: "Night sweats, worry and sleep apnoea each need their own answer. Treating the cause works better than another early night." },
          L.move ],
        young: [
          { title: "Check iron and thyroid", kind: 'test', src: ['nIron', 'nThy'], link: "/womens-articles/iron-deficiency-heavy-periods-fatigue",
            why: "Periods are a common cause of low iron. Ask for ferritin as well as a blood count, and do not take iron without a test." },
          { title: "Give sleep a real chance", kind: 'foundation', src: ['nInsom'], link: "/womens-articles/adrenal-fatigue-myth",
            why: "Keep one wake-up time for two weeks. 'Adrenal fatigue' is not a recognised illness, so do not pay for tests or powders sold for it." },
          L.move ],
        after: [
          { title: "Check sleep apnoea, thyroid and iron", kind: 'test', src: ['nApnoea', 'nThy', 'nIron'], link: "/womens-articles/menopause-sleep-apnoea",
            why: "Snoring, a dry mouth and sleepiness by day point to sleep apnoea. Low iron after menopause always needs a cause found." },
          { title: "Keep one wake-up time", kind: 'foundation', src: ['cbtMeno'], link: "/womens-articles/menopause-sleep-hormones",
            why: "A steady wake-up time helps set your body clock. CBT for insomnia works after menopause too." },
          L.move ]
      },
      optimise: {
        peri: [
          { title: "Build muscle and bone now", kind: 'action', src: ['bone', 'who'], link: "/womens-articles/strength-training-midlife-hormones",
            why: "Strength training helps protect bone after menopause, and it is easier to start before you need it. Two days a week is enough to begin." },
          { title: "Know the early signs", kind: 'foundation', src: ['nice', 'straw'], link: "/womens-articles/perimenopause-first-signs",
            why: "Changing periods, broken sleep and low mood often come before hot flushes. From 45, a doctor can usually tell without a blood test." },
          { title: "Have the checks that matter", kind: 'test', src: ['nCheck'], link: "/womens-articles/menopause-heart-health",
            why: "Blood pressure, cholesterol, blood sugar and the breast and cervical screening offered in your country tell you more than a hormone test." } ],
        young: [
          { title: "Build strength you can keep", kind: 'action', src: ['who'], link: "/workout-generator",
            why: "Two days of strength work and 150 minutes of brisk activity a week are the best start for bone, heart and mood." },
          { title: "Know your own cycle", kind: 'foundation', src: ['nIrreg'], link: "/womens-articles/menstrual-cycle-phases-explained",
            why: "Knowing your usual pattern makes it easy to notice a change. You do not need to match food or training to each phase." },
          { title: "Have the checks that matter", kind: 'test', src: ['nCheck'], link: "/womens-articles/should-you-test-your-hormones",
            why: "Cervical screening and blood pressure tell you more than a hormone test. If you feel well, you do not need one." } ],
        after: [
          { title: "Train strength and balance", kind: 'action', src: ['bone', 'who'], link: "/age-well",
            why: "Strength work helps protect bone. From 65, add balance work on three days a week. Two short home tests on our Age Well page show where you stand." },
          { title: "Look after your heart and bones", kind: 'foundation', src: ['nOsteo', 'nCheck'], link: "/womens-articles/menopause-heart-health",
            why: "Bone thins faster after menopause, and blood pressure and cholesterol often rise. Ask about your risk of both." },
          { title: "Do not put up with dryness or leaks", kind: 'test', src: ['nice'], link: "/womens-articles/vaginal-dryness-intimacy-menopause",
            why: "Dryness, pain during sex and bladder trouble are common after menopause and can be treated at any age." } ]
      }
    }
  };

  /* ---- see a doctor. First list: soon. Then: now. -------------------------- */
  var NOW_HEART = "chest pain, or sudden trouble breathing";
  var NOW_STROKE = "a drooping face, weakness on one side or trouble speaking";
  var NOW_SELF = "thoughts of ending your life or hurting yourself";
  var FLAGS = {
    men: {
      energy:   { soon: ["tiredness that lasts more than a few weeks with no clear reason", "weight loss without trying, night sweats or breathlessness", "black or dark red stools. See a doctor the same day", "loud snoring, or pauses in your breathing at night"], now: [NOW_HEART], src: ['nTired', 'nApnoea'] },
      libido:   { soon: ["erection problems that keep happening, because they can be an early sign of heart disease or diabetes", "a new bend, lump or pain", "a change that began with a new medicine"], now: ["chest pain during sex or exercise", "an erection that lasts more than three hours, or one hour if you have sickle cell disease"], src: ['nED', 'nPriap'] },
      mood:     { soon: ["low mood or no interest in things, on most days for two weeks", "drinking or using drugs to cope", "trouble working, eating or sleeping because of how you feel"], now: [NOW_SELF], src: ['nDep'] },
      weight:   { soon: ["losing weight without trying", "great thirst, passing a lot of urine or blurred sight. Go the same day if you also lose weight, feel very tired or feel sick", "fast weight gain with swollen legs"], now: [NOW_HEART], src: ['nT2'] },
      sleep:    { soon: ["loud snoring, gasping or pauses in your breathing", "falling asleep by day. Do not drive when you are sleepy", "poor sleep for months", "low mood together with poor sleep"], now: [NOW_HEART], src: ['nApnoea', 'nInsom'] },
      strength: { soon: ["losing muscle or strength without a reason", "past or present use of steroids or SARMs. Tell the doctor; it changes the tests", "pain that stays after two weeks of rest"], now: [NOW_STROKE, "very dark urine with severe muscle pain after training", "chest pain or fainting during exercise"], src: ['nStroke', 'nHeart'] },
      optimise: { soon: ["a new lump in a testicle", "blood in your urine or stools", "weight loss without trying", "erection problems that keep happening"], now: [NOW_HEART, NOW_STROKE], src: ['nED', 'nHeart'] }
    },
    women: {
      flushes:  { soon: ["night sweats with fever, weight loss or a cough that stays", "flushes that stop you sleeping or working", "flushes before the age of 45"], now: [NOW_HEART], src: ['nSweat', 'nEarly'] },
      mood:     { soon: ["low mood or no interest in things, on most days for two weeks", "low mood in the year after a birth", "drinking or using drugs to cope"], now: [NOW_SELF, "strange beliefs, confusion or no sleep at all in the weeks after a birth"], src: ['nDep'] },
      cycles:   { soon: ["bleeding for more than seven days, between periods or after sex", "no period for three months when you are not pregnant", "pain that stops you doing things"], now: ["soaking a pad or tampon every hour for two hours in a row", "fainting, or strong pain low on one side when you could be pregnant"], src: ['aafp', 'cdcHeavy', 'nMissed'] },
      brainfog: { soon: ["memory trouble that is getting worse, or gets in the way of daily life", "getting lost in places you know", "fog with very heavy periods or great tiredness"], now: ["sudden confusion", NOW_STROKE, "a sudden, severe headache"], src: ['nConf', 'nStroke'] },
      weight:   { soon: ["losing weight without trying", "a swollen belly, or feeling full quickly, about 12 times a month or more", "great thirst or passing a lot of urine. Go the same day if you also lose weight, feel very tired or feel sick"], now: [NOW_HEART], src: ['nOvary', 'nT2'] },
      energy:   { soon: ["tiredness that lasts more than a few weeks with no clear reason", "very heavy periods", "weight loss without trying, night sweats or breathlessness", "loud snoring, or pauses in your breathing at night"], now: [NOW_HEART], src: ['nTired', 'nIron'] },
      optimise: { soon: ["a new lump or change in a breast", "a swollen belly, or feeling full quickly, about 12 times a month or more", "weight loss without trying"], now: [NOW_HEART, NOW_STROKE], src: ['nOvary', 'nHeart'] }
    }
  };
  /* added in front of the list */
  var FLAG_LIFE = {
    after: { t: "any bleeding more than a year after your last period, even once", src: 'nPMB' },
    early: { t: "periods that stopped before 45. Ask to be checked for early menopause", src: 'nEarly' },
    sixty: { t: "any bleeding at your age, even if it seems regular, unless it is an expected bleed on HRT", src: 'nPMB' }
  };

  /* ---- tests and treatment: by stage, and for women by life stage ---------- */
  var STAGES = ['starting', 'normal_but_off', 'have_bloods', 'on_treatment'];
  var STAGE_LABEL = {
    men:   { starting: 'No tests yet', normal_but_off: 'Tests were normal', have_bloods: 'Have results', on_treatment: 'On testosterone' },
    women: { starting: 'No tests yet', normal_but_off: 'Tests were normal', have_bloods: 'Have results', on_treatment: 'On HRT' }
  };
  var TEST = {
    men: {
      starting: { title: "Do you need a testosterone test?",
        body: "Ask about one if you have had low desire or fewer morning erections for weeks, with or without tiredness or low mood. The test is total testosterone, in the morning, before you eat. One low result is not enough. It has to be repeated on another morning.",
        src: ['endo'], links: ["/testosterone-blood-test", "/questions/do-i-have-low-testosterone"] },
      starting_well: { title: "Do you need a testosterone test?",
        body: "No. Guidelines advise against testing healthy men who have no symptoms. If that changes, ask for total testosterone in the morning, before you eat.",
        src: ['endo'], links: ["/questions/do-i-have-low-testosterone", "/questions/normal-testosterone-levels-by-age"] },
      normal_but_off: { title: "Normal result, still unwell?",
        body: "A clearly normal result makes low testosterone unlikely, but it does not explain how you feel. If the number was close to the lower limit, or your SHBG is unusual, ask about free testosterone. If not, look for other causes: sleep apnoea, thyroid, low iron, diabetes, low mood, medicines.",
        src: ['endo'], links: ["/questions/what-is-free-testosterone", "/mens-articles/thyroid-and-testosterone"] },
      have_bloods: { title: "Reading your results",
        body: "Check three things. Was it a morning sample? Had you eaten? Was a low result repeated on another day? Free testosterone helps when the total is borderline or SHBG is unusual. Treatment is for symptoms plus clearly low results, not for a number alone.",
        src: ['endo'], links: ["/tools/free-testosterone-calculator", "/how-to-read-blood-test-results", "/questions/what-is-shbg"] },
      on_treatment: { title: "Already on testosterone?",
        body: "Keep your check-ups: testosterone level, red blood cells and, in older men, prostate, above all in the first year. Do not change the dose yourself. If nobody prescribed it, tell a doctor. It changes the tests and the advice. Tell your doctor if you want children, because treatment can stop sperm production.",
        src: ['endo', 'trtSafe'], links: ["/mens-articles/trt-side-effects", "/mens-articles/trt-and-fertility", "/mens-articles/trt-before-and-after"] }
    },
    women: {
      young: {
        starting: { title: "Do you need a hormone test?",
          body: "A wide hormone panel rarely helps. If periods are irregular or missing, a doctor usually starts with a pregnancy test, thyroid and a few chosen hormones. If they have stopped for three months, ask to be seen. The pill and the hormonal coil can hide the answer.",
          src: ['nMissed', 'nIrreg'], links: ["/womens-articles/should-you-test-your-hormones", "/womens-articles/low-oestrogen-symptoms"] },
        normal_but_off: { title: "Normal results, still unwell?",
          body: "A normal hormone result is good news, but it does not explain how you feel. Ask whether thyroid, ferritin (iron stores) and vitamin B12 were checked, and talk about sleep, stress, mood and medicines.",
          src: ['nTired'], links: ["/womens-articles/thyroid-or-hormones-women", "/womens-articles/iron-deficiency-heavy-periods-fatigue"] },
        have_bloods: { title: "Reading your results",
          body: "Some hormone results depend on the day of your cycle. If you have periods, write the day next to each number. The pill and the hormonal coil change them too. Look first at thyroid, blood count and ferritin, and take the results to your doctor.",
          src: ['nIrreg'], links: ["/womens-articles/should-you-test-your-hormones", "/womens-articles/menstrual-cycle-phases-explained"] },
        on_treatment: { title: "Already on hormone treatment?",
          body: "HRT at your age is usually for early menopause. Most women are advised to stay on it until the usual age of menopause, because it protects bones and heart. Keep your yearly review, and ask before you stop.",
          src: ['poi', 'nEarly'], links: ["/womens-articles/early-menopause-before-45", "/womens-articles/hrt-side-effects"] }
      },
      peri: {
        starting: { title: "Do you need a blood test?",
          body: "Often not. From 45, guidelines say a doctor can recognise perimenopause from your symptoms and periods. Between 40 and 45 a test can sometimes help. The pill, a hormonal coil and HRT can hide the answer.",
          src: ['nice'], links: ["/questions/am-i-in-perimenopause", "/perimenopause-blood-test"] },
        normal_but_off: { title: "Normal results, still unwell?",
          body: "Hormone levels swing from day to day in perimenopause, so a normal result does not rule it out. Ask whether thyroid and ferritin (iron stores) were checked too. Treatment can be offered for symptoms, without a 'proof' in the blood.",
          src: ['nice', 'nTired'], links: ["/womens-articles/perimenopause-diagnosis-2026", "/womens-articles/thyroid-or-hormones-women"] },
        have_bloods: { title: "Reading your results",
          body: "One FSH or oestrogen result is a snapshot, because levels can change within days. From 45 your symptoms and periods say more. Look at the thyroid, iron and blood sugar results with the same care.",
          src: ['nice'], links: ["/perimenopause-blood-test", "/womens-articles/perimenopause-vs-menopause"] },
        on_treatment: { title: "Already on HRT?",
          body: "Early side effects often settle within three months. Have a review then, and once a year after that. Spotting is common at first. Report it if it lasts more than six months after you start, or three months after a change, if it gets heavier, or if it starts after a time without any. If you have a womb, you need a progestogen with oestrogen patches, gel, spray or tablets.",
          src: ['nice', 'nHRTse'], links: ["/womens-articles/hrt-side-effects", "/womens-articles/hrt-patches-gel-spray-or-tablets", "/womens-articles/hrt-progestogen-options"] }
      },
      after: {
        starting: { title: "Which tests are worth it now?",
          body: "A hormone test rarely helps at this stage. More useful now: blood pressure, cholesterol, blood sugar, thyroid, a blood count if you are tired, and a check of your bone risk.",
          src: ['nice', 'nOsteo'], links: ["/womens-articles/bone-health-menopause-osteoporosis", "/womens-articles/menopause-heart-health"] },
        normal_but_off: { title: "Normal results, still unwell?",
          body: "Low hormone levels are expected after menopause and do not explain everything. Ask about sleep apnoea, thyroid, iron, vitamin B12, low mood and your medicines. Symptoms of menopause can still be treated.",
          src: ['nTired', 'nApnoea'], links: ["/womens-articles/menopause-sleep-apnoea", "/womens-articles/menopause-autoimmune"] },
        have_bloods: { title: "Reading your results",
          body: "High FSH and low oestrogen are normal after menopause, so they need no treatment by themselves. Look first at blood pressure, cholesterol, blood sugar, thyroid and blood count.",
          src: ['nice'], links: ["/womens-articles/menopause-heart-health", "/womens-articles/menopause-and-diabetes-risk"] },
        on_treatment: { title: "Already on HRT?",
          body: "Have a review once a year, and talk about whether the dose and type still suit you. Report any bleeding you do not expect. You do not have to stop at a fixed age, but it should be a decision you make with your doctor.",
          src: ['nice', 'nHRTse'], links: ["/womens-articles/stopping-hrt", "/womens-articles/hrt-side-effects"] }
      }
    }
  };

  /* ---- what to ask at the appointment -------------------------------------- */
  var ASK = {
    men: {
      energy:   ["Could this be low iron, thyroid, diabetes or sleep apnoea?", "Could one of my medicines make me tired?", "Do I need a morning testosterone test, and if it is low, a second one?"],
      libido:   ["Should we check my blood pressure, cholesterol and blood sugar?", "Could a medicine or my mood be behind this?", "Which treatments are safe with my other medicines?"],
      mood:     ["Could this be depression, and what treatment do you suggest?", "Could my sleep, alcohol or a medicine make it worse?", "Is there a reason to test my testosterone as well?"],
      weight:   ["Can we check my blood pressure, blood sugar and liver?", "Could a medicine be adding weight?", "Should I lose, keep or gain weight, and what support is there?"],
      sleep:    ["Should I be tested for sleep apnoea?", "Can I get talking therapy for insomnia (CBT-I)?", "Could a medicine, pain or getting up to pee be waking me?"],
      strength: ["Is there a medical reason for my loss of strength?", "Do my symptoms justify a morning testosterone test?", "Is heavy training safe with my health and medicines?"],
      optimise: ["Is my blood pressure, cholesterol and blood sugar where it should be?", "Which health checks are due at my age?", "Is there anything in my family history to act on?"]
    },
    women: {
      flushes:  ["Is HRT safe for me, and which type?", "What are my options without hormones?", "Could my thyroid or a medicine cause this?"],
      mood:     ["Could this be depression, PMDD or part of menopause?", "What treatment do you suggest, and how soon should it help?", "Should we check my thyroid and iron?"],
      cycles:   ["What could be changing my periods?", "Do I need a scan or blood tests?", "Should we check my iron, including ferritin?"],
      brainfog: ["Can we check thyroid, iron and vitamin B12?", "Could a medicine, low mood or poor sleep be behind this?", "When should I come back if it does not improve?"],
      weight:   ["Can we check my thyroid and blood sugar?", "Could a medicine be adding weight?", "Should I lose, keep or gain weight, and what support is there?"],
      energy:   ["Can we check a blood count, ferritin and thyroid?", "Could I have sleep apnoea?", "Could one of my medicines make me tired?"],
      optimise: ["Is my blood pressure, cholesterol and blood sugar where it should be?", "Which screening is offered at my age?", "How strong are my bones likely to be?"]
    }
  };

  /* ---- food ---------------------------------------------------------------- */
  var FOOD = {
    men: {
      energy:   { eat: ['oats', 'lentils', 'eggs', 'spinach', 'salmon', 'apples'], ease: ['energy-drinks', 'sugary-drinks', 'alcohol'], note: "Regular meals with fibre and protein keep you going longer than sugar or caffeine." },
      libido:   { eat: ['extra-virgin-olive-oil', 'beans', 'salmon', 'walnuts', 'tomatoes', 'beets'], ease: ['alcohol', 'ultra-processed-foods', 'processed-meat'], note: "What is good for your heart is good for your erections. No food works like a medicine." },
      mood:     { eat: ['sardines', 'beans', 'walnuts', 'spinach', 'blueberries', 'oats'], ease: ['alcohol', 'energy-drinks', 'ultra-processed-foods'], note: "Simple, regular meals help on bad days. Food supports treatment for low mood. It does not replace it." },
      weight:   { eat: ['lentils', 'greek-yogurt', 'eggs', 'broccoli', 'apples', 'potatoes'], ease: ['sugary-drinks', 'beer', 'ultra-processed-foods'], note: "These fill you up for few calories. Drinks are often the easiest thing to change." },
      sleep:    { eat: ['oats', 'kiwi', 'bananas', 'greek-yogurt', 'chamomile-tea', 'beans'], ease: ['alcohol', 'coffee', 'energy-drinks'], note: "Coffee is fine earlier in the day. Alcohol makes you sleepy, then breaks the night." },
      strength: { eat: ['eggs', 'chicken', 'cottage-cheese', 'tuna', 'potatoes', 'lentils'], ease: ['alcohol', 'pre-workout-stimulants', 'ultra-processed-foods'], note: "Protein at each meal, and enough carbohydrate to train on." },
      optimise: { eat: ['beans', 'salmon', 'extra-virgin-olive-oil', 'broccoli', 'walnuts', 'barley'], ease: ['ultra-processed-foods', 'sugary-drinks', 'alcohol'], note: "Mostly simple food, with plants, beans and fish, is the pattern with the best evidence for a long, healthy life." }
    },
    women: {
      flushes:  { eat: ['soy-tofu', 'oats', 'beans', 'salmon', 'broccoli', 'milk'], ease: ['alcohol', 'sugary-drinks', 'ultra-processed-foods'], note: "Soya foods are a good source of protein. Trials do not clearly show that they ease flushes." },
      mood:     { eat: ['salmon', 'walnuts', 'beans', 'spinach', 'blueberries', 'oats'], ease: ['alcohol', 'energy-drinks', 'ultra-processed-foods'], note: "Simple, regular meals help on bad days. Food supports treatment for low mood. It does not replace it." },
      cycles:   { eat: ['lentils', 'red-peppers', 'grass-fed-beef', 'spinach', 'eggs', 'citrus'], ease: ['alcohol', 'sugary-drinks', 'ultra-processed-foods'], note: "These give you iron, and the vitamin C in peppers and citrus helps you absorb iron from plants." },
      brainfog: { eat: ['salmon', 'blueberries', 'walnuts', 'eggs', 'spinach', 'oats'], ease: ['alcohol', 'sugary-drinks', 'ultra-processed-foods'], note: "No food clears brain fog, but regular meals help you think straight through the day." },
      weight:   { eat: ['greek-yogurt', 'lentils', 'eggs', 'broccoli', 'apples', 'cabbage'], ease: ['sugary-drinks', 'alcohol', 'ultra-processed-foods'], note: "These fill you up for few calories, and the protein helps you keep muscle." },
      energy:   { eat: ['oats', 'lentils', 'eggs', 'spinach', 'citrus', 'salmon'], ease: ['energy-drinks', 'sugary-drinks', 'alcohol'], note: "Regular meals with fibre and protein keep you going longer than sugar or caffeine." },
      optimise: { eat: ['greek-yogurt', 'beans', 'salmon', 'soy-tofu', 'broccoli', 'almonds'], ease: ['ultra-processed-foods', 'sugary-drinks', 'alcohol'], note: "Mostly simple food, with enough calcium and protein for bone and muscle." }
    }
  };
  var FOOD_AFTER_CYCLES = { eat: ['milk', 'greek-yogurt', 'sardines', 'kale', 'almonds', 'beans'], ease: ['alcohol', 'sugary-drinks', 'ultra-processed-foods'], note: "These give you calcium and protein, which your bones and muscles need after menopause." };

  /* ---- supplements: what it can do for THIS goal --------------------------- *
   * v: low = only if a test shows you are low, small = small or unsure help,
   *    good = well shown for this use.                                          */
  var SUPP = {
    men: {
      energy:   { list: [['vitamin-b12', 'risk', "Helps if your level is low. Vegans need it. It gives no extra energy if your level is fine."], ['vitamin-d3-k2', 'winter', "Worth taking in winter or if you are low. It will not wake you up."]], skip: ['ginseng', 'proprietary-blends'] },
      libido:   { list: [['l-citrulline', 'small', "May help mild erection problems a little."], ['maca', 'small', "May raise desire a little. It does not raise testosterone."], ['zinc', 'low', "Helps only if you are low in zinc."]], skip: ['tongkat-ali', 'tribulus'] },
      mood:     { list: [['vitamin-d3-k2', 'winter', "Take it if you are low. It is not a treatment for depression."]], skip: ['dhea', 'pregnenolone'] },
      weight:   { list: [['creatine', 'good', "Helps you build muscle when you lift. It does not burn fat."]], skip: ['forskolin', 'proprietary-blends'] },
      sleep:    { list: [['magnesium', 'small', "May help a little if your diet is low in it."]], skip: ['zma', 'proprietary-blends'] },
      strength: { list: [['creatine', 'good', "The best proven supplement for strength, if you train."], ['vitamin-d3-k2', 'winter', "Worth taking if you are low. More does not add strength."]], skip: ['turkesterone', 'ecdysterone'] },
      optimise: { list: [['vitamin-d3-k2', 'winter', "Useful in winter or with little sun."], ['creatine', 'good', "Worth it if you lift weights."]], skip: ['tribulus', 'proprietary-blends'] }
    },
    women: {
      flushes:  { list: [['phytoestrogens', 'weak', "Trials are mixed. After breast cancer, ask your cancer team first."], ['vitamin-e', 'weak', "A very small effect. Not for years of use."]], skip: ['black-cohosh', 'evening-primrose-oil'] },
      mood:     { list: [['saffron', 'small', "Small trials suggest it eases PMS and mild low mood."], ['st-johns-wort', 'ask', "Do not treat depression with it on your own. It can make the pill fail and clashes with many medicines, antidepressants included."]], skip: ['adaptogen-blends', 'hormone-balancing-blends'] },
      cycles:   { list: [['iron', 'low', "Only if a blood test shows that you are low, or your doctor advises it."], ['inositol', 'small', "For PCOS only. Ask first if you are trying for a baby."], ['vitex', 'small', "May ease PMS. Not with the pill, in pregnancy or after breast cancer."]], skip: ['wild-yam', 'dong-quai'] },
      brainfog: { list: [['vitamin-b12-women', 'risk', "Helps if your level is low, for example on a vegan diet or metformin."], ['creatine-women', 'small', "Good for strength. The proof for thinking is early."]], skip: ['adaptogen-blends', 'hormone-balancing-blends'] },
      weight:   { list: [['creatine-women', 'good', "Helps you get stronger when you lift. It does not burn fat."]], skip: ['apple-cider-vinegar', 'detox-cleanse'] },
      energy:   { list: [['iron', 'low', "Only if a blood test shows that you are low, or your doctor advises it."], ['vitamin-b12-women', 'risk', "Helps if your level is low. Vegans need it. It gives no extra energy if your level is fine."], ['vitamin-d3-k2-women', 'winter', "Worth taking in winter or if you are low."]], skip: ['adaptogen-blends', 'hormone-balancing-blends'] },
      optimise: { list: [['vitamin-d3-k2-women', 'winter', "Useful in winter, with little sun and after menopause."], ['creatine-women', 'good', "Worth it if you lift weights."]], skip: ['hormone-balancing-blends', 'wild-yam'] }
    }
  };
  var SUPP_AFTER_CYCLES = { list: [['vitamin-d3-k2-women', 'winter', "For bones, above all in winter."], ['calcium-b6', 'low', "Only if you get too little calcium from food."]], skip: ['wild-yam', 'hormone-balancing-blends'] };

  /* ---- tools --------------------------------------------------------------- */
  var TOOL = {
    '/age-well': { n: "Age Well: two home tests", b: "Time yourself on one leg, next to a wall, and count your chair stands. See how you compare with your age, then repeat in a few weeks. Skip them if you feel dizzy or unsteady." },
    '/tools/low-testosterone-score': { n: "Low testosterone symptom score", b: "Eleven questions on energy, mood and desire. It cannot diagnose anything, but it gives you a clear list to take to a doctor." },
    '/testosterone-test': { n: "Testosterone symptom check", b: "A five-minute check of your symptoms, with a calculator if you have blood results. It cannot diagnose low testosterone." },
    '/tools/free-testosterone-calculator': { n: "Free testosterone calculator", b: "Put in total testosterone, SHBG and albumin to estimate the free part. Useful when the total is borderline." },
    '/testosterone-levels-by-age': { n: "Testosterone by age", b: "The usual ranges for each age, and what can push a result up or down." },
    '/tools/erection-health-check': { n: "Erection health check", b: "Six private questions with an instant score, and what to do next." },
    '/tools/cortisol-stress-check': { n: "Stress check", b: "Fourteen questions about strain, sleep and tension, with first steps that help." },
    '/tools/waist-to-height-ratio': { n: "Waist-to-height check", b: "One tape measure and one sum. It says more about your health risk than weight alone." },
    '/tools/sleep-quality-score': { n: "Sleep score", b: "Six quick questions to see how your sleep is doing, and a number to compare with next month." },
    '/tools/testosterone-gains-quiz': { n: "Is testosterone limiting your gains?", b: "Thirteen questions about why progress is slow: training, food, rest or hormones. It cannot diagnose anything." },
    '/workout-generator': { n: "Workout generator", b: "A free weekly strength plan for your goal, your level and the equipment you have." },
    '/tools/protein-intake-calculator': { n: "Protein calculator", b: "How much protein suits your weight and training, split over your meals." },
    '/meal-plan-generator': { n: "Meal plan generator", b: "Seven days of meals from our own recipes, with a shopping list." },
    '/menopause-stage-quiz': { n: "Menopause stage check", b: "See which stage fits your periods and symptoms, and when to ask a doctor." },
    '/tools/menopause-symptom-score': { n: "Menopause symptom score", b: "Score your symptoms today, then again in a month. A clear record helps at an appointment." },
    '/hrt-checker': { n: "HRT checker", b: "Answer a few questions and get a list of points to discuss with your doctor." },
    '/perimenopause-blood-test': { n: "Perimenopause blood test guide", b: "When a test helps, when it does not, and how to read the result." },
    '/tools/pcos-symptom-checker': { n: "PCOS symptom check", b: "Ten private questions based on the signs doctors look for." },
    '/tools/ovulation-cycle-calculator': { n: "Cycle calculator", b: "Your likely next period and where you are in your cycle today." },
    '/tools/hormone-imbalance-check': { n: "Symptom pattern check", b: "Fifteen questions that help you describe your symptoms clearly." },
    '/home-hormone-audit': { n: "Home hormone audit", b: "A room-by-room look at everyday products, with simple swaps." },
    '/tools/menopause-weight-quiz': { n: "Midlife weight check", b: "Ten questions that show where a change would help you most." },
    '/hormone-tracker': { n: "90-day symptom tracker", b: "A tracker for sleep, mood, periods and symptoms." }
  };
  var TOOL_GOAL = {
    men: { energy: '/tools/sleep-quality-score', libido: '/tools/erection-health-check', mood: '/tools/cortisol-stress-check', weight: '/tools/waist-to-height-ratio',
           sleep: '/tools/sleep-quality-score', strength: '/tools/testosterone-gains-quiz', optimise: '/age-well' },
    women: {
      young: { flushes: '/tools/hormone-imbalance-check', mood: '/tools/cortisol-stress-check', cycles: '/tools/pcos-symptom-checker', brainfog: '/tools/sleep-quality-score',
               weight: '/tools/waist-to-height-ratio', energy: '/tools/sleep-quality-score', optimise: '/workout-generator' },
      peri:  { flushes: '/tools/menopause-symptom-score', mood: '/tools/menopause-symptom-score', cycles: '/menopause-stage-quiz', brainfog: '/tools/menopause-symptom-score',
               weight: '/tools/menopause-weight-quiz', energy: '/tools/sleep-quality-score', optimise: '/menopause-stage-quiz' },
      after: { flushes: '/tools/menopause-symptom-score', mood: '/tools/cortisol-stress-check', cycles: '/age-well', brainfog: '/tools/sleep-quality-score',
               weight: '/tools/waist-to-height-ratio', energy: '/tools/sleep-quality-score', optimise: '/age-well' }
    }
  };
  var TOOL_STAGE = {
    men: { starting: '/tools/low-testosterone-score', normal_but_off: '/testosterone-levels-by-age', have_bloods: '/tools/free-testosterone-calculator', on_treatment: '/age-well' },
    women: {
      young: { starting: '/tools/hormone-imbalance-check', normal_but_off: '/tools/hormone-imbalance-check', have_bloods: '/tools/ovulation-cycle-calculator', on_treatment: '/hormone-tracker' },
      peri:  { starting: '/menopause-stage-quiz', normal_but_off: '/menopause-stage-quiz', have_bloods: '/perimenopause-blood-test', on_treatment: '/hormone-tracker' },
      after: { starting: '/age-well', normal_but_off: '/age-well', have_bloods: '/age-well', on_treatment: '/hrt-checker' }
    }
  };
  var TOOL_MORE = {
    men: { energy: ['/workout-generator', '/age-well'], libido: ['/tools/low-testosterone-score', '/tools/sleep-quality-score'], mood: ['/tools/sleep-quality-score', '/workout-generator'],
           weight: ['/tools/protein-intake-calculator', '/workout-generator'], sleep: ['/tools/cortisol-stress-check', '/workout-generator'], strength: ['/workout-generator', '/tools/protein-intake-calculator'], optimise: ['/workout-generator', '/home-hormone-audit'] },
    women: { flushes: ['/hrt-checker', '/tools/sleep-quality-score'], mood: ['/tools/sleep-quality-score', '/workout-generator'], cycles: ['/tools/ovulation-cycle-calculator', '/hormone-tracker'],
           brainfog: ['/tools/cortisol-stress-check', '/workout-generator'], weight: ['/tools/protein-intake-calculator', '/workout-generator'], energy: ['/workout-generator', '/tools/cortisol-stress-check'], optimise: ['/workout-generator', '/home-hormone-audit'] }
  };

  /* ---- read next ----------------------------------------------------------- */
  var M = '/mens-articles/', W = '/womens-articles/', Q = '/questions/';
  var READ = {
    men: {
      energy:   [M + 'sleep-apnoea-and-testosterone', Q + 'low-testosterone-symptoms', M + 'shift-work-and-testosterone', M + 'what-causes-low-testosterone', '/wake-up-tired-after-8-hours'],
      libido:   ['/libido', Q + 'low-testosterone-erectile-dysfunction', M + 'prolactin-and-testosterone', Q + 'do-testosterone-supplements-work', M + 'vaping-nicotine-pouches-testosterone'],
      mood:     [M + 'testosterone-anxiety-irritability', Q + 'does-alcohol-lower-testosterone', Q + 'does-sleep-affect-testosterone', M + 'fatherhood-and-testosterone', M + 'does-cannabis-lower-testosterone'],
      weight:   [M + 'best-diet-for-testosterone', M + 'fatty-liver-and-testosterone', M + 'glp1-and-testosterone', M + 'testosterone-and-diabetes', M + 'gynaecomastia-causes-men'],
      sleep:    [M + 'shift-work-and-testosterone', Q + 'does-alcohol-lower-testosterone', Q + 'does-magnesium-help-sleep', Q + 'morning-vs-evening-testosterone', '/wake-up-tired-after-8-hours'],
      strength: [M + 'creatine-hair-loss-kidneys-testosterone', Q + 'does-testosterone-build-muscle', M + 'sarcopenia-muscle-loss-after-50', Q + 'does-cardio-lower-testosterone', M + 'cold-showers-ice-baths-testosterone'],
      optimise: [M + 'low-testosterone-and-lifespan', M + 'best-diet-for-testosterone', Q + 'does-testosterone-slow-ageing', M + 'testosterone-and-bone-health', M + 'sauna-and-testosterone']
    },
    women: {
      young: {
        flushes:  [Q + 'hormone-imbalance-symptoms', W + 'coming-off-the-pill-hormones', W + 'hypothalamic-amenorrhea-training', W + 'perimenopause-social-media-hype'],
        mood:     [W + 'postpartum-hormones-explained', W + 'coming-off-the-pill-hormones', W + 'cortisol-stress-hormones-women', W + 'alcohol-and-womens-hormones'],
        cycles:   [Q + 'pcos-symptoms', W + 'endometriosis-period-pain', W + 'hypothalamic-amenorrhea-training', W + 'fibroids-heavy-periods'],
        brainfog: [W + 'thyroid-or-hormones-women', W + 'perimenopause-adhd-women', W + 'caffeine-and-womens-hormones', W + 'cortisol-stress-hormones-women'],
        weight:   [W + 'eating-for-your-hormones', W + 'glp1-and-womens-hormones', W + 'intermittent-fasting-women-hormones', Q + 'does-inositol-help-pcos'],
        energy:   [W + 'thyroid-or-hormones-women', W + 'caffeine-and-womens-hormones', W + 'cortisol-stress-hormones-women', W + 'postpartum-hormones-explained'],
        optimise: [W + 'womens-hormones-explained', W + 'hormonal-vs-nonhormonal-contraception', W + 'eating-for-your-hormones', W + 'supplements-women-hormones-evidence']
      },
      peri: {
        flushes:  [W + 'fezolinetant-elinzanetant-hot-flushes', Q + 'when-to-start-hrt', W + 'how-long-do-menopause-symptoms-last', W + 'menopause-after-breast-cancer', W + 'menopause-at-work'],
        mood:     [W + 'perimenopause-rage-irritability', Q + 'can-perimenopause-cause-anxiety', Q + 'hrt-benefits', W + 'perimenopause-adhd-women'],
        cycles:   [Q + 'am-i-in-perimenopause', W + 'fibroids-heavy-periods', W + 'pregnant-in-perimenopause', W + 'adenomyosis-explained'],
        brainfog: [W + 'perimenopause-adhd-women', Q + 'hrt-benefits', W + 'menopause-at-work', W + 'caffeine-and-womens-hormones'],
        weight:   [W + 'menopause-weight-loss', Q + 'best-diet-for-menopause', W + 'glp1-and-womens-hormones', W + 'weighted-vest-rucking-menopause'],
        energy:   [W + 'thyroid-or-hormones-women', Q + 'menopause-fatigue', W + 'restless-legs-menopause', W + 'adrenal-fatigue-myth'],
        optimise: [W + 'what-age-does-menopause-start', Q + 'supplements-for-menopause', W + 'perimenopause-social-media-hype', W + 'bone-health-menopause-osteoporosis']
      },
      after: {
        flushes:  [W + 'fezolinetant-elinzanetant-hot-flushes', W + 'how-long-do-menopause-symptoms-last', W + 'stopping-hrt', W + 'menopause-after-breast-cancer'],
        mood:     [W + 'menopause-sleep-hormones', Q + 'hrt-benefits', W + 'alcohol-and-womens-hormones', W + 'menopause-sleep-apnoea'],
        cycles:   [W + 'pelvic-organ-prolapse-menopause', W + 'recurrent-utis-after-menopause', W + 'cervical-screening-after-40', W + 'ovarian-cancer-symptoms-menopause'],
        brainfog: [W + 'menopause-hearing-tinnitus', W + 'thyroid-or-hormones-women', W + 'menopause-brain-fog', W + 'menopause-heart-health'],
        weight:   [W + 'menopause-weight-loss', W + 'menopause-and-diabetes-risk', Q + 'best-diet-for-menopause', W + 'weighted-vest-rucking-menopause'],
        energy:   [W + 'thyroid-or-hormones-women', W + 'restless-legs-menopause', W + 'menopause-heart-health', Q + 'menopause-fatigue'],
        optimise: [W + 'bone-health-menopause-osteoporosis', W + 'recurrent-utis-after-menopause', Q + 'what-slows-skin-ageing-men-women', W + 'menopause-tendon-pain']
      }
    }
  };

  /* ---- 15 steps per goal. Same number as before: saved ticks keep their place.
   * a label, a bar and an address in curly brackets become a link.                                            */
  var STEP_LIST = {
    men_energy:   ["Keep one wake-up time all week, weekends too.", "Get outside for some daylight within an hour of waking.", "Add a source of protein to your breakfast.", "Tired for more than a few weeks? Book a check-up, and take the questions in this plan.", "Swap one late scroll for a proper wind-down.", "Take a short walk after your evening meal.", "Cook one of this week's three recipes.", "Step outside for a few minutes when your energy dips in the afternoon.", "Keep your phone out of the bedroom for one week.", "Batch-cook one easy meal, so tired evenings are simpler.", "Ask someone if you snore or stop breathing at night, then take the {sleep score|/tools/sleep-quality-score}.", "Stand up and stretch once an hour while you work.", "Have your last coffee before lunch this week.", "Swap one afternoon snack for fruit and a handful of nuts.", "Look back at your scores and steps. Keep the two habits that helped most."],
    men_libido:   ["Give yourself time for a full night's sleep this week.", "Do two strength sessions this week.", "Keep weeknights free of alcohol.", "Book a check-up, and take the questions in this plan.", "Spend ten quiet minutes a day on something you enjoy.", "Check the leaflet of each medicine you take for sexual side effects. Ask before you stop one.", "Get your blood pressure measured. Many pharmacies do it.", "Take a brisk walk on most days.", "Keep screens out of the bedroom this week.", "If you have a partner, talk about it once, without pressure and not in bed.", "Try the exercises in our {pelvic floor guide|/mens-articles/pelvic-floor-exercises-for-men}.", "Cook one of this week's three recipes.", "Take the {erection health check|/tools/erection-health-check}, and compare it with next month.", "If you smoke or vape, choose a date to stop and ask for help with it.", "Look back at your scores and steps. Keep the two habits that helped most."],
    men_mood:     ["Get outside for daylight early each day.", "Move your body every day, even if it is only a walk.", "Name one thing that worries you and deal with one small part of it.", "Low for two weeks or more? Book an appointment now. Do not wait for the end of this plan.", "Protect the last hour before bed.", "Tell one person you trust how things are.", "Take a walk somewhere green this week.", "Write down one thing each evening that went all right.", "Set a daily cut-off for news and social media.", "Keep the same sleep and wake time this week.", "Do two short strength sessions. Ten minutes each is fine.", "Do one small thing you enjoy every day.", "Go a week without alcohol and see what it does to your mood. If you drink every day, ask a doctor before you stop suddenly.", "Cook one of this week's three recipes, for someone else too if you can.", "Look back at your scores and steps. Keep the two habits that helped most."],
    men_weight:   ["Build each meal around protein and vegetables.", "Take a walk after your largest meal.", "Keep sugary drinks out of the house this week.", "Do one strength session at a level that suits you.", "Go to bed in good time. Short nights make you hungrier.", "Fill half your plate with vegetables at your main meal.", "Make a week of meals with the {meal plan generator|/meal-plan-generator}.", "Measure your waist with the {waist-to-height check|/tools/waist-to-height-ratio}. Repeat it in a month.", "Eat slowly, and wait ten minutes before seconds.", "Walk one trip each day that you would normally drive.", "Cook one of this week's three recipes instead of ordering in.", "Keep easy protein and fruit ready for hungry moments.", "Have three alcohol-free evenings this week.", "Add a second strength session.", "Ask for a blood pressure and blood sugar check."],
    men_sleep:    ["Keep one wake-up time for seven days.", "Stop caffeine after lunch this week.", "Dim the lights for the last hour before bed.", "Poor sleep for months? Ask a doctor about CBT-I and sleep apnoea.", "Keep weeknights free of alcohol.", "Get outside for daylight soon after waking.", "Keep your bedroom cool and as dark as you can.", "Put screens away in the last hour before bed.", "Ask someone if you snore or stop breathing at night.", "Have your evening meal a little earlier this week.", "Use the same wind-down each night.", "Save the bed for sleep, not for work or scrolling.", "Take a walk during the day.", "If you lie awake for a long time, get up, do something calm, and go back when you are sleepy.", "Look back at your scores and steps. Keep the two habits that helped most."],
    men_strength: ["Do two full-body strength sessions this week.", "Add protein to each main meal.", "Write down the weight and repetitions for each exercise.", "Protect your sleep on training days.", "Take a full rest day.", "Warm up properly before your heaviest exercise.", "Work on good form before you add weight.", "Make your next month of training with the {workout generator|/workout-generator}.", "Walk on your rest days.", "If you recover well, add one set to one exercise.", "Cook one of this week's three recipes after training.", "Check how much protein suits you with the {protein calculator|/tools/protein-intake-calculator}.", "Add a little weight to one lift. Keep the form.", "Have an easier week: same exercises, half the sets.", "Compare today's numbers with week one."],
    men_optimise: ["Keep the same sleep and wake time this week.", "Try the two {home tests on Age Well|/age-well}: one leg and chair stands.", "Do two strength sessions this week.", "Build meals around beans, vegetables and a source of protein.", "Keep alcohol low this week.", "Take a brisk walk every day.", "Get your blood pressure measured.", "Set a screen cut-off in the evening.", "Eat oily fish once this week, or another good source of protein.", "Stand up and move for a few minutes every hour.", "Cook one of this week's three recipes.", "Check which health screening you are due for.", "Spend an hour outdoors somewhere green.", "See a friend, in person if you can.", "Repeat the {two home tests|/age-well} and compare."],

    women_flushes:  ["Write down when flushes come and what happened just before.", "Keep your bedroom cool, and use layers you can throw off.", "Go without alcohol this week and see if your nights change. If you drink every day, ask a doctor before you stop suddenly.", "Flushes a burden? Book an appointment, and take the questions in this plan.", "Read which {treatments work|/womens-articles/hot-flushes-night-sweats-what-helps}, and mark one to ask about.", "When a flush comes, slow your breathing if it helps you stay calm.", "Dress in light layers you can take off easily.", "Keep a cool drink near you through the day.", "See if hot drinks or coffee matter for you. If not, enjoy them.", "Score your symptoms with the {menopause symptom score|/tools/menopause-symptom-score}.", "Do two short strength sessions this week.", "Cook one of this week's three recipes.", "Take a walk outdoors on most days.", "Wind down in the hour before bed.", "Look back at your scores and steps. Keep the two habits that helped most."],
    women_mood:     ["Get outside for daylight early each day.", "Move your body every day, even gently.", "Protect the last hour before bed.", "Low for two weeks or more? Book an appointment now. Do not wait for the end of this plan.", "Tell one person you trust how things are.", "Write down your mood each evening, and your period dates if you have periods.", "Take a walk somewhere green this week.", "Write down one thing each evening that went all right.", "Set a daily cut-off for news and social media.", "Keep the same sleep and wake time this week.", "Do one small thing you enjoy each day.", "Do two short strength sessions. Ten minutes each is fine.", "Go a week without alcohol and see what it does to your mood. If you drink every day, ask a doctor before you stop suddenly.", "Cook one of this week's three recipes, for someone else too if you can.", "Look back at your scores and steps. Keep the two habits that helped most."],
    women_cycles:   ["Start a record: first day, number of days, how heavy, how painful.", "Add beans, lentils or leafy greens to three meals.", "Eat regular meals this week.", "Does anything in the doctor's list above fit you? Book an appointment.", "Take a gentle walk on most days.", "Protect your sleep in the week before your period.", "Count how many pads or tampons you use on your heaviest day.", "Put a fruit or vegetable with vitamin C next to your iron-rich food.", "Be kind to yourself on the hard days. Move one thing off your list.", "Try a warm water bottle for cramps.", "Cook one of this week's three recipes.", "Wind down a little earlier in the days before your period.", "Do two short strength sessions, on the days you feel up to it.", "Look back at your notes: what is the same, what has changed?", "Look back at your scores and steps. Keep the two habits that helped most."],
    women_brainfog: ["Get outside for daylight in the morning.", "Put the day on one short list.", "Do one thing at a time, and put the phone in another room.", "Foggy for more than a few weeks? Ask for thyroid, iron and vitamin B12 tests.", "Take a short walk when your head feels heavy.", "Keep the same sleep and wake time this week.", "Write tasks down instead of holding them in your head.", "Eat regular meals this week, and drink water with them.", "Cook one of this week's three recipes.", "Take the {sleep score|/tools/sleep-quality-score}, and compare it with next month.", "Do your hardest task at the time of day when you think best.", "Take short breaks instead of pushing through for hours.", "Do two short strength sessions this week.", "Go a week without alcohol and see if your head is clearer. If you drink every day, ask a doctor before you stop suddenly.", "Look back at your scores and steps. Keep the two habits that helped most."],
    women_weight:   ["Build each meal around protein and vegetables.", "Take a short walk after your largest meal.", "Keep sugary drinks out of the house this week.", "Do one gentle strength session.", "Go to bed in good time. Short nights make you hungrier.", "Fill half your plate with vegetables at your main meal.", "Make a week of meals with the {meal plan generator|/meal-plan-generator}.", "Measure your waist with the {waist-to-height check|/tools/waist-to-height-ratio}. Repeat it in a month.", "Eat slowly, and stop when you feel comfortable.", "Walk one trip each day that you would normally drive.", "Keep easy protein and fruit ready for hungry moments.", "Cook one of this week's three recipes.", "Add a second strength session.", "Have three alcohol-free evenings this week.", "Ask for a blood pressure and blood sugar check."],
    women_energy:   ["Keep one wake-up time all week, weekends too.", "Get outside for daylight within an hour of waking.", "Add a source of protein to your breakfast.", "Tired for more than a few weeks? Book a check-up, and take the questions in this plan.", "Take a short walk when your energy dips, if walking makes you feel better.", "Protect the last hour before bed.", "Cook one of this week's three recipes.", "Step outside for a few minutes in the afternoon.", "Keep your phone out of the bedroom this week.", "Add beans, lentils or leafy greens to three meals.", "Ask someone if you snore, then take the {sleep score|/tools/sleep-quality-score}.", "Stand up and stretch once an hour while you work.", "Have your last coffee before lunch this week.", "Batch-cook one easy meal, so tired evenings are simpler.", "Look back at your scores and steps. Keep the two habits that helped most."],
    women_optimise: ["Keep the same sleep and wake time this week.", "Try the two {home tests on Age Well|/age-well}: one leg and chair stands.", "Do two short strength sessions this week.", "Build meals around beans, vegetables and a source of protein.", "Keep alcohol low this week.", "Take a brisk walk every day.", "Get your blood pressure measured.", "Set a screen cut-off in the evening.", "Have a food rich in calcium each day, such as yoghurt, tofu set with calcium or kale.", "Eat oily fish once this week, or another good source of protein.", "Cook one of this week's three recipes.", "Check which health screening you are due for.", "Spend an hour outdoors somewhere green.", "See a friend, in person if you can.", "Repeat the {two home tests|/age-well} and compare."]
  };

  var RECIPE_TAGS = {
    men:   { energy: ['testosterone', 'insulin'], libido: ['testosterone'], mood: ['testosterone', 'sleep'], weight: ['insulin', 'testosterone'],
             sleep: ['sleep', 'testosterone'], strength: ['testosterone'], optimise: ['testosterone', 'insulin'] },
    women: { flushes: ['menopause'], mood: ['menopause', 'sleep'], cycles: ['menopause', 'insulin'], brainfog: ['menopause'],
             weight: ['insulin', 'menopause'], energy: ['menopause', 'insulin'], optimise: ['menopause', 'insulin'] }
  };

  /* ---- already on treatment: some priorities and questions change ---------- */
  var ON_TREAT = {
    men: {
      ask: "Is my testosterone level, and my red blood cell count, right on this dose?",
      strength: [2, { title: "If nothing changes, have the level checked", kind: 'test', src: ['endo'], link: "/mens-articles/trt-before-and-after",
        why: "Treatment aims for the middle of the normal range. If that is where you are and strength still does not move, look at training, food and sleep." }],
      weight: [2, { title: "Do not lean on the treatment alone", kind: 'test', src: ['endo'], link: "/mens-articles/trt-before-and-after",
        why: "Testosterone does not replace food and training. Losing extra weight still protects your heart and joints. Ask for blood pressure, blood sugar and red blood cell checks." }],
      optimise: [2, { title: "Have the checks that matter", kind: 'test', src: ['endo', 'nCheck'], link: "/mens-articles/trt-and-heart-health",
        why: "Blood pressure, cholesterol and blood sugar, and on top of that the checks that go with your treatment: testosterone level, red blood cells and, in older men, prostate." }],
      optimiseMirror: "On treatment, the basics still matter: strength, heart, sleep and your check-ups.",
      weightMirror: "On treatment, food and training still decide most of it. This plan starts there."
    },
    women: {
      ask: "Is this still the right type and dose of HRT for me?",
      flushes: [0, { title: "Still flushing on HRT? Ask about the dose", kind: 'test', src: ['nice', 'nHRTse'], link: "/womens-articles/hrt-patches-gel-spray-or-tablets",
        why: "If flushes go on after three months, the dose, the type or the way you take it may need a change. Do not add a second product yourself." }]
    }
  };

  /* ---- life stage: questions, warnings and supplements that differ --------- */
  var FLAG_FIX = {
    birth: ["low mood in the year after a birth", "strange beliefs, confusion or no sleep at all in the weeks after a birth"],
    periods: ["very heavy periods", "fog with very heavy periods or great tiredness"],
    cyclesAfter: { soon: ["spotting or bleeding after sex", "pain low in your belly that does not go away"], now: ["soaking a pad every hour for two hours in a row", "fainting, or feeling very weak, while you bleed"] }
  };
  var ASK_LIFE = {
    young: {
      flushes: ["Could this be my thyroid, a medicine or early menopause?", "Which tests should I have first?", "When should I come back if we find nothing?"],
      mood:    ["Could this be depression, PMS or PMDD?", "What treatment do you suggest, and how soon should it help?", "Should we check my thyroid and iron?"]
    },
    after: {
      mood:    ["Could this be depression, or something else such as my thyroid?", "What treatment do you suggest, and how soon should it help?", "Could one of my medicines affect my mood?"],
      cycles:  ["What could be causing this bleeding, and how soon will I be seen?", "Do I need a scan or a small sample?", "Could HRT or another medicine cause it?"]
    }
  };
  var SUPP_YOUNG_FLUSHES = { list: [], skip: ['black-cohosh', 'evening-primrose-oil'], note: "None for now. A supplement can hide or delay the real answer, so find the cause first." };

  /* ---- pregnant, breastfeeding, or a birth in the last year ---------------- */
  var BABY = {
    note: "Pregnancy and the year after a birth change almost everything about hormones. Your midwife or doctor comes first. This plan is for small, safe steps in between.",
    mirror: {
      flushes:  { h: "Hot and sweaty in pregnancy, or since the birth?", s: "This is common, and it usually settles in the weeks after a birth. A fever is different and needs a call the same day." },
      mood:     { h: "Low, anxious or not yourself, in pregnancy or since the birth?", s: "This is common, it is not your fault, and it can be treated. Tell your midwife or doctor this week, and today if it feels severe." },
      cycles:   { h: "Bleeding in pregnancy, or periods not back after a birth?", s: "Call your midwife or maternity unit at once about any bleeding in pregnancy. After a birth, periods can stay away for months while you breastfeed." },
      brainfog: { h: "Foggy and forgetful, in pregnancy or since the birth?", s: "Broken sleep is the usual reason. Low iron, a thyroid problem and low mood can feel the same, and all three can be treated." },
      weight:   { h: "Weight changing in pregnancy, or since the birth?", s: "Do not try to lose weight while you are pregnant. After the birth, give your body time, and ask when it is safe to start." },
      energy:   { h: "Worn out in pregnancy, or since the birth?", s: "Some tiredness is normal. Low iron and thyroid problems are common too, and both can be treated." },
      optimise: { h: "Looking after yourself in pregnancy and after a birth", s: "Go to every check, rest when you can, and eat enough. That is a full plan already." }
    },
    lever: {
      flushes:  ["If you feel hot, measure your temperature. At 38 degrees or more, call the same day. If sweats go on for months after the birth, ask about your thyroid.", ['cdcMat', 'nAfter']],
      mood:     ["Say how you really are at your next visit, or call before it. Talking therapy helps, and there are medicines that can be used in pregnancy and while you breastfeed.", ['nPND']],
      cycles:   ["Call at once about any bleeding in pregnancy. After a birth, call if you soak a pad in an hour or pass large clots. You can get pregnant again before your first period.", ['cdcMat', 'nAfter']],
      brainfog: ["Ask for a blood count with ferritin and a thyroid test, and talk about your mood and your nights.", ['nIron', 'nThy', 'nPND']],
      weight:   ["Ask what weight gain is healthy for you. After the birth, ask when you can train again. Strict diets are not a good idea while you breastfeed.", ['nPregW']],
      energy:   ["Ask for a blood count with ferritin and a thyroid test. Say so if you are too tired to cope with the day.", ['nIron', 'nThy']],
      optimise: ["Write your questions down between visits. Ask about iron, vitamin D, folic acid, mood and pelvic floor exercises.", ['nAfter']]
    },
    levers: [
      { title: "Tell your midwife or doctor", kind: 'test', src: [], link: "/womens-articles/postpartum-hormones-explained", why: "" },
      { title: "Accept help and rest", kind: 'foundation', src: ['nAfter'], link: "", why: "Sleep in short blocks counts. Let someone else take a night, a meal or an hour, and put off what can wait." },
      { title: "Move gently, if all is well", kind: 'action', src: ['who'], link: "", why: "Walking and pelvic floor exercises suit most women in pregnancy and after a birth. Ask when you can go back to strength work or running." }
    ],
    flag: "anything that worries you about yourself or your baby",
    now: ["heavy bleeding, a severe headache, changes in your sight, strong belly pain, or a painful, swollen leg", "a fever, leaking fluid, or vomiting that does not stop", "a baby that moves less than usual", "thoughts of harming yourself or your baby"],
    cycles: { soon: ["bleeding after a birth that gets heavier again, or smells bad", "no period three months after you stopped breastfeeding"], now: ["soaking a pad in an hour, or passing large clots", "any bleeding in pregnancy with pain or faintness"] },
    test: { title: "Before any hormone test",
      body: "The usual hormone ranges often do not fit in pregnancy or while you breastfeed. Take your symptoms to your midwife or doctor instead. Ask whether low iron, your thyroid or your mood should be checked. If you use HRT or the pill, tell them at once.",
      src: ['nAfter', 'cdcMat'], links: ["/womens-articles/postpartum-hormones-explained", "/womens-articles/hormonal-vs-nonhormonal-contraception"] },
    ask: ["Is this normal at my stage, or should we look for a cause?", "Should we check my iron, thyroid and mood?", "Which food, training, medicines and supplements are safe for me now?"],
    food: { eat: ['oats', 'lentils', 'beans', 'greek-yogurt', 'potatoes', 'apples'], ease: ['alcohol', 'energy-drinks', 'high-mercury-fish'], note: "Leave out alcohol completely in pregnancy. Check every recipe against the food advice for pregnancy in your country, above all for fish, eggs, meat and cheese." },
    supp: "Take what your pregnancy team advises, such as folic acid and vitamin D. Ask them before you take anything else, herbs included.",
    read: [W + 'postpartum-hormones-explained', W + 'iron-deficiency-heavy-periods-fatigue', W + 'thyroid-or-hormones-women', W + 'hormonal-vs-nonhormonal-contraception', W + 'eating-for-your-hormones'],
    steps: ["Write down what bothers you, and tell your midwife or doctor at the next visit, or sooner.", "Put one task off each day, and rest instead.", "Ask someone for an hour of help this week.", "Add a source of protein to your breakfast.", "Take a gentle walk on most days, if your midwife or doctor is happy with it.", "Drink enough through the day, more if you breastfeed.", "Cook one simple meal twice the size and freeze half.", "Tell one person how you really are.", "Add beans, lentils or leafy greens to three meals.", "Show your midwife or pharmacist every supplement and medicine you take.", "Do your pelvic floor exercises each day.", "Lie down once a day, even for ten minutes.", "Still very tired? Ask for an iron and thyroid check.", "Plan one small thing to look forward to.", "Look back at your scores, and take them to your next visit."]
  };
  /* ---- how much it affects daily life -------------------------------------- */
  var IMPACTS = ['mild', 'daily', 'severe'];
  var IMPACT = {
    daily:  "You said it gets in the way of your days. That is reason enough to book an appointment. Use this plan while you wait.",
    severe: "You said it is severe or getting worse. Ask to be seen today or as soon as you can, and say what is getting worse."
  };
  var STEP_SEVERE = "Book an appointment with a doctor. Take the questions in this plan with you.";

  /* ---- no natural periods: nothing may lean on them ------------------------ */
  var NO_PERIODS = [
    ["If your periods are heavy, ask for ferritin as well as a blood count. Do not take iron without a test.", "Ask for a blood count with ferritin, which shows your iron stores. Do not take iron without a test."],
    ["Periods are a common cause of low iron. Ask for ferritin as well as a blood count, and do not take iron without a test.", "Ask for a blood count with ferritin, which shows your iron stores. Do not take iron without a test."],
    [" Tell your doctor about heavy periods.", ""],
    [" and, if your periods have changed or stopped, early menopause", " and early menopause"],
    ["If your periods have changed or you have new facial hair or acne, ask about PCOS and your thyroid.", "If you have new facial hair or acne, ask about PCOS. Ask about your thyroid too."]
  ];
  var EARLY_CARE = { title: "Look after your bones and heart", kind: 'foundation', src: ['nEarly', 'poi'], link: "/womens-articles/early-menopause-before-45",
    why: "When periods stop early, bones and heart lose protection. Ask why yours stopped, whether hormone treatment suits you, and about children if you want them." };
  var EARLY_CHECKS = { title: "Have the checks that matter", kind: 'test', src: ['nEarly', 'nOsteo'], link: "/womens-articles/low-oestrogen-symptoms",
    why: "After an early menopause, ask about blood pressure, cholesterol and your bones, next to the screening offered in your country." };
  var EARLY_TEXT = "You may feel well, but periods that stop early need a check. Hormones from the ovaries protect your bones and heart.";
  var SUPP_SEVERE = "None for now. With symptoms this strong, the cause comes first. Ask a doctor or pharmacist before you take anything.";

  /* ======================================================================== *
   * SELECTION
   * ======================================================================== */
  var AGES = ['u30', '30s', '40s', '50s', '60plus'];
  var AGE_LABEL = { u30: 'Under 30', '30s': '30 to 39', '40s': '40 to 49', '50s': '50 to 59', '60plus': '60 or over' };
  var PERIODS = ['regular', 'changing', 'stopped', 'other', 'baby'];
  var PERIOD_LABEL = { regular: 'Regular periods', changing: 'Changing periods', stopped: 'No period for a year or more', other: 'No natural periods', baby: 'Pregnant or after a birth' };

  function has(a, v) { return a.indexOf(v) !== -1; }
  function normalise(x) {
    x = x || {};
    var t = x.track === 'women' ? 'women' : 'men';
    var baby = t === 'women' && x.periods === 'baby' && x.ageBand !== '60plus';
    return { track: t, goal: has(GOALS[t], x.goal) ? x.goal : 'optimise', stage: has(STAGES, x.stage) && !(baby && x.stage === 'on_treatment') ? x.stage : 'starting',
             ageBand: has(AGES, x.ageBand) ? x.ageBand : null,
             periods: (t === 'women' && has(PERIODS, x.periods) && !(x.periods === 'baby' && x.ageBand === '60plus')) ? x.periods : null,
             impact: (has(IMPACTS, x.impact) && x.goal !== 'optimise') ? x.impact : null };
  }
  /* young: before 40 · peri: 40 to 59 · after: past the last period */
  function lifeOf(p) {
    if (p.track !== 'women') return null;
    if (p.ageBand === '60plus') return 'after';
    if (p.ageBand === 'u30' || p.ageBand === '30s' || p.periods === 'baby') return 'young';
    return p.periods === 'stopped' ? 'after' : 'peri';
  }
  function byLife(m, life) { return m[life] || m.peri || m.young; }
  function label(h) { return LABEL[h] || h; }
  function ln(h) { return { href: h, label: label(h) }; }
  function srcOf(ids) { return ids.map(function (i) { return { id: i, label: SRC[i].t, href: SRC[i].u }; }); }

  function mirror(p, life) {
    var m = p.periods === 'baby' ? BABY.mirror[p.goal] : (life ? MIRROR.women[life][p.goal] : MIRROR.men[p.goal]);
    if (!life && p.stage === 'on_treatment' && ON_TREAT.men[p.goal + 'Mirror']) m = { h: m.h, s: ON_TREAT.men[p.goal + 'Mirror'] };
    var extra = '';
    if (life === 'young' && p.goal === 'optimise' && p.periods === 'stopped') return { headline: m.h, sub: EARLY_TEXT, note: '' };
    if (p.periods === 'baby') extra = BABY.note;
    else if (!life) { if (p.ageBand) extra = AGE_NOTE.men[p.ageBand]; }
    else if (life === 'young' && p.periods === 'stopped') extra = "Periods that have stopped before 40 need a doctor's check, even if you feel well.";
    else if (life === 'after' && p.ageBand === '40s') extra = "If your periods stopped before 45, ask about early menopause. Treatment protects your bones and heart.";
    else if (life === 'peri' && p.periods === 'regular' && p.goal !== 'cycles') extra = "You can be in perimenopause while your periods are still regular.";
    else if (p.periods === 'other') extra = "Without natural periods, your symptoms and age are a better guide than your cycle.";
    return { headline: m.h, sub: m.s, note: extra };
  }

  function flags(p, life) {
    var f = FLAGS[p.track][p.goal], soon = f.soon.slice(), src = f.src.slice();
    function front(k) { soon.unshift(FLAG_LIFE[k].t); src.push(FLAG_LIFE[k].src); }
    if (life === 'after') front(p.ageBand === '60plus' && (p.periods === 'regular' || p.periods === 'changing') ? 'sixty' : 'after');
    if (p.periods === 'stopped' && p.stage !== 'on_treatment' && (life === 'young' || p.ageBand === '40s')) front('early');
    if (life === 'after') soon = soon.filter(function (t) { return t !== FLAGS.women.cycles.soon[1] && t !== FLAGS.women.flushes.soon[2]; });
    if (p.ageBand === '50s' || p.periods === 'stopped') soon = soon.filter(function (t) { return t !== FLAGS.women.flushes.soon[2]; });
    var now = f.now.slice();
    function no(list) { return function (t) { return !has(list, t); }; }
    if (life === 'after' || p.ageBand === '50s') { soon = soon.filter(no(FLAG_FIX.birth)); now = now.filter(no(FLAG_FIX.birth)); }
    if (life === 'after' || p.periods === 'other' || p.periods === 'stopped' || p.periods === 'baby') soon = soon.filter(no(FLAG_FIX.periods));
    if (p.periods === 'baby') soon = soon.filter(no([FLAGS.women.weight.soon[1], FLAGS.women.flushes.soon[2]]));
    if (life === 'after' && p.goal === 'cycles') { soon = soon.slice(0, 1).concat(FLAG_FIX.cyclesAfter.soon); now = FLAG_FIX.cyclesAfter.now.slice(); }
    if (p.periods === 'baby' && p.goal === 'cycles') { soon = [FLAGS.women.cycles.soon[1]].concat(BABY.cycles.soon); now = BABY.cycles.now.slice(); }
    if (p.periods === 'baby') { soon = [BABY.flag].concat(soon.filter(function (t) { return t !== FLAGS.women.cycles.soon[1]; })); now = now.concat(BABY.now); src.push('cdcMat'); }
    return { impact: p.impact ? IMPACT[p.impact] || '' : '', severe: p.impact === 'severe', soon: soon.slice(0, 5), now: now, src: srcOf(src), crisis: has(now, NOW_SELF) || p.periods === 'baby' };
  }

  function lv(x) { return { title: x.title, why: x.why, kind: x.kind, link: x.link, linkLabel: x.link ? label(x.link) : '', src: srcOf(x.src) }; }
  function levers(p, life) {
    if (p.periods === 'baby') {
      var b = BABY.lever[p.goal];
      return BABY.levers.map(function (x, i) { return lv(i ? x : { title: x.title, why: b[0], kind: x.kind, link: x.link, src: b[1] }); });
    }
    var l = (life ? byLife(LEVERS.women[p.goal], life) : LEVERS.men[p.goal]).slice();
    var ot = p.stage === 'on_treatment' && life !== 'young' && ON_TREAT[p.track][p.goal];
    if (ot) l[ot[0]] = ot[1];
    if (life === 'young' && p.goal === 'optimise' && p.periods === 'stopped') { l[1] = EARLY_CARE; l[2] = EARLY_CHECKS; }
    if (life === 'young' && p.goal === 'optimise' && p.periods === 'other') l[1] = L.meals;
    var young = p.ageBand === 'u30' || p.ageBand === '30s';
    return l.map(lv).map(function (x) {
      if (p.periods === 'other' || p.periods === 'stopped') NO_PERIODS.forEach(function (r) { x.why = x.why.replace(r[0], r[1]); });
      /* pages written for people over 40 */
      if (young && /-after-40$/.test(x.link)) { x.link = /sleep/.test(x.link) ? '/tools/sleep-quality-score' : '/workout-generator'; x.linkLabel = label(x.link); }
      return x;
    });
  }

  function asks(p, life) {
    if (p.periods === 'baby') return BABY.ask.slice();
    var q = ((ASK_LIFE[life] && ASK_LIFE[life][p.goal]) || ASK[p.track][p.goal]).slice();
    if (p.stage !== 'on_treatment') return q;
    var i = -1; q.forEach(function (x, j) { if (/testosterone|HRT/.test(x)) i = j; });
    q.splice(i < 0 ? 2 : i, 1); q.unshift(ON_TREAT[p.track].ask);
    return q;
  }
  function test(p, life) {
    var c;
    if (p.periods === 'baby') c = BABY.test;
    else if (life) c = TEST.women[life][p.stage];
    else c = TEST.men[(p.goal === 'optimise' && p.stage === 'starting') ? 'starting_well' : p.stage];
    return { title: c.title, body: c.body, links: c.links.map(ln), src: srcOf(c.src), ask: asks(p, life) };
  }

  function foods(p, life) {
    var f = p.periods === 'baby' ? BABY.food : (life === 'after' && p.goal === 'cycles') ? FOOD_AFTER_CYCLES : FOOD[p.track][p.goal];
    function mk(s) { return { name: label('/foods/' + s), href: '/foods/' + s }; }
    return { boosters: f.eat.map(mk), limits: f.ease.map(mk), note: f.note, seeAll: '/foods' };
  }

  var V_LABEL = { low: 'Only if you are low', risk: 'If you are low or vegan', weak: 'Weak evidence', winter: 'Useful in winter', small: 'May help a little', good: 'Good proof', ask: 'Ask a pharmacist first' };
  function supps(p, life) {
    var s = (life === 'after' && p.goal === 'cycles') ? SUPP_AFTER_CYCLES : SUPP[p.track][p.goal];
    if (life === 'young' && p.goal === 'flushes') s = SUPP_YOUNG_FLUSHES;
    if (p.impact === 'severe') s = { list: [], skip: s.skip, note: SUPP_SEVERE };
    if (p.periods === 'baby') s = { list: [], skip: [], note: BABY.supp };
    return { note: s.note || '', list: s.list.map(function (r) { return { name: label('/supplements/' + r[0]), href: '/supplements/' + r[0], verdict: r[1], verdictLabel: V_LABEL[r[1]], note: life === 'after' ? r[2].replace('eases PMS and mild low mood', 'eases mild low mood') : r[2] }; }),
             skip: s.skip.map(function (x) { return ln('/supplements/' + x); }), seeAll: '/supplements-guide' };
  }

  function tools(p, life) {
    var order = [life ? TOOL_GOAL.women[life][p.goal] : TOOL_GOAL.men[p.goal],
                 life ? TOOL_STAGE.women[life][p.stage] : TOOL_STAGE.men[p.stage]].concat(TOOL_MORE[p.track][p.goal]);
    if (!life && p.goal === 'optimise') order.splice(1, 1);
    if (p.ageBand === '50s' || p.ageBand === '60plus') order.splice(2, 0, '/age-well');
    var drop = {};
    if (life === 'after') { drop['/menopause-stage-quiz'] = drop['/tools/ovulation-cycle-calculator'] = drop['/hormone-tracker'] = 1; }
    if (life === 'young') { drop['/hrt-checker'] = 1; if (p.goal === 'cycles' && p.periods === 'stopped') drop['/tools/ovulation-cycle-calculator'] = 1; }
    if (p.periods === 'other' || p.periods === 'baby') drop['/tools/ovulation-cycle-calculator'] = 1;
    if (p.periods === 'baby') { drop['/tools/hormone-imbalance-check'] = 1; order = ['/tools/cortisol-stress-check', '/tools/sleep-quality-score']; }
    if (p.stage === 'on_treatment') drop['/hrt-checker'] = life === 'after' ? 0 : 1;
    if (life === 'after') order.push('/workout-generator');
    var seen = {}, out = [];
    order.forEach(function (h) { if (h && !seen[h] && !drop[h]) { seen[h] = 1; out.push({ href: h, name: TOOL[h].n, blurb: TOOL[h].b }); } });
    return out.slice(0, 4);
  }

  function reading(p, life, used) {
    var r = p.periods === 'baby' ? BABY.read : (life ? READ.women[life][p.goal] : READ.men[p.goal]), out = [];
    r.forEach(function (h) { if (!used[h] && out.length < 4) { used[h] = 1; out.push(ln(h)); } });
    return out;
  }

  function steps(p, life) {
    var l = (life === 'after' && p.goal === 'cycles') ? STEP_LIST.women_optimise : STEP_LIST[p.track + '_' + p.goal];
    l = l.slice();
    if (life === 'young' && p.goal === 'flushes') {
      l[3] = "Book an appointment to look for the cause. Take your notes with you.";
      l[8] = "Read the leaflets of your medicines. Some cause sweating or flushes.";
      l[13] = "Write your period dates next to your flushes.";
    }
    if (p.periods === 'baby') l = BABY.steps.slice();
    if (life === 'after' && p.goal === 'cycles') l[0] = "Book an appointment about the bleeding this week, even if it has stopped.";
    if (p.impact === 'severe') {
      var ix = 14; l.forEach(function (x, i) { if (i && i < 14 && /Book a|Ask for thyroid|Ask a doctor about CBT/.test(x)) ix = i; });
      l[ix] = l[0]; l[0] = STEP_SEVERE;
    }
    if (life === 'young' && p.goal === 'optimise' && p.periods !== 'baby') l[14] = "Look back: which two habits do you want to keep?";
    return l;
  }

  /* Recipes come from a hidden list on the page. The week number moves the
     window, so a returning visitor sees three other recipes each week. */
  function pickRecipes(track, goal, list, week) {
    try {
      if (!list || !list.length) return [];
      var tags = (RECIPE_TAGS[track] && RECIPE_TAGS[track][goal]) || RECIPE_TAGS.men.optimise;
      var ok = list.filter(function (r) { return r.slug && r.name && r.photo && (r.goals || []).indexOf(tags[0]) !== -1; });
      if (ok.length < 12) list.forEach(function (r) { if (r.slug && r.name && r.photo && ok.indexOf(r) === -1 && (ok.length < 3 || (r.goals || []).indexOf(tags[1]) !== -1)) ok.push(r); });
      var g = { b: [], m: [], d: [] };
      ok.forEach(function (r) { var m = (r.meal || '').toLowerCase(); (m.indexOf('breakfast') !== -1 ? g.b : (m.indexOf('lunch') !== -1 ? g.m : (m.indexOf('dinner') !== -1 ? g.d : g.m))).push(r); });
      var w = Math.max(0, week || 0), out = [], seen = {};
      [g.b, g.m, g.d].forEach(function (a) { if (a.length) { var r = a[w % a.length]; if (!seen[r.slug]) { seen[r.slug] = 1; out.push(r); } } });
      for (var i = 0; i < ok.length && out.length < 3; i++) { var r = ok[(w * 3 + i) % ok.length]; if (!seen[r.slug]) { seen[r.slug] = 1; out.push(r); } }
      return out.map(function (r) { return { href: '/recipes/' + r.slug, name: r.name, meal: r.meal || '', time: r.time || '', photo: r.photo, alt: r.alt || r.name }; });
    } catch (e) { return []; }
  }

  function buildPlan(input, opts) {
    var p = normalise(input), life = lifeOf(p), wi = (opts && typeof opts.weekIndex === 'number' && opts.weekIndex >= 0) ? opts.weekIndex : 0;
    var st = steps(p, life), ll = levers(p, life), te = test(p, life), tl = tools(p, life), fl = flags(p, life);
    var used = {};
    ll.forEach(function (l) { used[l.link] = 1; }); te.links.forEach(function (l) { used[l.href] = 1; });
    var seen = {}, sources = [];
    ll.map(function (l) { return l.src; }).concat([te.src, fl.src]).forEach(function (a) { a.forEach(function (s) { if (!seen[s.id]) { seen[s.id] = 1; sources.push(s); } }); });
    return {
      meta: { track: p.track, goal: p.goal, goalLabel: GOAL_LABEL[p.track][p.goal], stage: p.stage, stageLabel: STAGE_LABEL[p.track][p.stage],
              ageBand: p.ageBand, ageLabel: p.ageBand ? AGE_LABEL[p.ageBand] : '', periods: p.periods, periodLabel: p.periods ? PERIOD_LABEL[p.periods] : '', impact: p.impact, life: life, version: VERSION },
      mirror: mirror(p, life), flags: fl, levers: ll, test: te, foods: foods(p, life), supplements: supps(p, life), tools: tl, tool: tl[0],
      reading: reading(p, life, used), check: CHECK[p.track][p.goal], sources: sources,
      weeklySteps: st, thisWeek: st[wi % st.length]
    };
  }

  function allProfiles(fn) {
    Object.keys(GOALS).forEach(function (t) { GOALS[t].forEach(function (g) { AGES.forEach(function (a) { STAGES.forEach(function (s) {
      (t === 'women' ? [null].concat(PERIODS) : [null]).forEach(function (pe) { [null].concat(IMPACTS).forEach(function (im) { fn({ track: t, goal: g, ageBand: a, stage: s, periods: pe, impact: im }); }); });
    }); }); }); });
  }
  function selfTest() {
    var bad = [], n = 0;
    allProfiles(function (x) {
      n++; var k = [x.track, x.goal, x.ageBand, x.stage, x.periods, x.impact].join('/');
      try {
        var p = buildPlan(x, { weekIndex: 0 });
        if (!p.mirror.headline || !p.mirror.sub) bad.push(k + ': headline');
        if (p.levers.length !== 3) bad.push(k + ': priorities');
        if (p.weeklySteps.length !== 15 || !p.thisWeek) bad.push(k + ': steps');
        if (p.flags.soon.length < 2 || !p.flags.now.length) bad.push(k + ': flags');
        if (p.foods.boosters.length !== 6 || p.foods.limits.length !== 3) bad.push(k + ': foods');
        if (p.tools.length < 2) bad.push(k + ': tools');
        if (p.reading.length < 2) bad.push(k + ': reading ' + p.reading.length);
        if (!p.test.body || p.test.ask.length !== 3) bad.push(k + ': test');
        if (!p.supplements.list.length && !p.supplements.note) bad.push(k + ': supplements');
        if (!p.sources.length) bad.push(k + ': sources');
        if (JSON.stringify(p).indexOf('undefined') !== -1) bad.push(k + ': undefined');
      } catch (e) { bad.push(k + ': ' + e.message); }
    });
    [{}, { track: 'x' }, { track: 'men', goal: 'flushes' }, null].forEach(function (x) { n++; try { buildPlan(x); } catch (e) { bad.push('threw on ' + JSON.stringify(x)); } });
    return { total: n, passed: n - bad.length, failed: bad.length, problems: bad.slice(0, 40) };
  }

  var HormonePlan = { VERSION: VERSION, GOALS: GOALS, GOAL_LABEL: GOAL_LABEL, AGE_LABEL: AGE_LABEL, PERIOD_LABEL: PERIOD_LABEL, STAGES: STAGES, STAGE_LABEL: STAGE_LABEL,
    buildPlan: buildPlan, normalise: normalise, lifeOf: lifeOf, pickRecipes: pickRecipes, selfTest: selfTest, allProfiles: allProfiles };
  if (typeof module !== 'undefined' && module.exports) module.exports = HormonePlan;
  root.HormonePlan = HormonePlan;
})(typeof window !== 'undefined' ? window : this);
