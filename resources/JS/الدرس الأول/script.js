// 1. الإخراج باستخدام document.write و console.log (ص 211–213)
document.write("<h2>1. طرق الإخراج</h2>");
document.write("مرحباً بك يا <b>الطالب</b><br>");
console.log("هذه الرسالة تظهر في Console فقط");
console.log(10 + 20);
console.log((10 + 2) * 3 / 2);
document.writeln("<pre>السطر الأول\nالسطر الثاني</pre>");
// ملاحظة: document.write هنا أثناء تحميل الصفحة فقط؛ بعد التحميل قد يمحو الصفحة.

// 2. التعليقات (ص 213–214)
// هذا تعليق من سطر واحد
/* هذا تعليق
   من أكثر من سطر */

// 3. تعريف المتغيرات والإسناد (ص 214–218)
document.write("<h2>2. المتغيرات وأنماط البيانات</h2>");
var studentAge;
studentAge = 17;
var studentName = "Raed";
var studentAvg = (82 + 90 + 87) / 3;
var passed = true;
var city = 'Tulkarm';
var studentname = "Ali"; // مختلف عن studentName
var _school = "School";
var $price = 50;
var mark2 = 90;
document.write("الاسم: " + studentName + "<br>");
document.write("العمر: " + studentAge + "<br>");
document.write("المعدل: " + studentAvg + "<br>");
document.write("النجاح: " + passed + "<br>");
document.write("المدينة: " + city + "<br>");
document.write(studentName + " / " + studentname + "<br>");
document.write(_school + " / " + $price + " / " + mark2 + "<br>");
// أمثلة أسماء غير صالحة: 1myName ، My name ، if (لا تُنفذ)

// 4. العمليات الحسابية (ص 218)
document.write("<h2>3. العمليات الحسابية</h2>");
var y = 5;
document.write("5 + 2 = " + (y + 2) + "<br>");
document.write("5 - 2 = " + (y - 2) + "<br>");
document.write("5 * 2 = " + (y * 2) + "<br>");
document.write("5 / 2 = " + (y / 2) + "<br>");
document.write("5 % 2 = " + (y % 2) + "<br>");
y++;
document.write("y++: " + y + "<br>");
y--;
document.write("y--: " + y + "<br>");

// 5. المقارنة والربط المنطقي (ص 219–220)
document.write("<h2>4. المقارنة والربط المنطقي</h2>");
document.write("5 > 5: " + (y > 5) + "<br>");
document.write("5 >= 5: " + (y >= 5) + "<br>");
document.write("5 &lt; 8: " + (y < 8) + "<br>");
document.write("5 &lt;= 5: " + (y <= 5) + "<br>");
document.write("5 == 3: " + (y == 3) + "<br>");
document.write("5 != 3: " + (y != 3) + "<br>");
var x = 6;
y = 3;
document.write("AND: " + (x < 10 && y > 1) + "<br>");
document.write("OR: " + (x == 6 || y == 5) + "<br>");
document.write("NOT: " + !(x == y) + "<br>");

// 6. جمع النصوص (ص 219)
var txt1 = "Hello";
var txt2 = "Student";
var txt3 = txt1 + ", " + txt2;
document.write("<h2>5. جمع النصوص</h2>" + txt3 + "<br>");
document.write("'50' + '20' = " + ("50" + "20") + "<br>");

// 7. الإسناد المختصر (ص 220) - نعيد x إلى 5 قبل كل تجربة
var x = 5, y = 10;
document.write("<h2>6. الإسناد المختصر</h2>");
x += y; document.write("+= : " + x + "<br>");
x = 5; x -= y; document.write("-= : " + x + "<br>");
x = 5; x *= y; document.write("*= : " + x + "<br>");
x = 5; x /= y; document.write("/= : " + x + "<br>");
x = 5; x %= y; document.write("%= : " + x + "<br>");
x = y; document.write("= : " + x + "<br>");

// 8. أولويات العمليات والزيادة القبلية والبعدية (ص 221–222)
document.write("<h2>7. الأولويات والزيادة والنقصان</h2>");
document.write("2 + 3 * 4 = " + (2 + 3 * 4) + "<br>");
document.write("(2 + 3) * 4 = " + ((2 + 3) * 4) + "<br>");
var a = 1;
document.write("a++: " + a++ + " ثم a: " + a + "<br>");
a = 1;
document.write("++a: " + ++a + " ثم a: " + a + "<br>");
a = 1;
document.write("a--: " + a-- + " ثم a: " + a + "<br>");
a = 1;
document.write("--a: " + --a + " ثم a: " + a + "<br>");

// 9. تحويل النص إلى رقم (ص 224)
document.write("<h2>8. تحويل أنماط البيانات</h2>");
document.write("Number('12.5'): " + Number("12.5") + "<br>");
document.write("parseInt('12.5'): " + parseInt("12.5") + "<br>");
document.write("parseFloat('12.5'): " + parseFloat("12.5") + "<br>");
document.write("50 + 20 بعد التحويل: " + (Number("50") + Number("20")) + "<br>");

// 10. الإدخال والإخراج (ص 211، 223–225) - اضغط على الأزرار في HTML
function showAlert() {
    alert("مرحباً بك في JavaScript");
}
function showConfirm() {
    var answer = confirm("هل تريد المتابعة؟");
    alert("لقد اخترت: " + answer);
}
function readName() {
    var name = prompt("أدخل اسمك");
    if (name != null) { alert("أهلاً وسهلاً بك يا " + name); }
}
function addNumbers() {
    var a = prompt("أدخل العدد الأول", "50");
    var b = prompt("أدخل العدد الثاني", "20");
    if (a == null || b == null) { return; }
    alert("قبل التحويل: " + (a + b) + " / بعد التحويل: " + (Number(a) + Number(b)));
}
function triangle() {
    var base = Number(prompt("طول القاعدة", "10"));
    var height = Number(prompt("الارتفاع", "5"));
    alert("مساحة المثلث = " + (0.5 * base * height));
}
function rectangle() {
    var length = Number(prompt("الطول", "8"));
    var width = Number(prompt("العرض", "4"));
    alert("مساحة المستطيل = " + length * width);
}
function bill() {
    var price = Number(prompt("قيمة الفاتورة", "100"));
    var discount = Number(prompt("نسبة الخصم %", "10"));
    var tax = Number(prompt("نسبة الضريبة %", "15"));
    var afterDiscount = price - price * discount / 100;
    alert("الخصم: " + price * discount / 100 + "، الضريبة بعد الخصم: " + afterDiscount * tax / 100 + "، الإجمالي: " + (afterDiscount + afterDiscount * tax / 100));
}
