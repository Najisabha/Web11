// 1. if البسيطة (ص 229–230)
function simpleIf() {
    var age = Number(prompt("أدخل العمر", "20"));
    if (age > 18) {
        alert("يحق لك الاقتراع (شرط المثال في الكتاب)");
    }
    alert("انتهى تنفيذ المثال");
}
// 2. if / else (ص 230–231)
function ifElse() {
    var age = Number(prompt("أدخل العمر", "17"));
    if (age > 18) {
        alert("تحقق الشرط");
    } else {
        alert("لم يتحقق الشرط");
    }
}
function evenOdd() {
    var n = Number(prompt("أدخل عدداً صحيحاً", "7"));
    if (n % 2 == 0) {
        alert("زوجي");
    } else {
        alert("فردي");
    }
}
// 3. if المركبة (ص 232–233)
function capitalIf() {
    var country = prompt("فلسطين، مصر، العراق", "فلسطين");
    if (country == "فلسطين") {
        alert("القدس");
    } else if (country == "مصر") {
        alert("القاهرة");
    } else if (country == "العراق") {
        alert("بغداد");
    } else {
        alert("الدولة غير معرفة لدي");
    }
}
// 4. switch (ص 234–235)
function capitalSwitch() {
    var country = prompt("فلسطين، مصر، العراق", "العراق");
    switch (country) {
        case "فلسطين": alert("القدس"); break;
        case "مصر": alert("القاهرة"); break;
        case "العراق": alert("بغداد"); break;
        default: alert("الدولة غير معرفة لدي");
    }
}
// 5. نشاط كتابة العدد بالحروف (ص 236)
function numberWords() {
    var num = Number(prompt("أدخل عدداً صحيحاً من 20 إلى 99", "48"));
    if (num < 20 || num > 99 || isNaN(num) || num != Math.trunc(num)) {
        alert("العدد غير صالح"); return;
    }
    var firstNo = num % 10;
    var secondNo = Math.trunc(num / 10);
    var firstStr = "", secondStr = "";
    switch (firstNo) {
        case 1: firstStr = "واحد"; break;
        case 2: firstStr = "اثنان"; break;
        case 3: firstStr = "ثلاثة"; break;
        case 4: firstStr = "أربعة"; break;
        case 5: firstStr = "خمسة"; break;
        case 6: firstStr = "ستة"; break;
        case 7: firstStr = "سبعة"; break;
        case 8: firstStr = "ثمانية"; break;
        case 9: firstStr = "تسعة"; break;
    }
    switch (secondNo) {
        case 2: secondStr = "عشرون"; break;
        case 3: secondStr = "ثلاثون"; break;
        case 4: secondStr = "أربعون"; break;
        case 5: secondStr = "خمسون"; break;
        case 6: secondStr = "ستون"; break;
        case 7: secondStr = "سبعون"; break;
        case 8: secondStr = "ثمانون"; break;
        case 9: secondStr = "تسعون"; break;
    }
    if (firstNo == 0) { alert(secondStr); }
    else { alert(firstStr + " و" + secondStr); }
}
// 6. تطبيقات أسئلة الدرس (ص 237)
function passFail() {
    var a = Number(prompt("العلامة الأولى", "80"));
    var b = Number(prompt("العلامة الثانية", "70"));
    var c = Number(prompt("العلامة الثالثة", "90"));
    var avg = (a + b + c) / 3;
    if (avg >= 50) { alert(avg + " - ناجح"); }
    else { alert(avg + " - راسب"); }
}
function monthDays() {
    var month = Number(prompt("رقم الشهر من 1 إلى 12", "2"));
    switch (month) {
        case 1: case 3: case 5: case 7: case 8: case 10: case 12:
            alert("31 يوماً"); break;
        case 4: case 6: case 9: case 11:
            alert("30 يوماً"); break;
        case 2: alert("28 يوماً في السنة العادية و29 في الكبيسة"); break;
        default: alert("رقم شهر غير صحيح");
    }
}
function largest() {
    var a = Number(prompt("الأول", "5"));
    var b = Number(prompt("الثاني", "8"));
    var c = Number(prompt("الثالث", "3"));
    if (a >= b && a >= c) { alert(a); }
    else if (b >= c) { alert(b); }
    else { alert(c); }
}
function grade() {
    var avg = Number(prompt("أدخل المعدل", "85"));
    if (isNaN(avg) || avg < 0 || avg > 100) { alert("معدل غير صحيح"); }
    else if (avg >= 90) { alert("ممتاز"); }
    else if (avg >= 80) { alert("جيد جداً"); }
    else if (avg >= 70) { alert("جيد"); }
    else if (avg >= 60) { alert("متوسط"); }
    else if (avg >= 50) { alert("ناجح"); }
    else { alert("راسب"); }
}
