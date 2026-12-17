import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const sourceDir = path.join(root, "simulations");
const targetDir = path.join(root, "Simulation");
mkdirSync(targetDir, { recursive: true });

type Fact = { factId: string; category: string; textAr: string };
type Template = { id: string; messageAr: string; replyAr: string; factIds: string[] };
function character(key: string, nameAr: string, roleAr: string, knownFacts: Fact[], templates: Template[], options: Partial<Record<string, unknown>> = {}) {
  return {
    key, nameAr, roleAr, avatarKey: key, active: true, knownFacts,
    unknownTopics: (options.unknownTopics as string[] | undefined) ?? ["معلومات تقع خارج دوري أو لم تُتحقق بعد."],
    interests: (options.interests as string[] | undefined) ?? ["الوصول إلى ترتيب واضح وقابل للتطبيق."],
    questionTemplates: templates, objections: (options.objections as Array<{ id: string; conditionAr: string; ruleRef: string; messageAr: string; affectedItems: string[] }> | undefined) ?? [],
    objectionCriteria: ["لا أقبل خطة تتعارض مع الحقائق أو الصلاحيات التي أعرفها."],
    expectedResponses: ["استخدم المعلومات المكتشفة واذكر أثر القرار بوضوح."],
    acceptanceCriteria: (options.acceptanceCriteria as string[] | undefined) ?? ["تعالج الخطة احتياجي الأساسي وتلتزم بالقواعد."],
    clarificationCriteria: ["اطلب توضيحًا عند غياب معلومة تؤثر في قراري."],
    modificationCriteria: ["أطلب تعديل الجزء المتعارض مع قيدي فقط."],
    followUpPrompts: ["ما الدليل الذي يدعم هذا الترتيب؟"],
    dialogueLimits: (options.dialogueLimits as string[] | undefined) ?? ["لا تخترع معلومة أو موافقة غير مسجلة."],
    outOfScopeReplyAr: "هذه المعلومة خارج نطاق دوري. يمكنني الإجابة عن احتياجاتي والحقائق المسجلة لدي فقط.",
    suggestedRedirects: options.suggestedRedirects ?? [],
  };
}

