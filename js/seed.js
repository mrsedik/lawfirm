/* بيانات تجريبية واقعية — تُحمَّل مرة واحدة عند أول فتح، وفيها زرار مسح من الإعدادات */
(function (global) {
  'use strict';

  function d(offset) { return U.addDays(U.todayISO(), offset); }

  function textDoc(title, body) {
    return new Blob([body], { type: 'text/plain;charset=utf-8' });
  }

  function build() {
    var meta = [
      { id: 'office', name: 'مكتب الأستاذ/ محمود الشاذلي للمحاماة', lawyer: 'محمود الشاذلي', role: 'المحامي المسؤول', phone: '088-2345678', address: 'شارع الجمهورية، أسيوط', bar: 'نقابة المحامين — أسيوط', seededAt: new Date().toISOString() }
    ];

    var clients = [
      { id: 'cl1', name: 'أحمد سيد عبد الحميد', kind: 'فرد', nationalId: '28901200101234', phone: '01001234567', altPhone: '', email: '', address: 'حي غرب، أسيوط', notes: 'موكل من 2024 — يتابع مع شقيقه الأكبر.', createdAt: d(-420), archived: false },
      { id: 'cl2', name: 'شركة النيل للمقاولات والتوريدات', kind: 'شركة', nationalId: '512345678', phone: '088-2456789', altPhone: '01009876543', email: 'legal@nile-contracting.example', address: 'برج النيل، كورنيش أسيوط', notes: 'التواصل مع المدير القانوني أ. هشام.', createdAt: d(-380), archived: false },
      { id: 'cl3', name: 'منى إبراهيم حسن', kind: 'فرد', nationalId: '29203150202345', phone: '01112345678', altPhone: '', email: '', address: 'حي السلام، أسيوط', notes: 'قضايا أسرة — تفضّل الاتصال بعد العصر.', createdAt: d(-300), archived: false },
      { id: 'cl4', name: 'مصطفى كامل الديب', kind: 'فرد', nationalId: '28511200456789', phone: '01023456789', altPhone: '', email: 'm.eldeeb@example.com', address: 'شارع الحمراء، أسيوط', notes: 'تاجر أقمشة — حسابات مالية تحتاج مراجعة.', createdAt: d(-250), archived: false },
      { id: 'cl5', name: 'مؤسسة الأمل للتنمية المجتمعية', kind: 'جهة', nationalId: '645120198', phone: '088-2567890', altPhone: '', email: 'info@amal-ngo.example', address: 'شارع النميس، أسيوط', notes: 'جهة غير هادفة للربح — فواتير باسم المؤسسة.', createdAt: d(-200), archived: false },
      { id: 'cl6', name: 'سمير فؤاد جرجس', kind: 'فرد', nationalId: '28707110234567', phone: '01234567890', altPhone: '', email: '', address: 'الوليدية، أسيوط', notes: 'عامل سابق بإحدى الشركات — فصل تعسفي.', createdAt: d(-150), archived: false },
      { id: 'cl7', name: 'هدى عبد الرحمن محمود', kind: 'فرد', nationalId: '29004050345678', phone: '01067891234', altPhone: '', email: '', address: 'حي الزهور، أسيوط', notes: 'موظفة — قرار نقل إداري.', createdAt: d(-90), archived: false },
      { id: 'cl8', name: 'خالد محمد الشريف', kind: 'فرد', nationalId: '29108250456789', phone: '01156782345', altPhone: '', email: '', address: 'منفلوط، أسيوط', notes: 'مجني عليه في جنحة سب وقذف.', createdAt: d(-45), archived: false }
    ];

    var cases = [
      { id: 'ca1', fileNo: '2026/114', caseNo: '1245', caseYear: '2026', title: 'اتهام بسرقة بإكراه — جنايات أسيوط', caseType: 'جنائي', status: 'نشطة', court: 'محكمة جنايات أسيوط', circuit: 'الدائرة الثالثة', opposing: 'النيابة العامة', subject: 'اتهام الموكل بسرقة مصوغات من مسكن المجني عليه ليلًا.', value: 0, openedAt: d(-160), appealDeadline: '', notes: 'مطلوب إحضار شهادة من مستشفى لتقرير الحالة الصحية وقت الواقعة.', createdAt: d(-160) },
      { id: 'ca2', fileNo: '2026/098', caseNo: '812', caseYear: '2025', title: 'مطالبة بمستحقات عقد مقاولات', caseType: 'مدني', status: 'نشطة', court: 'محكمة جنوب أسيوط الابتدائية', circuit: 'الدائرة الثانية — مدني كلي', opposing: 'شركة الدلتا للأعمال الهندسية', subject: 'مطالبة بقيمة أعمال إضافية نُفذت بأمر المهندس المشرف ولم تُصرف.', value: 480000, openedAt: d(-300), appealDeadline: '', notes: 'يوجد تقرير خبير هندسي مبدئي.', createdAt: d(-300) },
      { id: 'ca3', fileNo: '2026/131', caseNo: '233', caseYear: '2026', title: 'نفقة زوجية وأجر حضانة', caseType: 'أسرة', status: 'نشطة', court: 'محكمة الأسرة بأسيوط', circuit: 'دائرة النفقات', opposing: 'زوج الموكلة', subject: 'طلب فرض نفقة شهرية وأجر حضانة لطفلين.', value: 0, openedAt: d(-120), appealDeadline: '', notes: 'الجلسة القادمة لنظر تقرير الباحثة الاجتماعية.', createdAt: d(-120) },
      { id: 'ca4', fileNo: '2026/077', caseNo: '1574', caseYear: '2025', title: 'منازعة تجارية — شيكات بدون رصيد', caseType: 'تجاري', status: 'نشطة', court: 'محكمة أسيوط الابتدائية', circuit: 'الدائرة التجارية', opposing: 'ورثة المرحوم/ عادل سعيد', subject: 'مطالبة بقيمة ثلاثة شيكات ارتدت لعدم كفاية الرصيد.', value: 210000, openedAt: d(-240), appealDeadline: '', notes: 'مرفق صور الشيكات وأصل الإنذار على يد محضر.', createdAt: d(-240) },
      { id: 'ca5', fileNo: '2026/142', caseNo: '1109', caseYear: '2026', title: 'فصل تعسفي ومستحقات عمالية', caseType: 'عمالي', status: 'نشطة', court: 'المحكمة العمالية بأسيوط', circuit: 'الدائرة الأولى', opposing: 'شركة أسيوط للصناعات الغذائية', subject: 'إلغاء قرار الفصل وإلزام الشركة بمستحقات نهاية الخدمة.', value: 96000, openedAt: d(-110), appealDeadline: '', notes: 'تم تسوية النزاع وديًا جزئيًا دون تنفيذ.', createdAt: d(-110) },
      { id: 'ca6', fileNo: '2026/120', caseNo: '47', caseYear: '2026', title: 'إلغاء قرار إداري بالنقل', caseType: 'إداري', status: 'نشطة', court: 'المحكمة الإدارية بأسيوط', circuit: 'الدائرة الأولى — إلغاء', opposing: 'مديرية التربية والتعليم', subject: 'الطعن على قرار نقل الموظفة من مقر عملها.', value: 0, openedAt: d(-80), appealDeadline: '', notes: 'وقف تنفيذ مطلوب مع الطعن.', createdAt: d(-80) },
      { id: 'ca7', fileNo: '2026/150', caseNo: '3120', caseYear: '2026', title: 'جنحة سب وقذف', caseType: 'جنائي', status: 'نشطة', court: 'محكمة جنح أسيوط', circuit: 'الدائرة السابعة', opposing: 'المتهم/ سامح فتحي', subject: 'ادعاء مباشر بالسب والقذف عبر منشور على فيسبوك.', value: 0, openedAt: d(-40), appealDeadline: '', notes: 'مطلوب شهادة من مباحث الإنترنت.', createdAt: d(-40) },
      { id: 'ca8', fileNo: '2025/061', caseNo: '905', caseYear: '2024', title: 'تعويض عن حادث سيارة', caseType: 'مدني', status: 'منتهية', court: 'محكمة جنوب أسيوط الابتدائية', circuit: 'الدائرة الرابعة — مدني جزئي', opposing: 'شركة التأمين المصرية', subject: 'تعويض عن أضرار مادية وأدبية نتيجة حادث.', value: 75000, openedAt: d(-600), appealDeadline: '', notes: 'صدر حكم بالتعويض وتم صرف الشيك.', createdAt: d(-600) },
      { id: 'ca9', fileNo: '2026/152', caseNo: '88', caseYear: '2026', title: 'طعن على قرار جمعية عمومية', caseType: 'تجاري', status: 'معلقة', court: 'محكمة أسيوط الابتدائية', circuit: 'الدائرة التجارية', opposing: 'شركة الأمل للاستثمار', subject: 'بطلان قرارات جمعية عمومية غير عادية.', value: 0, openedAt: d(-30), appealDeadline: '', notes: 'في انتظار مستندات من الموكل.', createdAt: d(-30) }
    ];

    var parties = [
      { id: 'pt1', caseId: 'ca1', clientId: 'cl1', capacity: 'متهم', isPrimary: true, notes: '' },
      { id: 'pt2', caseId: 'ca2', clientId: 'cl2', capacity: 'مدعي', isPrimary: true, notes: 'المدعية شركة النيل' },
      { id: 'pt3', caseId: 'ca3', clientId: 'cl3', capacity: 'مدعية', isPrimary: true, notes: '' },
      { id: 'pt4', caseId: 'ca4', clientId: 'cl4', capacity: 'مدعى عليه', isPrimary: true, notes: '' },
      { id: 'pt5', caseId: 'ca5', clientId: 'cl6', capacity: 'مدعي', isPrimary: true, notes: '' },
      { id: 'pt6', caseId: 'ca6', clientId: 'cl7', capacity: 'مدعية', isPrimary: true, notes: '' },
      { id: 'pt7', caseId: 'ca7', clientId: 'cl8', capacity: 'مجني عليه', isPrimary: true, notes: '' },
      { id: 'pt8', caseId: 'ca8', clientId: 'cl5', capacity: 'مدعية', isPrimary: true, notes: 'المؤسسة كانت المالكة للسيارة' },
      { id: 'pt9', caseId: 'ca9', clientId: 'cl4', capacity: 'مدعي', isPrimary: true, notes: '' }
    ];

    var hearings = [
      { id: 'h1', caseId: 'ca3', date: d(0), time: '09:30', court: 'محكمة الأسرة بأسيوط', circuit: 'دائرة النفقات', purpose: 'نظر تقرير الباحثة', result: '', notes: '', nextDate: '', nextTime: '', createdAt: d(-20) },
      { id: 'h2', caseId: 'ca1', date: d(0), time: '11:00', court: 'محكمة جنايات أسيوط', circuit: 'الدائرة الثالثة', purpose: 'مرافعة', result: '', notes: '', nextDate: '', nextTime: '', createdAt: d(-20) },
      { id: 'h3', caseId: 'ca7', date: d(0), time: '12:30', court: 'محكمة جنح أسيوط', circuit: 'الدائرة السابعة', purpose: 'استكمال سماع الشهود', result: '', notes: '', nextDate: '', nextTime: '', createdAt: d(-15) },
      { id: 'h4', caseId: 'ca2', date: d(1), time: '10:00', court: 'محكمة جنوب أسيوط الابتدائية', circuit: 'الدائرة الثانية — مدني كلي', purpose: 'تسليم تقرير الخبير', result: '', notes: '', nextDate: '', nextTime: '', createdAt: d(-18) },
      { id: 'h5', caseId: 'ca6', date: d(2), time: '09:00', court: 'المحكمة الإدارية بأسيوط', circuit: 'الدائرة الأولى — إلغاء', purpose: 'نظر طلب وقف التنفيذ', result: '', notes: '', nextDate: '', nextTime: '', createdAt: d(-12) },
      { id: 'h6', caseId: 'ca5', date: d(4), time: '11:30', court: 'المحكمة العمالية بأسيوط', circuit: 'الدائرة الأولى', purpose: 'مرافعة ختامية', result: '', notes: '', nextDate: '', nextTime: '', createdAt: d(-10) },
      { id: 'h7', caseId: 'ca4', date: d(6), time: '10:30', court: 'محكمة أسيوط الابتدائية', circuit: 'الدائرة التجارية', purpose: 'تقديم مستندات', result: '', notes: '', nextDate: '', nextTime: '', createdAt: d(-8) },
      { id: 'h8', caseId: 'ca1', date: d(-21), time: '11:00', court: 'محكمة جنايات أسيوط', circuit: 'الدائرة الثالثة', purpose: 'استجواب المتهم', result: 'تأجيل', notes: 'تأجيل لطلب تقرير طبي.', nextDate: d(0), nextTime: '11:00', createdAt: d(-40) },
      { id: 'h9', caseId: 'ca2', date: d(-14), time: '10:00', court: 'محكمة جنوب أسيوط الابتدائية', circuit: 'الدائرة الثانية — مدني كلي', purpose: 'ندب خبير', result: 'مرافعة', notes: 'تم ندب الخبير وتحديد جلسة لتسليم التقرير.', nextDate: d(1), nextTime: '10:00', createdAt: d(-40) },
      { id: 'h10', caseId: 'ca3', date: d(-9), time: '09:30', court: 'محكمة الأسرة بأسيوط', circuit: 'دائرة النفقات', purpose: 'إعلان الخصم', result: 'لم تنظر', notes: 'لم يُعلن الخصم — إعادة الإعلان.', nextDate: d(0), nextTime: '09:30', createdAt: d(-30) },
      { id: 'h11', caseId: 'ca8', date: d(-45), time: '10:00', court: 'محكمة جنوب أسيوط الابتدائية', circuit: 'الدائرة الرابعة — مدني جزئي', purpose: 'النطق بالحكم', result: 'حكم', notes: 'حكم بإلزام شركة التأمين بالتعويض.', nextDate: '', nextTime: '', createdAt: d(-70) },
      { id: 'h12', caseId: 'ca7', date: d(-7), time: '12:30', court: 'محكمة جنح أسيوط', circuit: 'الدائرة السابعة', purpose: 'سماع الشهود', result: 'تأجيل', notes: 'تأجيل لاستكمال سماع الشهود.', nextDate: d(0), nextTime: '12:30', createdAt: d(-30) }
    ];

    var documents = [
      { id: 'dc1', caseId: 'ca1', name: 'مذكرة دفاع مبدئية', type: 'مذكرة', fileName: 'مذكرة-دفاع-مبدئية.txt', mime: 'text/plain', size: 0, notes: 'مسودة أولى للدفاع', uploadedAt: d(-30), archived: false, blob: textDoc('', 'بسم الله الرحمن الرحيم\n\nمذكرة دفاع\n\nفي الجناية رقم 1245 لسنة 2026 — جنايات أسيوط\n\nالوقائع: ...\n\nالدفع: انتفاء القصد الجنائي وعدم اطمئنان المحكمة إلى أقوال الشاهد الوحيد.\n\nالطلبات: الحكم ببراءة المتهم.\n') },
      { id: 'dc2', caseId: 'ca2', name: 'عقد المقاولات الموقع', type: 'عقد', fileName: 'عقد-مقاولات.txt', mime: 'text/plain', size: 0, notes: 'النسخة الموقعة من الطرفين', uploadedAt: d(-120), archived: false, blob: textDoc('', 'عقد مقاولات\n\nالطرف الأول: شركة النيل للمقاولات والتوريدات\nالطرف الثاني: شركة الدلتا للأعمال الهندسية\n\nالبند الأول: نطاق الأعمال ...\nالبند الثاني: قيمة الأعمال ...\nالبند الثالث: مدة التنفيذ ...\n') },
      { id: 'dc3', caseId: 'ca3', name: 'توكيل خاص بالحضانة', type: 'توكيل', fileName: 'توكيل.txt', mime: 'text/plain', size: 0, notes: '', uploadedAt: d(-60), archived: false, blob: textDoc('', 'توكيل خاص\n\nأنا/ منى إبراهيم حسن — بموجب بطاقة رقم ... — أوكّل الأستاذ/ محمود الشاذلي في مباشرة قضايا الحضانة والنفقة أمام محكمة الأسرة.\n') }
    ];
    documents.forEach(function (doc) { doc.size = doc.blob.size; });

    var fees = [
      { id: 'f1', caseId: 'ca2', kind: 'اتفاق أتعاب', amount: 60000, dueDate: d(-150), paidDate: d(-150), notes: 'دفعة أولى عند التعاقد', createdAt: d(-300) },
      { id: 'f2', caseId: 'ca2', kind: 'قسط', amount: 45000, dueDate: d(-20), paidDate: '', notes: 'قسط عند تسليم تقرير الخبير', createdAt: d(-300) },
      { id: 'f3', caseId: 'ca1', kind: 'اتفاق أتعاب', amount: 80000, dueDate: d(-100), paidDate: d(-100), notes: 'أتعاب ثابتة', createdAt: d(-160) },
      { id: 'f4', caseId: 'ca1', kind: 'قسط', amount: 25000, dueDate: d(-6), paidDate: '', notes: 'مصاريف خبراء ومصاريف جلسات', createdAt: d(-60) },
      { id: 'f5', caseId: 'ca4', kind: 'نسبة اتفاق', amount: 30000, dueDate: d(12), paidDate: '', notes: 'القسط الأول بعد الحكم', createdAt: d(-200) },
      { id: 'f6', caseId: 'ca5', kind: 'اتفاق أتعاب', amount: 20000, dueDate: d(-40), paidDate: d(-40), notes: '', createdAt: d(-110) },
      { id: 'f7', caseId: 'ca3', kind: 'اتفاق أتعاب', amount: 15000, dueDate: d(-3), paidDate: '', notes: 'أتعاب المرافعة', createdAt: d(-120) },
      { id: 'f8', caseId: 'ca6', kind: 'اتفاق أتعاب', amount: 18000, dueDate: d(20), paidDate: '', notes: 'يُستحق عند صدور الحكم', createdAt: d(-80) }
    ];

    var tasks = [
      { id: 't1', title: 'إحضار شهادة المستشفى لجلسة الجنايات', dueDate: d(0), caseId: 'ca1', done: false, priority: 'عالية', createdAt: d(-5) },
      { id: 't2', title: 'متابعة إعلان الخصم في قضية النفقة', dueDate: d(1), caseId: 'ca3', done: false, priority: 'عالية', createdAt: d(-3) },
      { id: 't3', title: 'تحرير مذكرة بمستحقات عقد المقاولات', dueDate: d(2), caseId: 'ca2', done: false, priority: 'متوسطة', createdAt: d(-4) },
      { id: 't4', title: 'طلب صور رسمية من قلم المحضرين', dueDate: d(3), caseId: 'ca7', done: false, priority: 'متوسطة', createdAt: d(-2) },
      { id: 't5', title: 'تحصيل القسط المتأخر من شركة النيل', dueDate: d(-2), caseId: 'ca2', done: false, priority: 'عالية', createdAt: d(-9) },
      { id: 't6', title: 'مراجعة مستندات القضية التجارية', dueDate: d(-6), caseId: 'ca9', done: true, priority: 'منخفضة', createdAt: d(-12) }
    ];

    return { meta: meta, clients: clients, cases: cases, parties: parties, hearings: hearings, documents: documents, fees: fees, tasks: tasks };
  }

  global.SEED = { build: build };
})(window);
