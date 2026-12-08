
function setup() {
  const SERVICES = ["طباعة ديجيتال","أوفست","سيلك سكرين","لافتات وفليكس","طباعة على التيشيرتات (DTF)","طباعة على الأكواب والهدايا","ستيكرات وقص","كروت وبروشورات","كتب وكتالوجات وتجليد","تغليف وعلب","طباعة UV"];
  const EXTRAS = ["توصيل","تصميم داخل المطبعة","تنفيذ مستعجل","استلام الملفات أونلاين"];

  const form = FormApp.create("تسجيل مطبعة - دليل المطابع (MKM Group)");
  form.setDescription("التسجيل مجاني. بنراجع البيانات قبل ما تظهر في الدليل.");
  form.setAcceptingResponses(true);
  const text = (t, req) => form.addTextItem().setTitle(t).setRequired(!!req);
  text("اسم المطبعة", true);
  text("اسم المسؤول", true);
  text("رقم واتساب", true);
  text("أرقام تليفون أخرى (افصل بينها بفاصلة)");
  text("المحافظة", true);
  text("المنطقة / الحي", true);
  text("العنوان بالتفصيل", true);
  text("علامة مميزة");
  form.addTextItem().setTitle("رابط الموقع على خرائط جوجل")
      .setValidation(FormApp.createTextValidation().requireTextIsUrl().build());
  text("مواعيد العمل");
  form.addCheckboxItem().setTitle("أنواع الطباعة المتاحة").setChoiceValues(SERVICES).setRequired(true);
  form.addCheckboxItem().setTitle("خدمات إضافية").setChoiceValues(EXTRAS);
  text("أكبر مقاس طباعة");
  text("الحد الأدنى للطلب");
  text("صيغ الملفات المقبولة");
  form.addParagraphTextItem().setTitle("نبذة عن المطبعة");
  form.addCheckboxItem().setTitle("الموافقة على النشر")
      .setChoiceValues(["أقرّ بصحة البيانات، وأوافق على نشر (الاسم والعنوان وأرقام التليفون والخدمات) في الدليل، وأفهم أن MKM Group وسيط معلومات فقط."])
      .setRequired(true);

  const ss = SpreadsheetApp.create("دليل المطابع - MKM Group");
  const before = ss.getSheets().map(s => s.getName());
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
  SpreadsheetApp.flush();
  Utilities.sleep(3000);
  const resp = ss.getSheets().find(s => !before.includes(s.getName()));
  if (!resp) throw new Error("تبويب الردود ما اتعملش، شغّل setup تاني.");
  const n = resp.getName().replace(/'/g, "''");

  resp.getRange("S1").setValue("تمت المراجعة");
  resp.getRange("S2:S1000").setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(["نعم"], true).setAllowInvalid(true).build());

  const dir = ss.insertSheet("الدليل");
  const heads = ["name","city","area","address","landmark","whatsapp","phones","hours","mapUrl","services","extras","maxSize","minOrder","files","note"];
  dir.getRange(1, 1, 1, heads.length).setValues([heads]);
  dir.getRange("A2").setFormula(
    `=IFERROR(CHOOSECOLS(FILTER('${n}'!A2:S,'${n}'!S2:S="نعم"),2,6,7,8,9,4,5,11,10,12,13,14,15,16,17),"")`);

  ScriptApp.newTrigger("notifyNewPrinter").forForm(form).onFormSubmit().create();

  Logger.log("GOOGLE_FORM_EMBED_URL: " + form.getPublishedUrl() + "?embedded=true");
  Logger.log("GOOGLE_FORM_URL: " + form.getPublishedUrl());
  Logger.log("رابط الشيت: " + ss.getUrl());
}

function notifyNewPrinter(e) {
  const name = e.response.getItemResponses()[0].getResponse();
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(),
    "مطبعة جديدة للمراجعة: " + name,
    "افتح الشيت وراجعها، وبعدين اختار نعم في عمود تمت المراجعة.");
}