const sharedCharacters = [
  character("other_organization", "ممثل المنظمة الطلابية الأخرى", "يتفاوض على موعد يستطيع أعضاء مجموعته حضوره", [
    { factId: "other_org_thursday_limit", category: "availability", textAr: "أربعة من أعضاء الفريق لا يستطيعون الحضور يوم الخميس، ولم يتأكد بعد إمكان مشاركتهم عن بعد." },
    { factId: "other_org_tuesday_b", category: "availability", textAr: "الفترة B ممكنة إذا وافق الفريق، لكنها تنتهي متأخرة لبعض الأعضاء." },
  ], [
    { id: "availability", messageAr: "ما الفترات التي يستطيع فريقكم استخدامها؟", replyAr: "الفترة C ممكنة عمومًا، لكن أربعة من أعضاء الفريق لا يستطيعون الحضور يوم الخميس. لم أتحقق بعد من إمكان المشاركة عن بعد. الفترة B ممكنة إذا وافق الفريق، لكنها تنتهي متأخرة لبعض الأعضاء.", factIds: ["other_org_thursday_limit", "other_org_tuesday_b"] },
    { id: "why_a", messageAr: "ما الذي يجعل الفترة A مهمة لكم؟", replyAr: "اعتاد معظم أعضاء الفريق الأساسي الاجتماع في هذا الوقت. لا نملك أولوية تلقائية، ويمكنني مناقشة B مع الفريق قبل تأكيد أي تغيير.", factIds: ["other_org_tuesday_b"] },
  ], { unknownTopics: ["توفر جهاز العرض في الفترات الأخرى.", "طريقة حماية معدات النادي.", "قواعد الإشراف الدقيقة قبل سؤال مسؤول المرافق.", "موافقة الفريق على بديل قبل استشارة أعضائه."], interests: ["مشاركة الأعضاء الأساسيين", "ألا أوافق نيابة عن أعضاء لم أستشرهم."], acceptanceCriteria: ["أوافق بعد التحقق من ملاءمة الموعد لأعضاء الفريق أو توثيق قبولهم بحل يقلل أثر الغياب."], dialogueLimits: ["لا أؤكد المشاركة عن بعد قبل سؤال الأعضاء.", "لا أدعي أن للمنظمة أولوية حجز تلقائية."], objections: [{ id: "thursday_availability", conditionAr: "اختيار فترة يوم الخميس دون التحقق من أثرها على الأعضاء الأربعة.", ruleRef: "party_consent", messageAr: "لا أستطيع تأكيد هذا الموعد قبل معرفة أثره على الأعضاء الذين لا يستطيعون الحضور يوم الخميس.", affectedItems: ["other_group"] }] }),
  character("club_equipment", "مسؤول النادي صاحب المعدات", "يحمي معدات النادي وينظم الوصول إلى الخزانة", [
    { factId: "club_equipment_access", category: "equipment", textAr: "معدات النادي ثابتة أو داخل خزانة مقفلة. لا يجوز نقل المعدات أو فتح الخزانة إلا بواسطة عضو مخول أو بمرافقة مسؤول النادي." },
    { factId: "club_shared_room", category: "equipment", textAr: "يستطيع النادي السماح باستخدام القاعة في فترة أخرى إذا بقيت المعدات في مكانها والخزانة مقفلة ووُثقت حالة المكان. أستخدم الفترة A لنشاط يتطلب المعدات." },
  ], [
    { id: "protect_equipment", messageAr: "كيف يمكن استخدام القاعة مع حماية معدات النادي؟", replyAr: "تبقى المعدات في مكانها وتُقفل الخزانة. أقبل استخدام مجموعة أخرى إذا حُدد من يسلم القاعة ويتحقق من حالتها. لا يلزم حجز القاعة كلها لمجرد وجود الخزانة.", factIds: ["club_equipment_access", "club_shared_room"] },
    { id: "cabinet_access", messageAr: "من يستطيع الوصول إلى الخزانة؟", replyAr: "الأعضاء المخولون فقط، أو مجموعة ترافقها أنا عند وجود سبب مصرح به وبعد موافقتي على الموعد.", factIds: ["club_equipment_access"] },
  ], { unknownTopics: ["أعداد الحضور للمجموعات الأخرى.", "قواعد الحجز التي يديرها مسؤول المرافق.", "توفر جهاز العرض في الفترات البديلة.", "مدى احتياج أعضاء النادي للمعدات خارج الفترة A."], interests: ["حماية المعدات", "فصل الوصول إلى الخزانة عن احتكار القاعة."], acceptanceCriteria: ["الخزانة مقفلة، والمعدات لا تُنقل، ومسؤولية التسليم والتحقق من حالة المكان واضحة."], dialogueLimits: ["لا أضمن مرافقة مجموعة في وقت لم أوافق عليه.", "لا أطلب حجز القاعة كاملة لمجرد وجود الخزانة."], objections: [{ id: "equipment_protection", conditionAr: "استخدام القاعة دون قفل الخزانة أو تحديد مسؤولية التسليم.", ruleRef: "equipment_handoff", messageAr: "كيف ستضمن بقاء المعدات آمنة، ومن سيتحقق من الخزانة وحالة القاعة؟", affectedItems: ["club_group", "handoff"] }] }),
  character("facilities_coordinator", "مسؤول المرافق والأنشطة", "يدير الجدول ويتحقق من السعة والإشراف ويسجل الاتفاق", [
    { factId: "facility_rules", category: "rules", textAr: "سعة القاعة 20 شخصًا. يلزم مشرف معتمد عند تجاوز 15 حاضرًا. توجد 15 دقيقة بين الفترات، ولا يجوز نقل المعدات المثبتة." },
    { factId: "facility_projector_other", category: "equipment", textAr: "جهاز العرض مثبت ومتاح في A، ويمكن استخدامه في B أو D بعد التحقق من عدم وجود عطل. لا يُنقل الجهاز." },
    { factId: "facility_registration", category: "authority", textAr: "أسجل الجدول بعد موافقة أصحاب الحجوزات المتأثرة. لا أفرض نقل مجموعة ولا توجد أولوية آلية." },
  ], [
    { id: "capacity_and_rules", messageAr: "ما قواعد السعة والإشراف والفاصل بين الحجوزات؟", replyAr: "الحد الأقصى 20 حاضرًا، وما زاد على 15 يحتاج مشرفًا معتمدًا. الفاصل 15 دقيقة للإخلاء والترتيب، ولا يجوز نقل المعدات المثبتة.", factIds: ["facility_rules"] },
    { id: "projector_and_booking", messageAr: "هل جهاز العرض متاح في موعد بديل، ومن يعتمد الجدول؟", replyAr: "الجهاز مثبت. أتحقق من عمله في B أو D. أسجل جدولًا جديدًا بعد موافقة أصحاب الحجوزات المتأثرة، ولا أفرض تغييرًا على طرف.", factIds: ["facility_projector_other", "facility_registration"] },
  ], { unknownTopics: ["مرونة أوقات أعضاء المنظمات.", "من يرافق مجموعة إلى الخزانة قبل موافقة مسؤول النادي.", "احتياجات كل نشاط قبل شرح ممثليه لها."], interests: ["جدول غير متداخل", "السعة والإشراف", "موافقات موثقة وتسليم واضح."], acceptanceCriteria: ["لا يوجد تداخل، وتتحقق السعة والإشراف، ويوافق المتأثرون، ثم أسجل التعديل."], dialogueLimits: ["لا أنشئ أولوية غير موجودة.", "لا أفرض نقل طرف رفض التعديل."], objections: [{ id: "overlap_or_capacity", conditionAr: "تداخل الفترات أو غياب مشرف عند تجاوز 15 حاضرًا.", ruleRef: "capacity_and_supervision", messageAr: "هل الجدول غير متداخل، وهل العدد ضمن السعة مع مشرف معتمد عند الحاجة؟", affectedItems: ["user_group", "other_group", "club_group"] }] }),
];

