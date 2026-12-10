// 1. for (ص 241–243)
document.write("<h2>1. حلقة for: الأعداد من 20 إلى 40</h2>");
for (var i = 20; i <= 40; i++) {
    document.write(i + " ");
}
var sum = 0;
for (var i = 30; i <= 60; i += 2) {
    sum += i;
}
document.write("<p>مجموع الأعداد الزوجية من 30 إلى 60 = " + sum + "</p>");

// 2. while (ص 244–245)
document.write("<h2>2. حلقة while</h2>");
var i = 1;
while (i <= 5) {
    document.write(i + " ");
    i++;
}
// 3. do while (ص 246–248)
document.write("<h2>3. حلقة do while</h2>");
var i = 1;
do {
    document.write(i + " ");
    i++;
} while (i <= 5);
// تنفذ مرة على الأقل حتى إذا كان الشرط خطأ
var i = 10;
do { document.write("<p>تنفيذ واحد: " + i + "</p>"); i++; } while (i < 5);
document.write("<h3>العدد ومربعه ومكعبه</h3>");
var i = 1;
do {
    document.write(i + " | " + i * i + " | " + i * i * i + "<br>");
    i++;
} while (i <= 10);

// 4. تعريف المصفوفات والفهرس (ص 248–250)
document.write("<h2>4. المصفوفات</h2>");
var marks = [82, 90, 87];
var names = ["Khalid", "Nader", "Leena", "Sara"];
var student = [];
student[0] = "Ahmad";
student[1] = 16;
var books = ["الرياضيات", "اللغة العربية", "الحاسوب"];
document.write("أول عنصر: " + books[0] + "<br>");
document.write("ثاني عنصر: " + books[1] + "<br>");
var t = books[0];
document.write("نسخ قيمة: " + t + "<br>");
books[0] = "العلوم";
document.write("بعد التعديل: " + books + "<br>");
document.write("المعدل: " + (marks[0] + marks[1] + marks[2]) / 3 + "<br>");

// 5. خصائص المصفوفات (ص 251–254)
document.write("<h2>5. خصائص المصفوفات</h2>");
var fruit = ["Apple", "Banana", "Orange"];
document.write("length: " + fruit.length + "<br>");
fruit.push("Grapes");
document.write("push: " + fruit + "<br>");
var removed = fruit.pop();
document.write("pop: " + fruit + " | المحذوف: " + removed + "<br>");
fruit.unshift("Mango");
document.write("unshift: " + fruit + "<br>");
var first = fruit.shift();
document.write("shift: " + fruit + " | المحذوف: " + first + "<br>");
fruit.splice(1, 0, "Kiwi", "Peach");
document.write("splice (إضافة): " + fruit + "<br>");
fruit.splice(1, 2);
document.write("splice (حذف): " + fruit + "<br>");
var more = ["Lemon", "Pear"];
var all = fruit.concat(more);
document.write("concat: " + all + "<br>");
var names = ["Sara", "Ahmad", "Omar"];
names.sort();
document.write("sort نصي: " + names + "<br>");
names.reverse();
document.write("reverse بعد الترتيب: " + names + "<br>");
var numbers = [83, 62, 75, 100, 9];
numbers.sort(function(a, b) { return a - b; });
document.write("sort رقمي تصاعدي: " + numbers + "<br>");
numbers.sort(function(a, b) { return b - a; });
document.write("sort رقمي تنازلي: " + numbers + "<br>");
document.write("أصغر قيمة: " + Math.min.apply(null, numbers) + "<br>");
document.write("أكبر قيمة: " + Math.max.apply(null, numbers) + "<br>");

// 6. الحلقات مع المصفوفات (ص 254–257)
document.write("<h2>6. الحلقات مع المصفوفات</h2>");
var fruit = ["Apple", "Banana", "Orange", "Mango", "Kiwi"];
for (var i = 0; i < fruit.length; i++) {
    document.write(i + ": " + fruit[i] + "<br>");
}
document.write("<p>بالعكس:</p>");
for (var i = fruit.length - 1; i >= 0; i--) {
    document.write(fruit[i] + "<br>");
}
// 7. الدوال (ص 258–260)
function separator() { document.write("<hr>"); }
function add(a, b) { return a + b; }
document.write("<h2>7. تعريف الدالة واستدعاؤها</h2>");
separator();
document.write("5 + 3 = " + add(5, 3));
separator();

// تطبيقات تفاعلية. نعرض الناتج في عنصر موجود بدلاً من document.write بعد التحميل.
function multiplication() {
    var n = Number(prompt("العدد", "5"));
    var result = "";
    for (var i = 1; i <= 10; i++) {
        result += n + " x " + i + " = " + n * i + "\n";
    }
    document.getElementById("result").textContent = result;
}
function factorialWhile() {
    var n = Number(prompt("عدد صحيح من 0 إلى 20", "5"));
    if (isNaN(n) || n < 0 || n > 20 || n != Math.trunc(n)) { alert("عدد غير صالح"); return; }
    var i = 1, result = 1;
    while (i <= n) { result *= i; i++; }
    alert(result);
}
function countEvenOdd() {
    var i = 1, even = 0, odd = 0;
    while (i <= 10) {
        var value = prompt("العدد " + i, i);
        if (value == null) { return; }
        var n = Number(value);
        if (isNaN(n) || n != Math.trunc(n)) { alert("أدخل عدداً صحيحاً"); return; }
        if (n % 2 == 0) { even++; } else { odd++; }
        i++;
    }
    alert("زوجية: " + even + "، فردية: " + odd);
}
function sumFive() {
    var i = 1, sum = 0;
    do {
        var value = prompt("العدد " + i, i);
        if (value == null) { return; }
        sum += Number(value);
        i++;
    } while (i <= 5);
    alert("المجموع: " + sum);
}
function averageFive() {
    var marks = [], sum = 0;
    for (var i = 0; i < 5; i++) {
        var value = prompt("العلامة " + (i + 1), "80");
        if (value == null) { return; }
        marks[i] = Number(value);
    }
    for (var i = 0; i < marks.length; i++) { sum += marks[i]; }
    alert("المعدل: " + sum / marks.length);
}
function searchPhone() {
    var names = ["Ali", "Omar", "Sara"];
    var phones = ["000000001", "000000002", "000000003"]; // أرقام وهمية
    var name = prompt("Ali, Omar, Sara", "Omar");
    for (var i = 0; i < names.length; i++) {
        if (names[i] == name) { alert(names[i] + ": " + phones[i]); return; }
    }
    alert("الاسم غير موجود");
}
function readAndAdd() {
    var a = Number(prompt("الأول", "5"));
    var b = Number(prompt("الثاني", "3"));
    alert(add(a, b));
}
function factorial(n) {
    if (n == 0 || n == 1) { return 1; }
    return n * factorial(n - 1);
}
function factorialRecursive() {
    var n = Number(prompt("عدد صحيح من 0 إلى 20", "5"));
    if (isNaN(n) || n < 0 || n > 20 || n != Math.trunc(n)) { alert("عدد غير صالح"); return; }
    alert(factorial(n));
}
function tenNumbers() {
    var nums = [], sum = 0;
    for (var i = 0; i < 10; i++) {
        var value = prompt("العدد " + (i + 1), i + 1);
        if (value == null) { return; }
        nums[i] = Number(value);
        sum += nums[i];
    }
    alert("المجموع: " + sum + "، المعدل: " + sum / nums.length + "، الأصغر: " + Math.min.apply(null, nums) + "، الأكبر: " + Math.max.apply(null, nums));
}
