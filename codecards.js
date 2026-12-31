// Snippets assume a method body with java.util.* imported.
const snippets = [
  ["int n = 3;\nSystem.out.println(n++ + ++n);","8. Левое слагаемое даёт 3 и увеличивает n до 4, правое увеличивает до 5."],
  ['System.out.println(1 + 2 + "3" + 4);',"334. Сначала складываются числа, затем идёт конкатенация."],
  ["System.out.println(9 / 4 * 2.0);","4.0. Целочисленное деление первым даёт 2."],
  ["boolean ok = false;\nint x = 0;\nif (ok && ++x > 0) x++;\nSystem.out.println(x);","0. Из-за короткого замыкания правая часть && не выполняется."],
  ['String s = "Java";\ns.replace("a", "o");\nSystem.out.println(s);',"Java. Новая строка из replace не сохранена."],
  ["int[] a = {1, 2};\nint[] b = a;\nb[0] = 9;\nSystem.out.println(a[0]);","9. Обе ссылки указывают на один массив."],
  ["var a = new ArrayList<>(List.of(1,2,3));\na.remove(1);\nSystem.out.println(a);","[1, 3]. Вызван remove(int index), который убирает второй элемент."],
  ["var x = new HashSet<>(List.of(1,1,2));\nSystem.out.println(x.size());","2. Дубликат единицы не добавляется."],
  ["System.out.println(-9 % 4);","−1. Остаток имеет знак делимого."],
  ['String a = "hi";\nString b = new String("hi");\nSystem.out.println((a == b) + " " + a.equals(b));',"false true. Ссылки разные, содержимое одинаковое."],
  ["int sum = 0;\nfor (int i=0; i<5; i++) {\n    if (i%2 == 0) continue;\n    sum += i;\n}\nSystem.out.println(sum);","4. Прибавляются только 1 и 3."],
  ["int n = 4;\nn += n++;\nSystem.out.println(n);","8. Исходное значение слева сохранено до вычисления правой части. Присваивание перезаписывает результат инкремента."],
  ['var a = new StringBuilder("x");\nvar b = a.append("y");\nSystem.out.println(a == b);',"true. append возвращает сам изменённый объект."],
  ["int x = 1 << 32;\nSystem.out.println(x);","1. Для int учитываются только пять младших битов расстояния сдвига, здесь это 0."],
  ['var m = new HashMap<String,Integer>();\nm.put("x", null);\nSystem.out.println(m.getOrDefault("x", 5));',"null. Ключ присутствует с явно записанным null."],
  ["System.out.println(Double.NaN == Double.NaN);","false. Числовое сравнение NaN с самим собой ложно."],
  ['System.out.println("a,b,,".split(",").length);',"2. При стандартном limit удаляются завершающие пустые части."],
  ["var xs = new ArrayList<>(List.of(1,2,3));\nxs.subList(1,3).clear();\nSystem.out.println(xs);","[1]. subList — представление исходного списка, и clear меняет его."]
];
const bugs = [
  ["int x;\nSystem.out.println(x);","Локальная переменная не инициализирована. Присвой значение до чтения, например int x = 0."],
  ['String text = null;\nSystem.out.println(text.length());',"NullPointerException. До вызова length проверь text != null."],
  ["int[] a = {1, 2};\nfor (int i=0; i<=a.length; i++)\n    System.out.println(a[i]);","При i == a.length индекс выходит за границы. Используй i < a.length."],
  ["int sum = 5, count = 2;\ndouble average = sum / count; // ждём 2.5","Деление двух int даёт 2. Приведи один операнд к double перед делением."],
  ['int n = Integer.parseInt("3.5");',"NumberFormatException. Для дробного значения используй double n = Double.parseDouble(...)."],
  ['String a = new String("ok");\nif (a == "ok") System.out.println("Да");',"Сравниваются ссылки. Для проверки текста напиши if (\"ok\".equals(a))."],
  ["var xs = List.of(1, 2);\nxs.add(3);","Список неизменяем. Для добавления создай new ArrayList<>(List.of(1, 2))."],
  ["Integer x = null;\nint y = x;","Автоматическая распаковка null вызывает NullPointerException. Выбери запасное значение до распаковки."],
  ['var names = Arrays.asList("a","b");\nnames.remove(0);',"Список фиксированного размера. Создай изменяемую копию через new ArrayList<>(names)."],
  ["var values = List.of(2, 4).stream();\nvalues.count();\nvalues.forEach(System.out::println);","Поток уже потреблён операцией count. Получи новый stream у списка."],
  ["var xs = new ArrayList<Integer>();\nxs.add(7);\nxs.remove(7); // удалить значение 7","Будет выбран индекс 7. Передай Integer.valueOf(7), чтобы удалить значение."],
  ['Object value = "42";\nInteger number = (Integer) value;',"Приведение не разбирает текст. Используй Integer.valueOf((String) value), если формат гарантирован."],
  ["Object lock = new Object();\nlock.notifyAll();","Поток не владеет монитором lock. Вызов должен находиться внутри synchronized(lock)."],
  ["List<Integer> a = new ArrayList<>();\nList<Number> b = a;","Обобщения инвариантны. Для чтения чисел подходит List<? extends Number> b = a."],
  ["var n = new java.math.BigDecimal(0.1); // ровно 0.1","Конструктор сохраняет точное значение двоичного double. Используй BigDecimal.valueOf(0.1) или строку."],
  ["Thread t = new Thread(() -> {});\nt.start();\nt.join();\nt.start();","Повторный start вызовет IllegalThreadStateException даже после join. Для нового запуска создай новый поток."],
  ["var sorted = new TreeSet<String>(Comparator.comparingInt(String::length));\nsorted.add(\"AB\");\nsorted.add(\"CD\"); // ждём 2 элемента","Сравнение по длине даёт ноль. Добавь второй критерий thenComparing(Comparator.naturalOrder())."],
  ["var f = java.util.concurrent.CompletableFuture.supplyAsync(() -> 1);\nvar g = f.thenApply(x -> java.util.concurrent.CompletableFuture.completedFuture(x+1));\nint result = g.join();","Получилось вложенное будущее. Замени thenApply на thenCompose или возвращай из лямбды сразу x+1."]
];
for(const [id,title,items] of [["output","Что выведет код?",snippets],["bugs","Найди ошибку",bugs]]) {
  decks.push({id,title,icon:"code",cards:items.map(([code,answer],i)=>[title,answer,Math.floor(i/6),code])});
}