const urgentCharacters = [
  character("event_coordinator", "منسق الفعالية", "يحافظ على هدف الورشة ويجهز البرنامج", [
    { factId: "workshop_goal", category: "program", textAr: "هدف الورشة ممارسة توزيع الأدوار والتواصل. يتضمن البرنامج عرضًا مدته 20 دقيقة يتبعه تمرين جماعي." },
    { factId: "adaptation_cost_time", category: "program", textAr: "يمكن استبدال العرض ببطاقات موقف ولوحة ورقية خلال 15 دقيقة، وتكلفة تجهيزها 120 وحدة. يحافظ ذلك على الهدف عند العمل في مجموعات صغيرة." },
  ], [
    { id: "workshop_plan", messageAr: "ما هدف الورشة وكيف يمكن تعديل البرنامج؟", replyAr: "الهدف أن يمارس المشاركون توزيع الأدوار والتواصل. يمكن استبدال العرض ببطاقات موقف ولوحة ورقية خلال 15 دقيقة بتكلفة 120 وحدة، مع تمرين جماعي.", factIds: ["workshop_goal", "adaptation_cost_time"] },
  ], { unknownTopics: ["سعة القاعات البديلة قبل إبلاغي من مسؤول المرافق.", "رصيد الطوارئ وصلاحيات الصرف.", "احتياجات الوصول الفردية للمشاركين."], interests: ["حفظ هدف التعلم", "عدم تقديم برنامج بلا جهاز عرض وكأنه لم يتغير."], acceptanceCriteria: ["تعديل العرض إلى نشاط عملي مع وقت وتجهيز مناسب، أو تأجيل الورشة مع الحفاظ على البرنامج."], dialogueLimits: ["لا أعرف السعة أو الميزانية قبل سؤال المسؤول المختص."], objections: [{ id: "program_not_adapted", conditionAr: "اختيار القاعة الملحقة مع الإبقاء على عرض لا يتوفر جهازه.", ruleRef: "program_ready", messageAr: "كيف سيبقى هدف الورشة قابلًا للتحقيق في مكان بلا جهاز إسقاط؟", affectedItems: ["annex", "activity"] }] }),
  character("facilities_officer", "مسؤول المرافق", "يؤكد حالة القاعات والسعة وإمكانية الوصول", [
    { factId: "main_room_closed", category: "safety", textAr: "القاعة الرئيسية مغلقة للفحص، ولا يسمح بدخولها." },
    { factId: "annex_room", category: "venue", textAr: "القاعة الملحقة متاحة الآن، سعتها 24 شخصًا، ومسارها دون درج، لكنها لا تحتوي جهاز إسقاط." },
    { factId: "small_room", category: "venue", textAr: "القاعة الصغيرة متاحة وتتسع لـ16 شخصًا، وبها جهاز إسقاط يعمل." },
  ], [
    { id: "available_rooms", messageAr: "ما القاعات المتاحة وما سعة كل واحدة؟", replyAr: "القاعة الرئيسية مغلقة للفحص ولا يجوز دخولها. الملحقة متاحة وتتسع لـ24 ومسارها دون درج ولا يوجد بها جهاز إسقاط. الصغيرة متاحة وتتسع لـ16 وبها جهاز إسقاط.", factIds: ["main_room_closed", "annex_room", "small_room"] },
  ], { unknownTopics: ["عدد الحضور بعد التغيير ما لم يؤكده ممثل المشاركين.", "موافقة رئيسة المنظمة.", "طريقة تعديل البرنامج."], interests: ["السلامة", "عدم تجاوز السعة", "إرشاد المشاركين إلى موقع متاح."], acceptanceCriteria: ["اختيار موقع متاح يستوعب العدد المعلن ويراعي مسار الوصول."], dialogueLimits: ["لا أسمح باستخدام القاعة الرئيسية بعد إغلاقها.", "لا أزيد سعة القاعة المعلنة."], objections: [{ id: "room_capacity", conditionAr: "اختيار القاعة الصغيرة مع 18 حاضرًا مؤكدًا.", ruleRef: "capacity", messageAr: "القاعة الصغيرة تتسع لـ16 شخصًا فقط؛ كيف ستعالج الفرق دون استبعاد أحد اعتباطيًا؟", affectedItems: ["small"] }] }),
  character("budget_owner", "مسؤول الميزانية", "يتحقق من رصيد الطوارئ وشروط الصرف", [
    { factId: "emergency_budget", category: "budget", textAr: "رصيد الطوارئ 180 وحدة. تجهيز البطاقات واللوحة يكلف 120 وحدة، ويبقى بعده 60 وحدة. يلزم تأكيدي لتوفر المبلغ وموافقة رئيسة المنظمة على الصرف." },
  ], [
    { id: "budget_and_approval", messageAr: "ما رصيد الطوارئ وما شروط صرف تكلفة المواد؟", replyAr: "الرصيد 180 وحدة، وتكلفة المواد 120، فيبقى 60. أؤكد توفر الرصيد، لكن يلزم أيضًا اعتماد رئيسة المنظمة قبل الإنفاق.", factIds: ["emergency_budget"] },
  ], { unknownTopics: ["الجدوى التعليمية بعد تعديل النشاط.", "مدى وصول المشاركين إلى القاعة البديلة.", "موافقة رئيسة المنظمة قبل الرجوع إليها."], interests: ["عدم تجاوز الرصيد", "عدم تنفيذ مصروف غير معتمد."], acceptanceCriteria: ["تأكيد الرصيد وموافقة رئيسة المنظمة قبل صرف 120 وحدة."], dialogueLimits: ["لا أعتمد تغيير البرنامج أو المكان بدلا عن رئيسة المنظمة."], objections: [{ id: "unapproved_spend", conditionAr: "صرف تكلفة المواد دون تأكيد الرصيد وموافقة الرئيسة.", ruleRef: "spending_approval", messageAr: "الرصيد يغطي التكلفة، لكن هل أكدته وهل وافقت رئيسة المنظمة قبل الصرف؟", affectedItems: ["annex", "budget"] }] }),
  character("participant_representative", "ممثل المشاركين", "ينقل بيانات الحضور واحتياجات الوصول", [
    { factId: "confirmed_attendance", category: "attendance", textAr: "عدد المسجلين 24، وأكد 18 مشاركًا الحضور." },
    { factId: "postponement_attendance", category: "attendance", textAr: "في الموعد البديل يستطيع 14 من أصل 18 مؤكدًا الحضور، بينما لا يستطيع أربعة منهم." },
    { factId: "access_needs", category: "accessibility", textAr: "طلب مشاركان مسار وصول دون درج، والقاعة الملحقة تحقق ذلك." },
  ], [
    { id: "attendance_and_access", messageAr: "ما عدد الحضور المؤكد وما احتياجات الوصول؟", replyAr: "سجل 24 شخصًا، وأكد 18 الحضور. طلب مشاركان مسارًا دون درج، والقاعة الملحقة تحقق ذلك.", factIds: ["confirmed_attendance", "access_needs"] },
    { id: "postponement_effect", messageAr: "ما أثر التأجيل على الحاضرين؟", replyAr: "في الموعد البديل يستطيع 14 من أصل 18 مؤكدًا الحضور، ولا يستطيع أربعة. لا أستطيع افتراض موافقة الجميع على التأجيل.", factIds: ["postponement_attendance"] },
  ], { unknownTopics: ["استعداد المشاركين لتغيير النشاط.", "إمكان استخدام بديل إلكتروني.", "موافقة الجميع على التأجيل."], interests: ["عدم استبعاد المشاركين دون موافقة", "إبلاغهم بالمكان والوقت", "مراعاة الوصول."], acceptanceCriteria: ["إظهار أثر القرار وإبلاغ المتأثرين بوضوح مع خطة منصفة."], dialogueLimits: ["لا أمثل موافقة لم يصرح بها المشاركون.", "لا أختلق احتياج وصول أو عدد حضور."], objections: [{ id: "postponement_impact", conditionAr: "تأجيل الورشة دون إظهار أثر غياب أربعة مؤكدين أو إبلاغهم.", ruleRef: "participant_notice", messageAr: "كيف ستتعامل مع الأربعة الذين لا يستطيعون الحضور في الموعد البديل؟", affectedItems: ["postpone", "communication"] }] }),
  character("organization_president", "رئيسة المنظمة", "تعتمد تغيير المكان والبرنامج والمصروف أو التأجيل", [
    { factId: "approval_authority", category: "authority", textAr: "أملك اعتماد تغيير المكان أو البرنامج أو تأجيل النشاط. لا يمكن تجاوز إغلاق القاعة الرئيسية. المصروف يحتاج موافقتي وتأكيد مسؤول الميزانية." },
  ], [
    { id: "decision_authority", messageAr: "من يعتمد تغيير المكان والبرنامج والمصروف؟", replyAr: "أنا أعتمد تغيير المكان أو البرنامج أو التأجيل. لا يمكن تجاوز إغلاق القاعة الرئيسية. أي مصروف يحتاج موافقتي وتأكيد مسؤول الميزانية.", factIds: ["approval_authority"] },
  ], { unknownTopics: ["ملاءمة المواد البديلة قبل شرحها منسق الفعالية.", "عدد المشاركين المتأثرين بكل بديل قبل ممثل المشاركين.", "التكلفة النهائية قبل تأكيد المختص."], interests: ["قرار آمن ضمن الصلاحيات", "الحفاظ على هدف النشاط", "تواصل واضح مع المشاركين."], acceptanceCriteria: ["توصية مدعومة ببيانات السعة والوصول والميزانية، وإشعار واضح للمشاركين."], dialogueLimits: ["لا أوافق على دخول القاعة المغلقة أو تجاوز السعة."], objections: [{ id: "authority_missing", conditionAr: "تغيير الموقع أو البرنامج أو صرف المال دون اعتمادي.", ruleRef: "leader_approval_required", messageAr: "ما الحقائق التي تثبت أن القرار آمن، وهل اكتملت موافقات المرافق والميزانية؟", affectedItems: ["approval", "venue", "budget"] }] }),
];

