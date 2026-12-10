// 1. قراءة قيمة حقل النموذج باستخدام name و value (ص 264–265)
function testResults(form) {
    var TestVar = form.inputbox.value;
    alert("لقد أدخلت النص: " + TestVar);
}
// 2. جمع عددين وإظهار الناتج (ص 265–267)
function sumAlert(form) {
    var no1 = parseInt(form.no1.value);
    var no2 = parseInt(form.no2.value);
    var result = no1 + no2;
    alert(result);
}
function sumOutput(form) {
    var no1 = parseInt(form.no1.value);
    var no2 = parseInt(form.no2.value);
    var result = no1 + no2;
    form.output.value = result;
}
// 3. ضوابط نموذج الطالب (ص 268–272)
function validateStudent(form) {
    if (form.stName.value == "") {
        alert("حقل اسم الطالب يجب ألا يكون فارغاً");
        return false;
    }
    if (form.stBDate.value.length < 8 || form.stBDate.value.length > 10) {
        alert("يجب إدخال تاريخ ميلاد بطول 8 إلى 10 أحرف");
        return false;
    }
    if (isNaN(form.stAge.value) || Number(form.stAge.value) < 6 || Number(form.stAge.value) > 18) {
        alert("العمر يجب أن يكون رقماً بين 6 و18");
        return false;
    }
    var AtPos = form.stEmail.value.indexOf("@");
    var DotPos = form.stEmail.value.indexOf(".", AtPos + 1);
    // هذه ضوابط تدريبية مبسطة حسب جدول الكتاب، وليست تحققاً شاملاً من البريد.
    if (!(AtPos > -1 && DotPos > -1 && AtPos < DotPos && AtPos > 0 && DotPos > 2 && (form.stEmail.value.length - DotPos) > 2)) {
        alert("يجب إدخال بريد إلكتروني صالح وفق شروط التمرين");
        return false;
    }
    alert("نجحت عملية التحقق التعليمية (لم ترسل البيانات إلى خادم)");
    return false; // منع الإرسال الفعلي لأن المشروع محلي
}
// 4. الأحداث (ص 272–274)
function showDate() { alert(new Date()); }
function Japan() { alert("طوكيو"); }
function India() { alert("نيودلهي"); }
function Germany() { alert("برلين"); }
function eventMessage(message) {
    document.getElementById("eventResult").textContent = "Event: " + message;
    console.log(message);
}
// 5. حساب يوم الميلاد باستخدام معادلات الكتاب (ص 274–275)
function birthday(form) {
    var DD = Number(form.dd.value);
    var MM = Number(form.mm.value);
    var YY = Number(form.yy.value);
    if (isNaN(DD) || isNaN(MM) || isNaN(YY) || DD < 1 || DD > 31 || MM < 1 || MM > 12 || YY < 1 || YY > 9999 || DD != Math.trunc(DD) || MM != Math.trunc(MM) || YY != Math.trunc(YY)) {
        alert("أدخل تاريخاً صحيحاً"); return;
    }
    // فحص حدود أيام الشهر قبل تطبيق المعادلة.
    var maxDay = 31;
    if (MM == 4 || MM == 6 || MM == 9 || MM == 11) { maxDay = 30; }
    if (MM == 2) {
        if (YY % 400 == 0 || (YY % 4 == 0 && YY % 100 != 0)) { maxDay = 29; }
        else { maxDay = 28; }
    }
    if (DD > maxDay) { alert("اليوم غير صالح لهذا الشهر"); return; }
    var days = ["السبت", "الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];
    if (MM == 1 || MM == 2) { MM += 12; YY--; }
    var T1 = DD + MM * 2 + Math.trunc((MM + 1) * 3 / 5) + YY + Math.trunc(YY / 4) - Math.trunc(YY / 100) + Math.trunc(YY / 400) + 2;
    var T2 = Math.trunc(T1 / 7);
    var T3 = T1 - T2 * 7;
    form.dayResult.value = days[T3];
}
// 6. سؤال الآلة الحاسبة (ص 275–276)
function calculate(form) {
    if (form.no1.value == "" || form.no2.value == "") {
        alert("أدخل الرقمين"); return;
    }
    var op = form.op.value;
    if (op == "") { alert("اختر العملية"); return; }
    var no1 = Number(form.no1.value);
    var no2 = Number(form.no2.value);
    if (isNaN(no1) || isNaN(no2)) { alert("أدخل أرقاماً"); return; }
    var result;
    switch (op) {
        case "+": result = no1 + no2; break;
        case "-": result = no1 - no2; break;
        case "*": result = no1 * no2; break;
    }
    alert("الناتج: " + result);
}
function btnSwap(form) {
    var temp = form.no1.value;
    form.no1.value = form.no2.value;
    form.no2.value = temp;
}
// 7. تمرين الشروط الأربعة المذكورة في الكتاب (ص 276)
// هذا ليس اختباراً لبطاقة حقيقية ولا يرسل البيانات لأي مكان.
function checkDigits(form) {
    var digits = form.digits.value;
    if (digits.length != 16) { alert("يجب أن تتكون السلسلة من 16 خانة"); return; }
    var sum = 0;
    var different = false;
    for (var i = 0; i < digits.length; i++) {
        if (digits[i] < "0" || digits[i] > "9") { alert("يجب إدخال أرقام فقط"); return; }
        if (digits[i] != digits[0]) { different = true; }
        sum += Number(digits[i]);
    }
    if (different == false || Number(digits[15]) % 2 != 0 || sum <= 16) {
        alert("لم تتحقق شروط التمرين");
    } else { alert("تحققت شروط التمرين فقط"); }
}