function screens(sets: [string, string][]) {
  return sets.map(([key, titleAr]) => ({ key, titleAr, panels: [{ key: `${key}_main`, titleAr }] }));
}
function steps(titles: string[]) {
  return titles.map((titleAr, i) => ({ number: i + 1, titleAr, screenKey: ["situation", "people", "options", "decision"][Math.min(3, Math.floor(i / 2))], actionsAr: [titleAr], userFields: [], exitConditions: [i === 7 ? "اعتماد النتيجة وإنهاء الجلسة." : "حفظ ما اكتشفه المستخدم للخطوة التالية."] }));
}
function makeA(number: 3 | 5, slug: string, titleAr: string, titleFr: string, descriptionAr: string, roleAr: string, decisionType: string,
  contextAr: string, briefingAr: string, objectiveAr: string, deadlineAr: string, visibleInformation: unknown[], discoverableInformation: unknown[], resources: unknown[], visibleConstraints: unknown[], itemsToExamine: unknown[],
  stepTitles: string[], requiredFactIds: string[], validationRules: unknown[], consequences: unknown[], outcomes: unknown[], skills: string[], transferTest: Record<string, unknown>) {
  return {
    metadata: { simulationNumber: number, slug, version: 1 },
    simulation: { titleAr, titleFr, descriptionAr, roleAr, durationMinutes: { min: 12, max: 18 }, skills, decisionType, stepLabelAr: number === 3 ? "اتفاق الاستخدام" : "الاستجابة العاجلة" },
    contextAr, briefingAr, objectiveAr, deadlineAr, visibleInformation, discoverableInformation, resources, visibleConstraints, itemsToExamine,
    screens: screens([["situation", "الموقف"], ["people", "الأطراف"], ["options", "البدائل"], ["decision", "القرار"]]),
    steps: steps(stepTitles),
    exitConditions: { discoverToDecide: { requiredFactIds, minimumFacts: number === 3 ? 3 : 5 } },
    rules: {}, validationRules, events: [], consequences: consequences.map((descriptionAr, i) => ({ id: `consequence_${i + 1}`, trigger: "تطبيق القرار على الوقائع المسجلة", descriptionAr })),
    revisionConditions: ["إذا ظهر تعارض في الجدول أو خرق للسعة أو السلامة أو الصلاحيات، عدّل القرار قبل إرساله."],
    outcomes, report: { titleAr: "تقرير القرار", sections: [{ key: "evidence", titleAr: "استخدام المعلومات", criteria: ["جمع المعلومات المؤثرة من أصحاب المعرفة." ] }, { key: "decision", titleAr: "جودة القرار", criteria: ["الالتزام بالقيود وتوضيح المفاضلات والمسؤوليات."] }, { key: "communication", titleAr: "التواصل", criteria: ["تحديد كيفية إبلاغ الأطراف المتأثرة."] }] },
    transferTest,
    acceptanceCriteria: ["المعلومات والحقائق والأرقام متسقة مع ملف السيناريو وقاعدة معرفة الشخصيات.", "لا تعتمد النتيجة على معلومة أو موافقة غير مسجلة."],
  };
}

const sharedA = makeA(3, "shared-space-negotiation", "التفاوض على استخدام مساحة مشتركة", "Négocier l’usage d’un espace partagé", "تفاوض بين ثلاث مجموعات على جدول قاعة واحدة مع حماية المعدات ومراعاة السعة والإشراف.", "ممثل منظمة طلابية يفاوض على جدول استخدام القاعة", "shared_space_schedule",
  "تعارض على قاعة مشتركة", "تطلب منظمتك الفترة A لورشة قد يحضرها 18 شخصًا. تطلب منظمة أخرى والنادي الفترة نفسها. الحجوزات مؤقتة، ولا توجد أولوية تلقائية.", "اجمع الاحتياجات والقيود، ثم اقترح جدولًا غير متداخل يحظى بموافقة الأطراف ويوضح تسليم القاعة وحماية المعدات.", "المدة المقترحة 12–18 دقيقة. سعة القاعة 20، ويلزم مشرف معتمد عند تجاوز 15 حاضرًا.",
  [
    { key: "initial_requests", descriptionAr: "تطلب المجموعات الثلاث الفترة A، والحجوزات غير نهائية." },
    { key: "room_capacity", descriptionAr: "تسع القاعة 20 شخصًا. قد يحضر من منظمة المستخدم 18 شخصًا، ولديها مشرف معتمد." },
    { key: "schedule", descriptionAr: "A الثلاثاء 15:00–16:00، B الثلاثاء 16:15–17:15، C الخميس 15:00–16:00، D الخميس 16:15–17:15. الفاصل 15 دقيقة." },
    { key: "equipment", descriptionAr: "جهاز العرض مثبت، ومعدات النادي تبقى في الخزانة المقفلة." },
  ],
  [
    { factId: "other_org_thursday_limit", sourceCharacterKey: "other_organization", descriptionAr: "أربعة من أعضاء المنظمة الأخرى لا يستطيعون الحضور يوم الخميس." },
    { factId: "other_org_tuesday_b", sourceCharacterKey: "other_organization", descriptionAr: "الفترة B ممكنة للمنظمة الأخرى بعد موافقة فريقها." },
    { factId: "club_equipment_access", sourceCharacterKey: "club_equipment", descriptionAr: "قواعد بقاء المعدات والوصول إلى الخزانة." },
    { factId: "club_shared_room", sourceCharacterKey: "club_equipment", descriptionAr: "يمكن استخدام القاعة في فترة أخرى إذا بقيت المعدات آمنة ووُثقت الحالة." },
    { factId: "facility_rules", sourceCharacterKey: "facilities_coordinator", descriptionAr: "قواعد السعة والإشراف والفاصل والمعدات." },
    { factId: "facility_projector_other", sourceCharacterKey: "facilities_coordinator", descriptionAr: "إمكانية استخدام جهاز العرض في B أو D بعد التحقق." },
    { factId: "facility_registration", sourceCharacterKey: "facilities_coordinator", descriptionAr: "اعتماد الجدول يتطلب موافقة المتأثرين وتسجيل مسؤول المرافق." },
  ],
  [{ key: "room", labelAr: "القاعة المشتركة", value: 1, unitAr: "قاعة" }, { key: "capacity", labelAr: "السعة القصوى", value: 20, unitAr: "شخصًا" }, { key: "handoff", labelAr: "فاصل الترتيب", value: 15, unitAr: "دقيقة" }],
  [{ key: "no_overlap", labelAr: "لا يجوز تداخل حجوزات الفترات." }, { key: "supervisor", labelAr: "يلزم مشرف معتمد عند حضور أكثر من 15 شخصًا." }, { key: "equipment", labelAr: "لا تنقل معدات النادي أو تفتح الخزانة دون إذن." }, { key: "consent", labelAr: "لا يُعتمد تغيير وقت مجموعة دون موافقتها." }],
  [{ key: "user_group", titleAr: "موعد منظمة المستخدم" }, { key: "other_group", titleAr: "موعد المنظمة الأخرى" }, { key: "club_group", titleAr: "موعد النادي" }, { key: "handoff", titleAr: "التسليم وحماية المعدات" }],
  ["فهم التعارض", "الاستماع إلى الأطراف", "فحص القيود والبدائل", "صياغة اتفاق أولي", "مراجعة الاتفاق", "معالجة الاعتراضات", "اعتماد الجدول", "النتيجة والتقرير"], [],
  [{ ruleCode: "slot_collision", descriptionAr: "لا تسند الفترة نفسها إلى مجموعتين منفصلتين." }, { ruleCode: "capacity_and_supervision", descriptionAr: "لا تتجاوز سعة 20، ووفر المشرف المعتمد عند تجاوز 15." }, { ruleCode: "party_consent", descriptionAr: "سجل موافقة كل مجموعة متأثرة." }, { ruleCode: "equipment_handoff", descriptionAr: "حدد حماية الخزانة ومسؤول استلام القاعة وإعادتها." }],
  ["الحجز المتداخل يترك مجموعة بلا وقت واضح.", "غموض مسؤولية الخزانة والتسليم يعرض المعدات للضرر.", "فصل الوصول إلى الخزانة عن حجز القاعة قد يفتح بدائل مقبولة."],
  [{ id: "negotiation_mastered", titleAr: "أتقنت مهارة التفاوض", descriptionAr: "اتفاق قابل للتنفيذ، غير متداخل، وافقت عليه الأطراف، وحُددت فيه مسؤوليات التسليم والمعدات." }, { id: "negotiation_incomplete", titleAr: "لم تكتمل المهارة بعد", descriptionAr: "بقي تعارض أو قيد تشغيلي أو موافقة غير محسومة." }],
  ["الاستماع", "كشف المصالح", "اقتراح البدائل", "حل التعارض", "توثيق الاتفاق"],
  { contextAr: "تعارضت طلبات مجموعتين على مختبر مشترك.", questionAr: "كيف ستعرف احتياجات كل مجموعة وقواعد استخدام المعدات قبل اعتماد جدول؟" });

const urgentA = makeA(5, "urgent-activity-decision", "قرار عاجل يؤثر في نشاط المنظمة الطلابية", "Décision urgente pour une activité étudiante", "اختيار استجابة آمنة بعد إغلاق قاعة ورشة قبل بدايتها، ضمن السعة والميزانية والصلاحيات.", "عضو في فريق قيادة المنظمة ومسؤول عن اعتماد الاستجابة", "urgent_response",
  "إغلاق القاعة قبل بدء الورشة", "تبدأ ورشة مهارات العمل الجماعي بعد 35 دقيقة. أُغلقت القاعة الرئيسية للفحص، ولا يجوز دخولها. سجل 24 مشاركًا وأكد 18 الحضور، ورصيد الطوارئ 180 وحدة.", "اجمع المعلومات عن البدائل والصلاحيات، ثم اختر استجابة آمنة تحفظ هدف الورشة وتبلغ المشاركين بوضوح.", "الوقت المتبقي 35 دقيقة. لا تستخدم القاعة الرئيسية بعد إغلاقها.",
  [
    { key: "event", descriptionAr: "ورشة هدفها ممارسة توزيع الأدوار والتواصل. يتضمن البرنامج عرضًا وتمرينًا جماعيًا." },
    { key: "attendance", descriptionAr: "24 مسجلًا و18 أكدوا الحضور." },
    { key: "closed_hall", descriptionAr: "القاعة الرئيسية مغلقة للفحص ولا يسمح بالدخول." },
    { key: "emergency_fund", descriptionAr: "رصيد طوارئ معلن قدره 180 وحدة، ويحتاج الإنفاق إلى اعتماد." },
  ],
  [
    { factId: "workshop_goal", sourceCharacterKey: "event_coordinator", descriptionAr: "هدف الورشة ومكونات البرنامج الأصلي." },
    { factId: "adaptation_cost_time", sourceCharacterKey: "event_coordinator", descriptionAr: "تكلفة ووقت تعديل المواد إلى بطاقات ولوحة." },
    { factId: "main_room_closed", sourceCharacterKey: "facilities_officer", descriptionAr: "إغلاق القاعة الرئيسية نهائي لهذا الموعد." },
    { factId: "annex_room", sourceCharacterKey: "facilities_officer", descriptionAr: "سعة القاعة الملحقة وإمكانية الوصول وعدم توفر جهاز إسقاط." },
    { factId: "small_room", sourceCharacterKey: "facilities_officer", descriptionAr: "القاعة الصغيرة وسعتها 16 وجهاز الإسقاط المتاح." },
    { factId: "emergency_budget", sourceCharacterKey: "budget_owner", descriptionAr: "رصيد الطوارئ وتكلفة المواد وشروط تأكيد الصرف." },
    { factId: "confirmed_attendance", sourceCharacterKey: "participant_representative", descriptionAr: "عدد المسجلين والحضور المؤكد." },
    { factId: "postponement_attendance", sourceCharacterKey: "participant_representative", descriptionAr: "أثر الموعد البديل على الحضور المؤكد." },
    { factId: "access_needs", sourceCharacterKey: "participant_representative", descriptionAr: "طلب مسار وصول دون درج." },
    { factId: "approval_authority", sourceCharacterKey: "organization_president", descriptionAr: "صلاحية اعتماد تغيير الموقع والبرنامج والإنفاق والتأجيل." },
  ],
  [{ key: "time", labelAr: "الوقت حتى بداية الورشة", value: 35, unitAr: "دقيقة" }, { key: "fund", labelAr: "رصيد الطوارئ", value: 180, unitAr: "وحدة" }, { key: "confirmed", labelAr: "الحضور المؤكد", value: 18, unitAr: "شخصًا" }],
  [{ key: "closed", labelAr: "يُمنع دخول القاعة الرئيسية المغلقة." }, { key: "capacity", labelAr: "يجب ألا يتجاوز الحضور سعة القاعة المختارة." }, { key: "spending", labelAr: "يلزم تأكيد الميزانية وموافقة رئيسة المنظمة قبل الإنفاق." }, { key: "accessibility", labelAr: "راعِ طلب الوصول دون درج وأبلغ المشاركين بالتغيير." }],
  [{ key: "annex", titleAr: "القاعة الملحقة: 24 شخصًا، بلا جهاز إسقاط" }, { key: "small", titleAr: "القاعة الصغيرة: 16 شخصًا، مع جهاز إسقاط" }, { key: "postpone", titleAr: "التأجيل: 14 من 18 يستطيعون الحضور" }, { key: "communication", titleAr: "التواصل وخطة الطوارئ" }],
  ["إجراء السلامة الفوري", "جمع المعلومات الضرورية", "مقارنة البدائل", "تحديد الصلاحيات والموارد", "صياغة القرار", "مراجعة القرار", "اعتماد الاستجابة", "النتيجة والتقرير"],
  ["main_room_closed", "annex_room", "emergency_budget", "approval_authority", "confirmed_attendance"],
  [{ ruleCode: "closed_room", descriptionAr: "لا توجه أحدًا إلى القاعة الرئيسية المغلقة." }, { ruleCode: "capacity", descriptionAr: "لا يتجاوز عدد المدعوين سعة المكان." }, { ruleCode: "spending_approval", descriptionAr: "تحقق من الرصيد وموافقة رئيسة المنظمة قبل صرف المال." }, { ruleCode: "program_ready", descriptionAr: "لا تنفذ عرضًا بجهاز إسقاط في القاعة الملحقة." }, { ruleCode: "participant_notice", descriptionAr: "أبلغ المشاركين بالموقع أو الموعد الجديد وأثره." }],
  ["القاعة الملحقة تحفظ الوصول والسعة لكن تتطلب تحويل النشاط وتجهيز المواد.", "القاعة الصغيرة لا تستوعب 18 مشاركًا دون معالجة عادلة وموافقة.", "التأجيل يحافظ على البرنامج لكن أربعة مؤكدين لا يستطيعون الحضور."],
  [{ id: "urgent_mastered", titleAr: "أتقنت مهارة اتخاذ القرار العاجل", descriptionAr: "قرار آمن ضمن السعة والميزانية والصلاحيات، مع خطة تواصل وأثر واضح على المشاركين." }, { id: "urgent_incomplete", titleAr: "لم تكتمل المهارة بعد", descriptionAr: "بقي خطر سلامة أو تجاوز سعة أو مصروف غير معتمد أو أثر غير معالج." }],
  ["ترتيب الأولويات", "استخدام الصلاحيات", "المقارنة تحت ضغط الوقت", "إعداد بديل", "التواصل الواضح"],
  { contextAr: "أُغلقت قاعة نشاط آخر قبل بدايته بوقت قصير.", questionAr: "ما المعلومات والموافقات التي ستتحقق منها قبل نقل المشاركين؟" });

function sourceSections(number: 3 | 5) {
  const card = number === 3 ? "بطاقة المحاكاة" : "بطاقة المهمة";
  const information = number === 3 ? "المعلومات الأولية" : "البدائل التي يمكن اكتشافها";
  const report = number === 3 ? "ما يقيسه التقرير" : "التقرير الشخصي";
  const aSections = Object.fromEntries(["simulation", "contextAr", "briefingAr", "objectiveAr", "deadlineAr", "visibleInformation", "discoverableInformation", "resources", "visibleConstraints", "itemsToExamine", "screens", "steps", "exitConditions", "rules", "validationRules", "events", "consequences", "revisionConditions", "outcomes", "report", "transferTest", "acceptanceCriteria"].map((key) => {
    const heading = key === "simulation" ? card : key === "contextAr" || key === "briefingAr" ? "المشهد الافتتاحي" : key === "visibleInformation" || key === "discoverableInformation" || key === "resources" || key === "visibleConstraints" || key === "itemsToExamine" ? information : key === "steps" || key === "screens" || key === "rules" || key === "validationRules" || key === "exitConditions" || key === "revisionConditions" ? "مسار " + (number === 3 ? "المستخدم" : "المحاكاة") : key === "consequences" || key === "outcomes" || key === "events" ? (number === 3 ? "عواقب القرارات" : "عواقب القرار") : key === "report" ? report : key === "transferTest" ? report : key === "acceptanceCriteria" ? "نطاق النسخة الأولى" : card;
    return [key, heading];
  }));
  const bHeading = (key: string) => {
    if (key === "characters") return number === 3 ? "2. سجل السيناريو الثابت" : "2. حقائق السيناريو المشتركة";
    if (key === "knownFacts") return "ما يعرفه";
    if (key === "unknownTopics") return "ما لا يعرفه";
    if (key === "interests") return "مصلحته";
    if (key === "questionTemplates") return "سؤاله المحوري";
    if (key === "objections") return "أسئلة " + (number === 3 ? "واعتراضات محتملة" : "محتملة");
    if (key === "dialogueLimits") return number === 3 ? "4. قواعد توليد الحوار" : "3. قواعد تشغيل الذكاء الاصطناعي";
    if (key === "suggestedRedirects") return number === 3 ? "11. حقول التنفيذ المقترحة" : "11. حقول تقنية مقترحة للشخصية";
    if (key === "objectionCriteria" || key === "expectedResponses" || key === "acceptanceCriteria" || key === "clarificationCriteria" || key === "modificationCriteria" || key === "followUpPrompts") return "معيار القبول";
    return "معيار القبول";
  };
  const bSections = Object.fromEntries(["characters", "knownFacts", "unknownTopics", "interests", "questionTemplates", "objections", "objectionCriteria", "expectedResponses", "acceptanceCriteria", "clarificationCriteria", "modificationCriteria", "followUpPrompts", "dialogueLimits", "suggestedRedirects"].map((key) => [key, bHeading(key)]));
  return { aSections, bSections };
}

async function publishFiles(number: 3 | 5, stem: string, sourceA: string, sourceB: string, a: { metadata: { slug: string } }, b: unknown) {
  const aName = `Simulation_${number}_${stem}_AR.md`;
  const bName = `Simulation_${number}_${stem}_Characters_AR.md`;
  const sourceAPath = path.join(sourceDir, sourceA);
  const sourceBPath = path.join(sourceDir, sourceB);
  const targetAPath = path.join(targetDir, aName);
  const targetBPath = path.join(targetDir, bName);
  copyFileSync(sourceAPath, targetAPath);
  copyFileSync(sourceBPath, targetBPath);
  const aBytes = readFileSync(targetAPath);
  const bBytes = readFileSync(targetBPath);
  const normalized = {
    a, b,
    sourceManifest: {
      aPath: aName, bPath: bName,
      aSha256: createHash("sha256").update(aBytes).digest("hex"),
      bSha256: createHash("sha256").update(bBytes).digest("hex"),
      ...sourceSections(number),
    },
  };
  writeFileSync(path.join(root, "backend", "scenarios", "data", `${a.metadata.slug}-v1.normalized.json`), `${JSON.stringify(normalized, null, 2)}\n`);
}

await publishFiles(3, "Shared_Space_Negotiation", "03_shared_space_negotiation_scenario_ar.md", "03_shared_space_characters_and_stakeholders_ar.md", sharedA, { metadata: { simulationNumber: 3, slug: "shared-space-negotiation", version: 1 }, characters: sharedCharacters });
await publishFiles(5, "Urgent_Activity_Decision", "05_urgent_activity_decision_scenario_ar.md", "05_urgent_activity_character_knowledge_ar.md", urgentA, { metadata: { simulationNumber: 5, slug: "urgent-activity-decision", version: 1 }, characters: urgentCharacters });
console.log("Prepared source-backed normalized pairs for simulations 3 and 5.");
