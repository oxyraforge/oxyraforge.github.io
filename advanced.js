// Each test pairs standard input with expected standard output.
const advanced = [
  {
    name: "ООП: устройство класса", icon: "box", color: "violet",
    lessons: [
      {
        title: "Атрибуты класса и экземпляра",
        body: "Атрибут в теле класса доступен всем экземплярам. При чтении обычного атрибута Python сначала ищет собственное значение объекта, затем проверяет класс и его родителей.\nПрисваивание через экземпляр создаёт его собственный атрибут. Для общего счётчика изменяй значение через класс. Посмотри, как переопределение языка влияет только на один профиль.",
        example: "class Profile:\n    lang = \"ru\"\n\na, b = Profile(), Profile()\na.lang = \"en\"\nprint(a.lang, b.lang, Profile.lang)",
        output: "en ru ru",
        note: "Изменение общего списка через append увидят все экземпляры. Для личного списка создавай его в __init__.",
        task: "Дано число созданных билетов n ≥ 0. Присвой каждому объекту следующий номер начиная с 1. Выведи список номеров и общий счётчик на новой строке.",
        hint: "Сначала увеличь Ticket.total, затем запомни текущее значение в self.number.",
        answer: "class Ticket:\n    total = 0\n    def __init__(self):\n        Ticket.total += 1\n        self.number = Ticket.total\n\ntickets = [Ticket() for _ in range(int(input()))]\nprint([t.number for t in tickets])\nprint(Ticket.total)",
        starter: "class Ticket:\n    total = 0\n    def __init__(self):\n        ...\n\ntickets = [Ticket() for _ in range(int(input()))]\nprint([t.number for t in tickets])\nprint(Ticket.total)",
        tests: [["3","[1, 2, 3]\n3"],["0","[]\n0"],["1","[1]\n1"]]
      },
      {
        title: "Вычисляемые свойства",
        body: "Декоратор `@property` позволяет читать результат метода как атрибут. Так клиент класса получает привычный доступ через точку, а сам класс контролирует вычисление.\nСвойство удобно для производных данных. При каждом чтении оно вычисляется заново, поэтому при изменении исходных полей не придётся обновлять копию результата.",
        example: "class Price:\n    def __init__(self, value):\n        self.value = value\n    @property\n    def double(self):\n        return self.value * 2\n\nprint(Price(7).double)",
        output: "14",
        note: "Не вызывай свойство со скобками. Если оно возвращает число, Python попытается вызвать это число как функцию.",
        task: "На входе две стороны прямоугольника через пробел. Добавь свойство perimeter. Выведи периметр до и после увеличения ширины на 1.",
        hint: "Вычисляй сумму self.w и self.h внутри свойства.",
        answer: "class Rectangle:\n    def __init__(self, w, h):\n        self.w, self.h = w, h\n    @property\n    def perimeter(self):\n        return 2 * (self.w + self.h)\n\nr = Rectangle(*map(int, input().split()))\nprint(r.perimeter)\nr.w += 1\nprint(r.perimeter)",
        starter: "class Rectangle:\n    def __init__(self, w, h):\n        self.w, self.h = w, h\n    ...\n\nr = Rectangle(*map(int, input().split()))\nprint(r.perimeter)\nr.w += 1\nprint(r.perimeter)",
        tests: [["3 5","16\n18"],["1 1","4\n6"],["7 2","18\n20"]]
      },
      {
        title: "Сеттер и границы значений",
        body: "Декоратор `@имя.setter` связывает присваивание с методом проверки. Значение удобно хранить в отдельном поле с подчёркиванием. Подчёркивание обозначает внутреннюю деталь реализации.\nЕсли вызвать свойство из __init__, одна и та же проверка будет работать и при создании, и при последующих изменениях.",
        example: "class Meter:\n    @property\n    def value(self):\n        return self._value\n    @value.setter\n    def value(self, n):\n        self._value = max(0, n)\n\nm = Meter()\nm.value = -3\nprint(m.value)",
        output: "0",
        note: "Присваивание self.value внутри сеттера value снова вызовет сеттер. Сохраняй данные в self._value.",
        task: "Уровень громкости должен оставаться от 0 до 100. Для каждого числа на входе присвой уровень и выведи результат на отдельной строке. Значения за пределами прижми к ближайшей границе.",
        hint: "Ограничь снизу через max, затем сверху через min.",
        answer: "class Volume:\n    @property\n    def level(self):\n        return self._level\n    @level.setter\n    def level(self, n):\n        self._level = min(100, max(0, n))\n\nv = Volume()\nfor n in map(int, input().split()):\n    v.level = n\n    print(v.level)",
        starter: "class Volume:\n    @property\n    def level(self):\n        return self._level\n    @level.setter\n    def level(self, n):\n        ...\n\nv = Volume()\nfor n in map(int, input().split()):\n    v.level = n\n    print(v.level)",
        tests: [["-8 35 108","0\n35\n100"],["0 100","0\n100"],["78","78"]]
      },
      {
        title: "Альтернативные конструкторы",
        body: "Метод с `@classmethod` получает класс в параметре cls. Его удобно использовать для создания объекта из текста, файла или другого представления.\nВозвращая cls(...), метод создаёт экземпляр именно того класса, через который был вызван. Это позволяет наследникам переиспользовать разбор данных.",
        example: "class Day:\n    def __init__(self, n):\n        self.n = n\n    @classmethod\n    def parse(cls, text):\n        return cls(int(text))\n\nprint(Day.parse(\"09\").n)",
        output: "9",
        note: "Оставь преобразование строки в parse, а правила самого объекта — в инициализаторе.",
        task: "Добавь метод Clock.parse для строки ЧЧ:ММ. Верни объект с числом минут после полуночи. Проверь вызов через дочерний класс.",
        hint: "Раздели строку по двоеточию и вызови cls с количеством минут.",
        answer: "class Clock:\n    def __init__(self, minutes):\n        self.minutes = minutes\n    @classmethod\n    def parse(cls, text):\n        h, m = map(int, text.split(\":\"))\n        return cls(h * 60 + m)\n\nclass Alarm(Clock):\n    pass\n\na = Alarm.parse(input())\nprint(type(a).__name__, a.minutes)",
        starter: "class Clock:\n    def __init__(self, minutes):\n        self.minutes = minutes\n    ...\n\nclass Alarm(Clock):\n    pass\n\na = Alarm.parse(input())\nprint(type(a).__name__, a.minutes)",
        tests: [["01:30","Alarm 90"],["00:00","Alarm 0"],["23:59","Alarm 1439"]]
      },
      {
        title: "Статические методы",
        body: "Метод с `@staticmethod` не получает ни self, ни cls. Его аргументы задаются явно. Он подходит для функции, которая логически принадлежит классу, но не использует его состояние.\nНапример, перед созданием объекта можно проверить формат входной строки. Такую проверку можно вызвать и через класс, и через экземпляр.",
        example: "class Tag:\n    @staticmethod\n    def clean(s):\n        return s.strip().lower()\n\nprint(Tag.clean(\"  PY  \"))",
        output: "py",
        note: "Если метод должен учитывать настройки наследника, используй classmethod. Независимую функцию можно оставить на уровне модуля.",
        task: "Добавь проверку идентификатора. Он должен состоять из двух заглавных латинских букв и трёх цифр ASCII. Выведи True или False.",
        hint: "Проверь длину, isascii, isalpha, isupper и isdigit для нужных частей строки.",
        answer: "class Label:\n    @staticmethod\n    def valid(s):\n        return (len(s) == 5 and s.isascii() and s[:2].isalpha()\n                and s[:2].isupper() and s[2:].isdigit())\n\nprint(Label.valid(input()))",
        starter: "class Label:\n    ...\n\nprint(Label.valid(input()))",
        tests: [["AB123","True"],["ЯБ123","False"],["aB123","False"],["A1123","False"],["XX01","False"]]
      }
    ]
  },
  {
    name: "Модели данных и композиция", icon: "layers", color: "blue",
    lessons: [
      {
        title: "Классы данных с dataclass",
        body: "Декоратор `@dataclass` строит конструктор, сравнение и строку для отладки по аннотированным полям. Значения по умолчанию задаются прямо в объявлении.\nВычисления можно оставить в методах. Так видно, какие данные приходят извне, а какие выводятся из них.",
        example: "from dataclasses import dataclass\n@dataclass\nclass Point:\n    x: int\n    y: int = 0\n\nprint(Point(4))",
        output: "Point(x=4, y=0)",
        note: "Обязательные поля в обычном конструкторе идут перед полями с умолчаниями.",
        task: "Опиши товар с полями price и count. Если количество опущено, оно равно 1. Выведи стоимость покупки по одной строке целых чисел.",
        hint: "Для count укажи тип int и значение по умолчанию.",
        answer: "from dataclasses import dataclass\n@dataclass\nclass Item:\n    price: int\n    count: int = 1\n\nitem = Item(*map(int, input().split()))\nprint(item.price * item.count)",
        starter: "from dataclasses import dataclass\n@dataclass\nclass Item:\n    ...\n\nitem = Item(*map(int, input().split()))\nprint(item.price * item.count)",
        tests: [["40 3","120"],["8","8"],["9 0","0"]]
      },
      {
        title: "Независимые коллекции",
        body: "Функция `field(default_factory=list)` просит dataclass создавать новый список для каждого экземпляра. Подойдёт любая функция без обязательных параметров, возвращающая нужное значение.\nВ примере изменение первой записи никак не влияет на вторую. Такое разделение особенно важно для корзин, журналов и настроек.",
        example: "from dataclasses import dataclass, field\n@dataclass\nclass Log:\n    rows: list = field(default_factory=list)\n\na, b = Log(), Log()\na.rows.append(\"ok\")\nprint(a.rows, b.rows)",
        output: "['ok'] []",
        note: "Передавай саму функцию list без скобок. Результат вызова list() не является фабрикой.",
        task: "Создай независимые множества tags. В первую коллекцию добавь введённые слова через пробел и выведи размеры обеих коллекций.",
        hint: "Передай set как default_factory.",
        answer: "from dataclasses import dataclass, field\n@dataclass\nclass Post:\n    tags: set = field(default_factory=set)\n\na, b = Post(), Post()\na.tags.update(input().split())\nprint(len(a.tags), len(b.tags))",
        starter: "from dataclasses import dataclass, field\n@dataclass\nclass Post:\n    ...\n\na, b = Post(), Post()\na.tags.update(input().split())\nprint(len(a.tags), len(b.tags))",
        tests: [["а а б","2 0"],["python","1 0"],["a b c d","4 0"]]
      },
      {
        title: "Неизменяемые записи",
        body: "Флаг `frozen=True` запрещает обычное присваивание полям после создания. Чтобы обновить данные, создай новую запись функцией `replace`.\nСтарая версия сохраняется, поэтому можно сравнить состояние до и после операции.",
        example: "from dataclasses import dataclass, replace\n@dataclass(frozen=True)\nclass Score:\n    n: int\n\nold = Score(2)\nnew = replace(old, n=5)\nprint(old.n, new.n)",
        output: "2 5",
        note: "Заморозка поверхностная. Содержимое списка внутри записи всё ещё можно изменить.",
        task: "Введены два целых числа, исходный баланс и изменение. Создай обновлённый счёт и выведи оба баланса.",
        hint: "Передай в replace исходный объект и новое значение balance.",
        answer: "from dataclasses import dataclass, replace\n@dataclass(frozen=True)\nclass Account:\n    balance: int\n\nn, delta = map(int, input().split())\nold = Account(n)\nnew = replace(old, balance=old.balance + delta)\nprint(old.balance, new.balance)",
        starter: "from dataclasses import dataclass, replace\n@dataclass(frozen=True)\nclass Account:\n    balance: int\n\nn, delta = map(int, input().split())\nold = Account(n)\nnew = ...\nprint(old.balance, new.balance)",
        tests: [["50 -12","50 38"],["0 8","0 8"],["3 0","3 3"]]
      },
      {
        title: "Композиция объектов",
        body: "При композиции объект хранит другие объекты и поручает им часть работы. Например, заказ хранит список позиций, а каждая позиция сама вычисляет стоимость.\nПравила расчёта одной позиции можно поменять, сохранив интерфейс заказа.",
        example: "class Engine:\n    def start(self):\n        return \"Пуск\"\nclass Car:\n    def __init__(self):\n        self.engine = Engine()\n\nprint(Car().engine.start())",
        output: "Пуск",
        note: "Создавай отдельный объект там, где есть самостоятельная ответственность или поведение.",
        task: "Напиши метод total для заказа. Первая строка содержит число позиций, далее идут пары «цена количество». Сложи стоимости всех позиций.",
        hint: "Используй sum и вызов cost() для каждой позиции.",
        answer: "from dataclasses import dataclass\n@dataclass\nclass Item:\n    price: int\n    qty: int\n    def cost(self):\n        return self.price * self.qty\n\n@dataclass\nclass Order:\n    items: list\n    def total(self):\n        return sum(item.cost() for item in self.items)\n\nrows = [Item(*map(int, input().split())) for _ in range(int(input()))]\nprint(Order(rows).total())",
        starter: "from dataclasses import dataclass\n@dataclass\nclass Item:\n    price: int\n    qty: int\n    def cost(self):\n        return self.price * self.qty\n\n@dataclass\nclass Order:\n    items: list\n    def total(self):\n        ...\n\nrows = [Item(*map(int, input().split())) for _ in range(int(input()))]\nprint(Order(rows).total())",
        tests: [["2\n10 4\n5 3","55"],["0","0"],["1\n20 0","0"]]
      },
      {
        title: "Полиморфизм и абстрактные классы",
        body: "Один вызов может вести себя по-разному в зависимости от объекта. Для обязательного набора методов можно наследовать `ABC` и отметить методы декоратором `@abstractmethod`.\nПока у класса есть нереализованный абстрактный метод, создать его экземпляр нельзя. Клиенту достаточно знать общий интерфейс.",
        example: "from abc import ABC, abstractmethod\nclass Animal(ABC):\n    @abstractmethod\n    def voice(self): ...\nclass Cat(Animal):\n    def voice(self): return \"Мяу\"\n\nprint(Cat().voice())",
        output: "Мяу",
        note: "Многоточие само по себе не делает метод абстрактным. Для этого нужен декоратор.",
        task: "Реализуй два тарифа. Free возвращает 0, Courier — 50 плюс 7 за каждый километр. Введено расстояние. Выведи обе стоимости.",
        hint: "Определи метод cost(self, km) в обоих наследниках.",
        answer: "from abc import ABC, abstractmethod\nclass Rate(ABC):\n    @abstractmethod\n    def cost(self, km): ...\nclass Free(Rate):\n    def cost(self, km): return 0\nclass Courier(Rate):\n    def cost(self, km): return 50 + 7 * km\n\nkm = int(input())\nprint(*(r.cost(km) for r in (Free(), Courier())))",
        starter: "from abc import ABC, abstractmethod\nclass Rate(ABC):\n    @abstractmethod\n    def cost(self, km): ...\nclass Free(Rate):\n    ...\nclass Courier(Rate):\n    ...\n\nkm = int(input())\nprint(*(r.cost(km) for r in (Free(), Courier())))",
        tests: [["3","0 71"],["0","0 50"],["10","0 120"]]
      }
    ]
  },
  {
    name: "Специальные методы Python", icon: "code", color: "mint",
    lessons: [
      {
        title: "Строки для отладки с __repr__",
        body: "Функция repr и вставка `!r` в f-строке используют метод __repr__. В нём полезно показывать имя класса и значения, позволяющие различить экземпляры.\nСписки тоже используют repr для своих элементов. Обрати внимание на кавычки вокруг строки.",
        example: "class Tag:\n    def __repr__(self):\n        return f\"Tag({'py'!r})\"\nprint([Tag()])",
        output: "[Tag('py')]",
        note: "Избегай вывода секретных полей, ведь repr может попасть в журнал ошибок.",
        task: "Выведи представление метки в формате Tag('текст'). Используй repr для корректной обработки кавычек.",
        hint: "Помести self.text с модификатором !r внутрь f-строки.",
        answer: "class Tag:\n    def __init__(self, text): self.text = text\n    def __repr__(self):\n        return f\"Tag({self.text!r})\"\n\nprint(repr(Tag(input())))",
        starter: "class Tag:\n    def __init__(self, text): self.text = text\n    def __repr__(self):\n        ...\n\nprint(repr(Tag(input())))",
        tests: [["дом","Tag('дом')"],["a b","Tag('a b')"],["it's","Tag(\"it's\")"]]
      },
      {
        title: "Длина и проверка истинности",
        body: "Вызов len использует `__len__`. Метод должен вернуть неотрицательное целое число.\nЕсли __bool__ отсутствует, проверка bool опирается на длину. Пустая коллекция с длиной ноль считается ложной.",
        example: "class Empty:\n    def __len__(self): return 0\nprint(len(Empty()), bool(Empty()))",
        output: "0 False",
        note: "Явный метод __bool__ имеет приоритет над __len__.",
        task: "Введи строку слов. Создай коллекцию, длина которой равна числу разных слов. Выведи длину и логическое значение.",
        hint: "Создай множество из self.words и верни его длину.",
        answer: "class Vocabulary:\n    def __init__(self, words): self.words = words\n    def __len__(self):\n        return len(set(self.words))\n\nv = Vocabulary(input().split())\nprint(len(v), bool(v))",
        starter: "class Vocabulary:\n    def __init__(self, words): self.words = words\n    def __len__(self):\n        ...\n\nv = Vocabulary(input().split())\nprint(len(v), bool(v))",
        tests: [["кот кот кит","2 True"],["   ","0 False"],["A a","2 True"]]
      },
      {
        title: "Индексы и срезы с __getitem__",
        body: "При записи `obj[key]` Python передаёт ключ в __getitem__. Ключом бывает число, строка или объект slice.\nДелегируя доступ встроенной последовательности, можно сразу поддержать отрицательные индексы и срезы.",
        example: "class Word:\n    def __getitem__(self, key):\n        return \"Python\"[key]\nprint(Word()[1:4])",
        output: "yth",
        note: "Последовательность должна выдавать IndexError при недопустимом целочисленном индексе.",
        task: "Реализуй чтение строки в обратном порядке. Выведи первый символ развёрнутой строки и первые три символа через пробел. Строка непустая.",
        hint: "Сначала разверни self.text, затем примени переданный key.",
        answer: "class Mirror:\n    def __init__(self, s): self.text = s\n    def __getitem__(self, key):\n        return self.text[::-1][key]\n\nm = Mirror(input())\nprint(m[0], m[:3])",
        starter: "class Mirror:\n    def __init__(self, s): self.text = s\n    def __getitem__(self, key):\n        ...\n\nm = Mirror(input())\nprint(m[0], m[:3])",
        tests: [["Python","n noh"],["я","я я"],["тест","т тсе"]]
      },
      {
        title: "Сложение объектов",
        body: "Оператор + сначала обращается к методу `__add__` левого операнда в обычном случае двух объектов одного класса. Результатом может быть новый экземпляр.\nДля неподдерживаемой пары верни NotImplemented. Тогда Python сможет попробовать отражённое сложение правого операнда.",
        example: "class Step:\n    def __add__(self, other):\n        return 1 + other\nprint(Step() + 4)",
        output: "5",
        note: "NotImplemented — специальное значение. Его возвращают, а исключение NotImplementedError выбрасывают.",
        task: "Сложи два двумерных вектора. Координаты каждого заданы отдельной строкой через пробел. Выведи координаты суммы.",
        hint: "Верни Vector с суммой соответствующих полей.",
        answer: "from dataclasses import dataclass\n@dataclass\nclass Vector:\n    x: int\n    y: int\n    def __add__(self, other):\n        if not isinstance(other, Vector): return NotImplemented\n        return Vector(self.x + other.x, self.y + other.y)\n\na, b = [Vector(*map(int, input().split())) for _ in range(2)]\nc = a + b\nprint(c.x, c.y)",
        starter: "from dataclasses import dataclass\n@dataclass\nclass Vector:\n    x: int\n    y: int\n    def __add__(self, other):\n        if not isinstance(other, Vector): return NotImplemented\n        ...\n\na, b = [Vector(*map(int, input().split())) for _ in range(2)]\nc = a + b\nprint(c.x, c.y)",
        tests: [["1 2\n3 4","4 6"],["-1 0\n1 5","0 5"],["0 0\n0 0","0 0"]]
      },
      {
        title: "Вызываемые объекты",
        body: "Метод `__call__` позволяет вызвать экземпляр как функцию. Настройки и состояние между вызовами можно хранить в атрибутах.\nТакой объект подходит для накопителя, который одновременно выполняет вычисление и помнит прошлые результаты.",
        example: "class Twice:\n    def __call__(self, x): return 2*x\ndouble = Twice()\nprint(double(7))",
        output: "14",
        note: "Вызов класса создаёт экземпляр, а вызов экземпляра использует __call__.",
        task: "Создай накопитель. На вход поданы целые через пробел. После каждого вызова выводи сумму всех чисел, принятых до этого момента включительно.",
        hint: "Увеличь self.value на x и верни обновлённое поле.",
        answer: "class RunningTotal:\n    def __init__(self): self.value = 0\n    def __call__(self, x):\n        self.value += x\n        return self.value\n\ntotal = RunningTotal()\nprint(*(total(x) for x in map(int, input().split())))",
        starter: "class RunningTotal:\n    def __init__(self): self.value = 0\n    def __call__(self, x):\n        ...\n\ntotal = RunningTotal()\nprint(*(total(x) for x in map(int, input().split())))",
        tests: [["3 2 -1","3 5 4"],["0 7","0 7"],["-3","-3"]]
      }
    ]
  },
  {
    name: "Замыкания и декораторы", icon: "branch", color: "orange",
    lessons: [
      {
        title: "Функция как аргумент",
        body: "Функцию можно передать как значение. Получатель решает, когда и с какими аргументами её вызвать.\nТак можно отделить обход данных от операции над элементом. В примере функция apply не знает, как именно устроена переданная операция.",
        example: "def apply(f, x): return f(x)\nprint(apply(abs, -7))",
        output: "7",
        note: "Для передачи функции используй её имя без скобок.",
        task: "Напиши функцию twice. Примени переданную функцию дважды к целому числу. В примере задания каждое применение прибавляет 3.",
        hint: "Результат внутреннего вызова f передай во внешний вызов f.",
        answer: "def twice(f, x):\n    return f(f(x))\n\nprint(twice(lambda n: n + 3, int(input())))",
        starter: "def twice(f, x):\n    ...\n\nprint(twice(lambda n: n + 3, int(input())))",
        tests: [["5","11"],["-6","0"],["0","6"]]
      },
      {
        title: "Замыкание",
        body: "Вложенная функция помнит переменные внешней функции даже после завершения внешнего вызова. Такую связку называют замыканием.\nКаждый вызов фабрики может создать отдельное окружение со своими настройками.",
        example: "def multiply(k):\n    def apply(x): return k * x\n    return apply\ntriple = multiply(3)\nprint(triple(4))",
        output: "12",
        note: "Замыкание обращается к переменной при вызове. При создании функций в цикле это может привести к общему последнему значению.",
        task: "Введены два целых числа, порог и значение. Создай функцию, возвращающую True, если число строго больше запомненного порога.",
        hint: "Верни вложенную функцию, использующую limit.",
        answer: "def above(limit):\n    def check(x): return x > limit\n    return check\n\nn, x = map(int, input().split())\nprint(above(n)(x))",
        starter: "def above(limit):\n    ...\n\nn, x = map(int, input().split())\nprint(above(n)(x))",
        tests: [["5 6","True"],["4 4","False"],["0 -3","False"]]
      },
      {
        title: "Состояние и nonlocal",
        body: "Чтобы присвоить значение переменной из ближайшей подходящей внешней функции, объяви её через `nonlocal`. Без этого присваивание создаст локальное имя.\nЧтение внешнего значения без присваивания такого объявления не требует.",
        example: "def counter():\n    n = 0\n    def step():\n        nonlocal n\n        n += 1\n        return n\n    return step\nc = counter()\nprint(c(), c())",
        output: "1 2",
        note: "Nonlocal требует существующей переменной в одной из охватывающих функций.",
        task: "Введены начальное значение и шаг. Верни функцию, которая сначала добавляет шаг, затем отдаёт новое значение. Выведи три последовательных результата.",
        hint: "Объяви nonlocal start до изменения start.",
        answer: "def make(start, delta):\n    def step():\n        nonlocal start\n        start += delta\n        return start\n    return step\n\nc = make(*map(int, input().split()))\nprint(c(), c(), c())",
        starter: "def make(start, delta):\n    def step():\n        ...\n    return step\n\nc = make(*map(int, input().split()))\nprint(c(), c(), c())",
        tests: [["10 2","12 14 16"],["4 -2","2 0 -2"],["0 0","0 0 0"]]
      },
      {
        title: "Декоратор и wraps",
        body: "Запись `@decorate` над функцией f по смыслу заменяет её результатом decorate(f). Обёртка может менять аргументы или результат.\nПередавай позиционные и именованные аргументы через *args и **kwargs. Декоратор functools.wraps сохраняет имя исходной функции и документацию.",
        example: "from functools import wraps\ndef loud(fn):\n    @wraps(fn)\n    def wrapped(*a, **kw): return fn(*a, **kw).upper()\n    return wrapped\n@loud\ndef word(): return \"да\"\nprint(word(), word.__name__)",
        output: "ДА word",
        note: "Не забудь вернуть и результат вызова из обёртки, и саму обёртку из декоратора.",
        task: "Оформи результат функции в квадратные скобки и сохрани её имя. Вводится строка. Выведи имя функции и преобразованный результат.",
        hint: "Вызови fn со всеми аргументами внутри обёртки и используй wraps(fn).",
        answer: "from functools import wraps\ndef boxed(fn):\n    @wraps(fn)\n    def wrapper(*args, **kwargs):\n        return \"[\" + fn(*args, **kwargs) + \"]\"\n    return wrapper\n\n@boxed\ndef label(text): return text.strip()\nprint(label.__name__, label(text=input()))",
        starter: "from functools import wraps\ndef boxed(fn):\n    ...\n\n@boxed\ndef label(text): return text.strip()\nprint(label.__name__, label(text=input()))",
        tests: [["  лето  ","label [лето]"],["A B","label [A B]"],["123","label [123]"]]
      },
      {
        title: "Кэширование результатов",
        body: "Декоратор `functools.cache` запоминает результат по набору аргументов. При повторном запросе тело функции пропускается. Для рекурсии с повторяющимися подзадачами это сокращает объём вычислений.\nФункция должна зависеть только от аргументов, а аргументы должны быть хешируемыми. Для ограничения размера есть lru_cache.",
        example: "from functools import cache\n@cache\ndef sq(n): return n*n\nprint(sq(4), sq(4), sq.cache_info().hits)",
        output: "16 16 1",
        note: "Кэш удерживает результаты в памяти. При изменении исходных данных может понадобиться cache_clear().",
        task: "Лестница состоит из n ступеней от 0 до 40. За ход можно подняться на 1 или 2 ступени. Посчитай число способов дойти до верха. Для нуля один способ.",
        hint: "Для n меньше 2 верни 1. В остальных случаях сложи варианты с двумя возможными последними шагами.",
        answer: "from functools import cache\n@cache\ndef ways(n):\n    if n < 2: return 1\n    return ways(n - 1) + ways(n - 2)\n\nprint(ways(int(input())))",
        starter: "from functools import cache\n@cache\ndef ways(n):\n    ...\n\nprint(ways(int(input())))",
        tests: [["4","5"],["0","1"],["10","89"],["30","1346269"]]
      }
    ]
  },
  {
    name: "Итераторы и управление ресурсами", icon: "repeat", color: "mint",
    lessons: [
      {
        title: "Протокол итератора",
        body: "Функция iter получает итератор, а next запрашивает очередное значение. После исчерпания итератора next вызывает StopIteration или возвращает запасной аргумент.\nНесколько вызовов iter для списка дают независимые обходы. Вызов iter для самого итератора обычно возвращает его же.",
        example: "it = iter([7])\nprint(next(it), next(it, \"конец\"))",
        output: "7 конец",
        note: "Если пустая строка является допустимым значением, выбери другой маркер окончания.",
        task: "Прочитай слова через пробел и выведи первые три. Вместо каждого отсутствующего слова выведи дефис.",
        hint: "Выполни три вызова next с одним итератором и запасным значением.",
        answer: "it = iter(input().split())\nfor _ in range(3):\n    print(next(it, \"-\"))",
        starter: "it = iter(input().split())\nfor _ in range(3):\n    ...",
        tests: [["один два","один\nдва\n-"],["a b c d","a\nb\nc"],["кот","кот\n-\n-"]]
      },
      {
        title: "Собственный __iter__",
        body: "Метод __iter__ задаёт поведение объекта в for, list и распаковке. Если внутри есть yield, вызов метода создаёт генератор.\nЛокальная переменная внутри метода позволяет начинать каждый новый обход с исходной позиции.",
        example: "class Pair:\n    def __iter__(self):\n        yield \"A\"\n        yield \"B\"\nprint(*Pair())",
        output: "A B",
        note: "Каждый вызов __iter__ должен возвращать итератор. Обычный список сам по себе им не является.",
        task: "Создай объект обратного отсчёта от n ≥ 1 до 1. Выведи значения, затем сумму при повторном обходе.",
        hint: "Не изменяй self.n при обходе. Используй range с шагом -1.",
        answer: "class Countdown:\n    def __init__(self, n): self.n = n\n    def __iter__(self):\n        for i in range(self.n, 0, -1):\n            yield i\n\nc = Countdown(int(input()))\nprint(*c)\nprint(sum(c))",
        starter: "class Countdown:\n    def __init__(self, n): self.n = n\n    def __iter__(self):\n        ...\n\nc = Countdown(int(input()))\nprint(*c)\nprint(sum(c))",
        tests: [["3","3 2 1\n6"],["1","1\n1"],["4","4 3 2 1\n10"]]
      },
      {
        title: "Делегирование через yield from",
        body: "Инструкция `yield from` передаёт потребителю элементы вложенного итерируемого объекта. Она заменяет цикл, который только выдаёт очередной элемент.\nТак можно выровнять поток групп на один уровень без промежуточного списка.",
        example: "def stream():\n    yield from [1, 2]\n    yield from range(3, 5)\nprint(*stream())",
        output: "1 2 3 4",
        note: "Строка тоже итерируема. Yield from для строки выдаст отдельные символы.",
        task: "Даны две строки слов. Напиши генератор, который выдаёт слова сначала из первой, затем из второй. Сохрани порядок и повторы.",
        hint: "Пройдись по группам и делегируй выдачу каждой группы.",
        answer: "def flatten(groups):\n    for group in groups:\n        yield from group\n\nprint(*flatten([input().split(), input().split()]))",
        starter: "def flatten(groups):\n    ...\n\nprint(*flatten([input().split(), input().split()]))",
        tests: [["раз два\nтри","раз два три"],["1 1\n2 1","1 1 2 1"],["a\nb","a b"]]
      },
      {
        title: "Ленивые операции itertools",
        body: "Функция count создаёт бесконечную последовательность с заданным шагом. Функция islice позволяет взять ограниченную часть любого итератора.\nРезультаты вычисляются по мере запроса. Для суммы первых элементов не нужно создавать весь ряд.",
        example: "from itertools import count, islice\nprint(list(islice(count(1, 2), 4)))",
        output: "[1, 3, 5, 7]",
        note: "Не передавай бесконечный итератор напрямую в list. Сначала ограничь число элементов.",
        task: "На входе начало, шаг и число элементов n ≥ 0. Вычисли сумму первых n членов прогрессии.",
        hint: "Передай count(start, step) и n в islice.",
        answer: "from itertools import count, islice\nstart, step, n = map(int, input().split())\nprint(sum(islice(count(start, step), n)))",
        starter: "from itertools import count, islice\nstart, step, n = map(int, input().split())\nprint(...)",
        tests: [["1 2 5","25"],["7 -1 3","18"],["2 5 0","0"]]
      },
      {
        title: "Свой менеджер контекста",
        body: "Декоратор `contextmanager` превращает генератор с одной точкой yield в менеджер для with. Код до yield подготавливает ресурс, значение yield попадает в переменную после as.\nОсвобождение помести в finally. Тогда оно выполнится и при исключении в теле with.",
        example: "from contextlib import contextmanager\n@contextmanager\ndef scope():\n    try:\n        yield 7\n    finally:\n        print(\"выход\")\nwith scope() as n: print(n)",
        output: "7\nвыход",
        note: "Если перехватить исключение внутри генератора и не выбросить его снова, оно может быть подавлено.",
        task: "Временно добавь введённое слово в конец списка на время блока with. Удали его при выходе, даже если внутри возникла ошибка.",
        hint: "После append оберни yield в try и вызови pop в finally.",
        answer: "from contextlib import contextmanager\n@contextmanager\ndef temporary(items, value):\n    items.append(value)\n    try:\n        yield\n    finally:\n        items.pop()\n\na = [\"base\"]\ntry:\n    with temporary(a, input()):\n        print(*a)\n        raise ValueError\nexcept ValueError:\n    print(*a)",
        starter: "from contextlib import contextmanager\n@contextmanager\ndef temporary(items, value):\n    ...\n\na = [\"base\"]\ntry:\n    with temporary(a, input()):\n        print(*a)\n        raise ValueError\nexcept ValueError:\n    print(*a)",
        tests: [["новое","base новое\nbase"],["x","base x\nbase"],["base","base base\nbase"]]
      }
    ]
  },
  {
    name: "Аннотации типов и контракты", icon: "text", color: "pink",
    lessons: [
      {
        title: "Типы параметров и результата",
        body: "После имени параметра можно указать ожидаемый тип, а после стрелки — тип результата. Аннотация документирует намерение и помогает редакторам замечать несовместимые вызовы.\nPython по умолчанию не проверяет аннотации в момент вызова. Валидацию внешних данных по-прежнему нужно делать явно.",
        example: "def double(x: int) -> int:\n    return x * 2\nprint(double(4))\nprint(double(\"а\"))",
        output: "8\nаа",
        note: "Статический анализатор предупредит о строковом аргументе в примере, но сам интерпретатор выполнит умножение.",
        task: "Определи функцию длины строки с параметром text типа str и результатом int. Программа проверит аннотации и вычисление.",
        hint: "В определении используй text: str и стрелку перед int.",
        answer: "def size(text: str) -> int:\n    return len(text)\n\nprint(size.__annotations__[\"text\"].__name__, size.__annotations__[\"return\"].__name__)\nprint(size(input()))",
        starter: "...\n\nprint(size.__annotations__[\"text\"].__name__, size.__annotations__[\"return\"].__name__)\nprint(size(input()))",
        tests: [["Python","str int\n6"],["кот","str int\n3"],["a b","str int\n3"]]
      },
      {
        title: "Коллекции со значениями разных типов",
        body: "В записи `dict[str, int]` первый аргумент описывает ключи, второй — значения. Фиксированный кортеж может содержать значения разных типов, например `tuple[str, int]`.\nАннотации можно вкладывать друг в друга. Читай сложный тип от внешнего контейнера к его элементам.",
        example: "def first(rows: list[tuple[str, int]]) -> str:\n    return rows[0][0]\nprint(first([(\"Лев\", 5)]))",
        output: "Лев",
        note: "Для произвольного числа целых в кортеже используют tuple[int, ...].",
        task: "Первая строка содержит n пар. На следующих n строках по имени и числу очков. Верни словарь с суммами по именам. Выведи пары в порядке появления.",
        hint: "Пройдись по списку кортежей и увеличивай значение через get.",
        answer: "def totals(rows: list[tuple[str, int]]) -> dict[str, int]:\n    result = {}\n    for name, value in rows:\n        result[name] = result.get(name, 0) + value\n    return result\n\nrows = []\nfor _ in range(int(input())):\n    name, n = input().split()\n    rows.append((name, int(n)))\nprint(totals(rows))",
        starter: "def totals(rows: list[tuple[str, int]]) -> dict[str, int]:\n    ...\n\nrows = []\nfor _ in range(int(input())):\n    name, n = input().split()\n    rows.append((name, int(n)))\nprint(totals(rows))",
        tests: [["3\nB 4\nA 7\nB 8","{'B': 12, 'A': 7}"],["0","{}"],["1\nКит 1","{'Кит': 1}"]]
      },
      {
        title: "Объединения и None",
        body: "Тип `int | None` означает, что результатом может быть целое число или None. Это полезно, когда значение может отсутствовать и ноль является корректным ответом.\nПроверка is None сужает набор возможных типов. После неё с числом можно работать без неоднозначности.",
        example: "def show(x: int | None) -> str:\n    return \"нет\" if x is None else str(x)\nprint(show(0), show(None))",
        output: "0 нет",
        note: "Проверка if not x срабатывает и на ноль, и на None.",
        task: "Верни индекс первого отрицательного числа из строки целых или None. Выведи индекс либо «нет».",
        hint: "В цикле используй enumerate. Верни None после полного обхода.",
        answer: "def find(a: list[int]) -> int | None:\n    for i, n in enumerate(a):\n        if n < 0: return i\n    return None\n\ni = find(list(map(int, input().split())))\nprint(\"нет\" if i is None else i)",
        starter: "def find(a: list[int]) -> int | None:\n    ...\n\ni = find(list(map(int, input().split())))\nprint(\"нет\" if i is None else i)",
        tests: [["-1 0","0"],["0 3 -2","2"],["1 2","нет"]]
      },
      {
        title: "Обобщённые функции",
        body: "Переменная типа `TypeVar` обозначает связь между типами. Если параметр имеет тип list[T], а результат T, анализатор может вывести тип элемента из переданного списка.\nОбобщение позволяет описать общий алгоритм и сохранить точность типа результата для разных вызовов.",
        example: "from typing import TypeVar\nT = TypeVar(\"T\")\ndef last(items: list[T]) -> T:\n    return items[-1]\nprint(last([\"а\", \"б\"]), last([2, 4]))",
        output: "б 4",
        note: "Аннотация list[T] ничего не гарантирует о длине. Для пустого списка нужен отдельный случай или явно заданное условие.",
        task: "Верни первый элемент списка, а если он пуст, верни запасное значение того же типа. Проверь функцию на словах и целых числах из двух строк.",
        hint: "Используй условное выражение с проверкой самого списка.",
        answer: "from typing import TypeVar\nT = TypeVar(\"T\")\ndef first(items: list[T], default: T) -> T:\n    return items[0] if items else default\n\nprint(first(input().split(), \"-\"))\nprint(first(list(map(int, input().split())), 0))",
        starter: "from typing import TypeVar\nT = TypeVar(\"T\")\ndef first(items: list[T], default: T) -> T:\n    ...\n\nprint(first(input().split(), \"-\"))\nprint(first(list(map(int, input().split())), 0))",
        tests: [["дом лес\n2 3","дом\n2"],["\n7","-\n7"],["x\n ","x\n0"]]
      },
      {
        title: "Структурные типы с Protocol",
        body: "Протокол описывает операции, необходимые клиенту. Любой класс с подходящими методами удовлетворяет такому контракту без явного наследования от протокола.\nЭто удобно, когда разные компоненты реализованы независимо. Анализатор сверяет сигнатуры методов и типы возвращаемых значений.",
        example: "from typing import Protocol\nclass Named(Protocol):\n    def name(self) -> str: ...\nclass Robot:\n    def name(self): return \"R2\"\ndef greet(x: Named): print(x.name())\ngreet(Robot())",
        output: "R2",
        note: "Совпадение имени метода не гарантирует правильного поведения. Для проверки результата нужны тесты.",
        task: "Реализуй метод cost() для упаковки из трёх единиц товара. Функция report принимает любой объект с контрактом Priced. Вводится цена за единицу.",
        hint: "Используй self.unit и верни целое число.",
        answer: "from typing import Protocol\nclass Priced(Protocol):\n    def cost(self) -> int: ...\nclass Pack:\n    def __init__(self, unit): self.unit = unit\n    def cost(self) -> int:\n        return self.unit * 3\n\ndef report(item: Priced): print(item.cost())\nreport(Pack(int(input())))",
        starter: "from typing import Protocol\nclass Priced(Protocol):\n    def cost(self) -> int: ...\nclass Pack:\n    def __init__(self, unit): self.unit = unit\n    ...\n\ndef report(item: Priced): print(item.cost())\nreport(Pack(int(input())))",
        tests: [["10","30"],["0","0"],["7","21"]]
      }
    ]
  },
  {
    name: "Структуры данных и поиск", icon: "list", color: "blue",
    lessons: [
      {
        title: "Подсчёт с Counter",
        body: "Counter создаёт словарь частот из любого итерируемого объекта. Обращение по отсутствующему ключу возвращает 0.\nМетод most_common(k) выдаёт до k пар по убыванию частоты. При равенстве сохраняется порядок первого появления.",
        example: "from collections import Counter\nc = Counter(\"какао\")\nprint(c.most_common(2), c[\"я\"])",
        output: "[('к', 2), ('а', 2)] 0",
        note: "При передаче строки считаются символы. Чтобы считать слова, сначала вызови split.",
        task: "Выведи два самых частых слова непустой строки с их частотами, каждое на новой строке. При равенстве сохраняй порядок появления.",
        hint: "Обойди результат most_common(2), распаковывая пары.",
        answer: "from collections import Counter\ncounts = Counter(input().split())\nfor word, n in counts.most_common(2):\n    print(word, n)",
        starter: "from collections import Counter\ncounts = Counter(input().split())\n...",
        tests: [["б а а б в","б 2\nа 2"],["кот кот","кот 2"],["x y z y","y 2\nx 1"]]
      },
      {
        title: "Двусторонняя очередь deque",
        body: "В очереди FIFO первым обслуживается самый ранний элемент. В deque операции append и popleft на концах выполняются за постоянное время. У списка удаление первого элемента требует сдвига остальных.\nПараметр maxlen ограничивает длину очереди. При переполнении старые элементы автоматически вытесняются с противоположного конца.",
        example: "from collections import deque\nq = deque(maxlen=2)\nq.extend([3, 5, 7])\nprint(q.popleft(), list(q))",
        output: "5 [7]",
        note: "Перед popleft у очереди без элементов проверь её длину, иначе возникнет IndexError.",
        task: "Введены размер окна k ≥ 1 и на второй строке поток целых чисел. Выведи сумму последних k элементов, даже если чисел меньше k.",
        hint: "Добавляй числа в deque с maxlen=k.",
        answer: "from collections import deque\nk = int(input())\nwindow = deque(maxlen=k)\nfor n in map(int, input().split()):\n    window.append(n)\nprint(sum(window))",
        starter: "from collections import deque\nk = int(input())\n...\nprint(sum(window))",
        tests: [["2\n1 5 4","9"],["10\n2 3","5"],["1\n1 -8","-8"]]
      },
      {
        title: "Приоритетная очередь heapq",
        body: "Минимальная куча хранит наименьший элемент на позиции 0. Преобразование heapify перестраивает список на месте. Метод heappop забирает минимум и восстанавливает свойство кучи.\nДобавление и извлечение занимают логарифмическое время. Куча полезна для расписания с постоянным появлением новых дел.",
        example: "import heapq\na = [8, 1, 3]\nheapq.heapify(a)\nheapq.heappush(a, 2)\nprint(heapq.heappop(a), a[0])",
        output: "1 2",
        note: "Куча не гарантирует, что весь список отсортирован. Для следующего минимума снова используй heappop.",
        task: "Дан список как минимум из двух длительностей. Объедини два самых коротких дела в одно с суммарной длительностью. Выведи новый минимум.",
        hint: "Извлеки два минимума, затем добавь их сумму обратно в кучу.",
        answer: "import heapq\nq = list(map(int, input().split()))\nheapq.heapify(q)\na = heapq.heappop(q)\nb = heapq.heappop(q)\nheapq.heappush(q, a+b)\nprint(q[0])",
        starter: "import heapq\nq = list(map(int, input().split()))\nheapq.heapify(q)\n...\nprint(q[0])",
        tests: [["8 1 4 2","3"],["3 3 4","4"],["6 7","13"]]
      },
      {
        title: "Двоичный поиск с bisect",
        body: "Для отсортированной последовательности bisect_left находит позицию перед равными элементами, а bisect_right — сразу за ними. В обоих случаях достаточно логарифмического числа сравнений.\nРазность этих позиций равна количеству вхождений. При отсутствии значения границы совпадут.",
        example: "from bisect import bisect_left, bisect_right\na = [2, 4, 4, 7]\nprint(bisect_left(a, 4), bisect_right(a, 4))",
        output: "1 3",
        note: "Модуль не проверяет сортировку. На неупорядоченных данных результат не гарантирован.",
        task: "Даны неубывающая последовательность целых и на второй строке границы L и R, где L ≤ R. Посчитай элементы внутри отрезка, включая его концы.",
        hint: "Из правой границы для R вычти левую границу для L.",
        answer: "from bisect import bisect_left, bisect_right\na = list(map(int, input().split()))\nlo, hi = map(int, input().split())\nprint(bisect_right(a, hi) - bisect_left(a, lo))",
        starter: "from bisect import bisect_left, bisect_right\na = list(map(int, input().split()))\nlo, hi = map(int, input().split())\nprint(...)",
        tests: [["1 2 2 3 5\n2 3","3"],["1 1 4\n1 1","2"],["1 2\n4 8","0"]]
      },
      {
        title: "Поиск в ширину",
        body: "В невзвешенном графе поиск в ширину посещает вершины по увеличению расстояния от старта. Начни с очереди из одной вершины и добавляй ещё не посещённых соседей в конец.\nЗаписывай расстояние при добавлении вершины в очередь. Это исключает повторный обход и зацикливание на обратных рёбрах.",
        example: "from collections import deque\nq = deque([\"A\"])\ndist = {\"A\": 0}\nv = q.popleft()\ndist[\"B\"] = dist[v] + 1\nprint(dist[\"B\"])",
        output: "1",
        note: "Для графов с разной стоимостью рёбер кратчайший путь по числу шагов может оказаться дороже.",
        task: "В редакторе задан граф. Введи имена начала и конца через пробел. Найди минимальное число переходов или выведи -1, если пути нет.",
        hint: "Для каждого нового соседа u запоминай dist[v]+1 и помещай u в очередь.",
        answer: "from collections import deque\ngraph = {\"A\":\"BC\", \"B\":\"AD\", \"C\":\"AD\", \"D\":\"BC\", \"E\":\"\"}\nstart, goal = input().split()\nq = deque([start])\ndist = {start: 0}\nwhile q:\n    v = q.popleft()\n    for u in graph[v]:\n        if u not in dist:\n            dist[u] = dist[v] + 1\n            q.append(u)\nprint(dist.get(goal, -1))",
        starter: "from collections import deque\ngraph = {\"A\":\"BC\", \"B\":\"AD\", \"C\":\"AD\", \"D\":\"BC\", \"E\":\"\"}\nstart, goal = input().split()\nq = deque([start])\ndist = {start: 0}\nwhile q:\n    v = q.popleft()\n    ...\nprint(dist.get(goal, -1))",
        tests: [["A D","2"],["A B","1"],["E A","-1"],["B B","0"]]
      }
    ]
  },
  {
    name: "Корутины и цикл событий", icon: "spark", color: "violet",
    lessons: [
      {
        title: "Первая корутина: async def и await",
        body: "Функция, объявленная через `async def` без yield, при вызове создаёт объект корутины. Тело начнёт выполняться, когда корутину начнут ожидать через await или запланируют как задачу.\nПопробуй предсказать порядок вывода. Строка «Создана» появится раньше сообщения из тела функции. Выражение await вернёт значение из return.",
        example: "async def greet():\n    print(\"Внутри\")\n    return \"Готово\"\n\njob = greet()\nprint(\"Создана\")\nprint(await job)",
        output: "Создана\nВнутри\nГотово",
        note: "В PyStep уже запущен цикл событий, поэтому await доступен на верхнем уровне. В обычном файле Python оберни асинхронный код в async def main() и вызови asyncio.run(main()).",
        task: "Прочитай имя. Напиши корутину welcome, которая возвращает приветствие «Привет, имя!». Получи результат через await и выведи его.",
        hint: "После async def используй обычный return. Вызови welcome(name) внутри выражения await.",
        answer: "name = input()\nasync def welcome(name):\n    return f\"Привет, {name}!\"\n\nprint(await welcome(name))",
        starter: "name = input()\n...\n\nprint(...)",
        tests: [["Лена","Привет, Лена!"],["Макс","Привет, Макс!"],["Python","Привет, Python!"]]
      },
      {
        title: "Точки приостановки",
        body: "Цикл событий по очереди передаёт управление готовым задачам. Если корутина ожидает незавершённую операцию, цикл может заняться другой работой.\nВызов `await asyncio.sleep(0)` добровольно уступает управление. Обычная функция с долгим вычислением удерживает поток, даже если вызывается из async def.",
        example: "import asyncio\nasync def step():\n    print(\"до\")\n    await asyncio.sleep(0)\n    print(\"после\")\nawait step()",
        output: "до\nпосле",
        note: "Внутри асинхронного кода time.sleep блокирует поток. Для ожидания таймера используй asyncio.sleep.",
        task: "Дано число n от 1 до 5. Выведи числа от 1 до n, каждое на своей строке. После каждого числа уступи управление циклу событий.",
        hint: "Помести await asyncio.sleep(0) в тело цикла после print.",
        answer: "import asyncio\nasync def count(n):\n    for i in range(1, n + 1):\n        print(i)\n        await asyncio.sleep(0)\n\nawait count(int(input()))",
        starter: "import asyncio\nasync def count(n):\n    ...\n\nawait count(int(input()))",
        tests: [["3","1\n2\n3"],["1","1"],["4","1\n2\n3\n4"]]
      },
      {
        title: "Последовательные операции",
        body: "Если результат второго шага зависит от первого, ожидай их по очереди. В выражении `value = await load()` присваивание произойдёт лишь после завершения load.\nПока первый шаг ждёт, другие запланированные задачи могут работать. Следующая строка текущей корутины ещё не выполняется.",
        example: "async def load(): return \" 7 \"\nasync def parse(text): return int(text)\nraw = await load()\nprint(await parse(raw) + 1)",
        output: "8",
        note: "Один и тот же объект корутины нельзя успешно ожидать повторно после завершения. Для повторного запуска снова вызови функцию.",
        task: "Введена строка с целым числом. Прогони её через асинхронные parse и square в правильном порядке. Выведи квадрат числа.",
        hint: "Ожидай parse(text), затем передай полученное число в square.",
        answer: "async def parse(s): return int(s.strip())\nasync def square(n): return n*n\ntext = input()\nn = await parse(text)\nprint(await square(n))",
        starter: "async def parse(s): return int(s.strip())\nasync def square(n): return n*n\ntext = input()\n...",
        tests: [[" -5 ","25"],["0","0"],["12","144"]]
      },
      {
        title: "Конкурентный запуск с gather",
        body: "Функция `asyncio.gather` планирует несколько независимых корутин и возвращает объект ожидания. После await ты получишь список результатов в порядке переданных аргументов.\nОперации могут завершиться в другом порядке. Это помогает совмещать ожидания, но не ускоряет тяжёлые вычисления в одном потоке.",
        example: "import asyncio\nasync def fetch(n):\n    await asyncio.sleep(0)\n    return n + 1\nprint(await asyncio.gather(fetch(4), fetch(1)))",
        output: "[5, 2]",
        note: "Запись gather(await f(), await g()) сначала ждёт обе корутины последовательно и передаёт в gather их результаты. Передавай сами корутины.",
        task: "Прочитай целые числа через пробел. Запусти double для каждого числа через gather. Выведи результаты в исходном порядке через пробел.",
        hint: "Создай список корутин. Передай его элементы в gather с помощью звёздочки.",
        answer: "import asyncio\nasync def double(n):\n    await asyncio.sleep(0)\n    return n * 2\nnums = list(map(int, input().split()))\njobs = [double(n) for n in nums]\nresults = await asyncio.gather(*jobs)\nprint(*results)",
        starter: "import asyncio\nasync def double(n):\n    await asyncio.sleep(0)\n    return n * 2\nnums = list(map(int, input().split()))\n...\nprint(*results)",
        tests: [["3 1 -2","6 2 -4"],["0","0"],["2 2","4 4"]]
      },
      {
        title: "Исключения при ожидании",
        body: "Исключение из корутины возникает у вызывающего кода при await. Чтобы обработать его, помести само ожидание в try.\nПо умолчанию gather передаёт первое исключение ожидающему коду. С параметром return_exceptions=True он собирает и успешные результаты, и объекты ошибок.",
        example: "import asyncio\nasync def check(n):\n    if n < 0: raise ValueError(n)\n    return n\nitems = await asyncio.gather(check(2), check(-3), return_exceptions=True)\nprint(items[0], type(items[1]).__name__)",
        output: "2 ValueError",
        note: "Если используешь return_exceptions=True, проверь тип каждого результата перед дальнейшими вычислениями.",
        task: "Прочитай слова через пробел. Преобразуй каждое в число с помощью корутины. Выведи числа и знак ? на месте каждого ValueError.",
        hint: "Собери результаты через gather с return_exceptions=True. Используй isinstance для распознавания ошибок.",
        answer: "import asyncio\nasync def parse(word): return int(word)\njobs = [parse(s) for s in input().split()]\nitems = await asyncio.gather(*jobs, return_exceptions=True)\nprint(*(\"?\" if isinstance(x, ValueError) else x for x in items))",
        starter: "import asyncio\nasync def parse(word): return int(word)\njobs = [parse(s) for s in input().split()]\n...",
        tests: [["1 abc -3","1 ? -3"],["x y","? ?"],["004 8","4 8"]]
      }
    ]
  },
  {
    name: "Задачи, отмена и тайм-ауты", icon: "clock", color: "orange",
    lessons: [
      {
        title: "Планирование через create_task",
        body: "Вызов `asyncio.create_task` планирует выполнение корутины и сразу возвращает Task. Теперь можно заняться другой работой, а позже дождаться результата через await.\nВ этом примере между планированием и print нет точки приостановки. При стандартном планировании задача начнёт работу, когда текущая корутина уступит управление.",
        example: "import asyncio\nasync def job(): return 42\ntask = asyncio.create_task(job())\nprint(\"Запланировано\")\nprint(await task)",
        output: "Запланировано\n42",
        note: "Храни ссылку на задачу и дожидайся её завершения. При выходе из программы рабочая среда закрывается.",
        task: "Создай задачу для асинхронного увеличения введённого числа на 1. Выведи её результат и затем значение task.done() через пробел.",
        hint: "Получение результата через await гарантирует, что задача завершилась к моменту проверки done().",
        answer: "import asyncio\nasync def add(n): return n + 1\nn = int(input())\ntask = asyncio.create_task(add(n))\nvalue = await task\nprint(value, task.done())",
        starter: "import asyncio\nasync def add(n): return n + 1\nn = int(input())\n...\nprint(value, task.done())",
        tests: [["5","6 True"],["-1","0 True"],["0","1 True"]]
      },
      {
        title: "Повторное ожидание Task",
        body: "Завершённая задача сохраняет результат или исключение. Один Task можно ожидать несколько раз без повторного запуска тела корутины.\nЭто удобно, когда два потребителя нуждаются в одних данных. В отличие от повторного вызова функции, сама операция будет выполнена один раз.",
        example: "import asyncio\nasync def load():\n    print(\"чтение\")\n    return 7\ntask = asyncio.create_task(load())\nprint(await task, await task)",
        output: "чтение\n7 7",
        note: "Метод result() незавершённой задачи вызывает InvalidStateError. Обычно безопаснее использовать await.",
        task: "Введена строка. Запусти fetch один раз, дождись той же задачи дважды и напечатай два результата через пробел. Строка «загрузка» должна появиться один раз.",
        hint: "Не создавай вторую задачу. Дважды используй имя первой.",
        answer: "import asyncio\nasync def fetch(s):\n    print(\"загрузка\")\n    return s.upper()\n\ntask = asyncio.create_task(fetch(input()))\nprint(await task, await task)",
        starter: "import asyncio\nasync def fetch(s):\n    print(\"загрузка\")\n    return s.upper()\n\n...",
        tests: [["кот","загрузка\nКОТ КОТ"],["a","загрузка\nA A"],["дом","загрузка\nДОМ ДОМ"]]
      },
      {
        title: "Отмена и очистка ресурсов",
        body: "Метод cancel запрашивает отмену задачи. На очередной возможности прерывания в корутине возникает `asyncio.CancelledError`. Блок finally позволяет выполнить очистку.\nПосле cancel дождись задачи. Обработай CancelledError на стороне инициатора. Если ловишь отмену внутри самой задачи для очистки, обычно стоит выбросить её повторно.",
        example: "import asyncio\nasync def pause(): await asyncio.Event().wait()\ntask = asyncio.create_task(pause())\ntask.cancel()\ntry:\n    await task\nexcept asyncio.CancelledError:\n    print(task.cancelled())",
        output: "True",
        note: "Отмена до первого шага может не дать корутине войти в try. В задании событие гарантирует, что рабочая задача уже запущена.",
        task: "Введено имя ресурса. Дождись сигнала ready, отмени worker и обработай отмену. Сначала должна появиться строка «закрыт имя», затем «отменено».",
        hint: "Вызови task.cancel(), затем сделай await task внутри try и перехвати asyncio.CancelledError.",
        answer: "import asyncio\nready = asyncio.Event()\nasync def worker(name):\n    try:\n        ready.set()\n        await asyncio.Event().wait()\n    finally:\n        print(\"закрыт\", name)\ntask = asyncio.create_task(worker(input()))\nawait ready.wait()\ntask.cancel()\ntry:\n    await task\nexcept asyncio.CancelledError:\n    print(\"отменено\")",
        starter: "import asyncio\nready = asyncio.Event()\nasync def worker(name):\n    try:\n        ready.set()\n        await asyncio.Event().wait()\n    finally:\n        print(\"закрыт\", name)\ntask = asyncio.create_task(worker(input()))\nawait ready.wait()\n...",
        tests: [["файл","закрыт файл\nотменено"],["канал","закрыт канал\nотменено"]]
      },
      {
        title: "Ограничение времени с wait_for",
        body: "Функция `asyncio.wait_for` ожидает операцию с заданным тайм-аутом в секундах. Когда срок истекает, она запрашивает отмену и при обычной обработке отмены выдаёт TimeoutError.\nОперация может потратить дополнительное время на очистку. Это ограничение отличается от общего лимита выполнения в песочнице.",
        example: "import asyncio\nasync def fast(): return \"готово\"\nprint(await asyncio.wait_for(fast(), timeout=1))",
        output: "готово",
        note: "Тайм-аут не сможет прервать синхронный цикл, который полностью блокирует цикл событий.",
        task: "Введено «да» или «нет». Если сигнал готов, выведи «получено». Иначе ограничь ожидание 0.05 секунды и выведи «тайм-аут».",
        hint: "В блоке try жди event.wait() через wait_for. В except TimeoutError выведи сообщение.",
        answer: "import asyncio\nevent = asyncio.Event()\nif input() == \"да\": event.set()\ntry:\n    await asyncio.wait_for(event.wait(), timeout=0.05)\n    print(\"получено\")\nexcept TimeoutError:\n    print(\"тайм-аут\")",
        starter: "import asyncio\nevent = asyncio.Event()\nif input() == \"да\": event.set()\n...",
        tests: [["да","получено"],["нет","тайм-аут"]]
      },
      {
        title: "Группы задач TaskGroup",
        body: "Контекст `asyncio.TaskGroup` объединяет время жизни нескольких задач. При нормальном выходе из async with группа дожидается всех участников.\nЕсли одна задача завершается необработанной ошибкой, отличной от отмены, группа отменяет остальные и собирает ошибки в группу исключений. В Python TaskGroup доступна с версии 3.11.",
        example: "import asyncio\nasync def work(n): return n*n\nasync with asyncio.TaskGroup() as group:\n    t = group.create_task(work(3))\nprint(t.result())",
        output: "9",
        note: "Читай result после выхода из контекста, когда все задачи успешно завершились.",
        task: "На входе ряд целых чисел. В одной TaskGroup запусти куб каждого числа. Выведи сумму результатов после выхода из контекста.",
        hint: "Сохраняй возвращённые задачи в список, затем суммируй t.result().",
        answer: "import asyncio\nasync def cube(n): return n**3\nnums = list(map(int, input().split()))\nasync with asyncio.TaskGroup() as group:\n    tasks = [group.create_task(cube(n)) for n in nums]\nprint(sum(t.result() for t in tasks))",
        starter: "import asyncio\nasync def cube(n): return n**3\nnums = list(map(int, input().split()))\n...",
        tests: [["1 2 3","36"],["-2 2","0"],["4","64"]]
      }
    ]
  },
  {
    name: "Синхронизация и асинхронные потоки", icon: "layers", color: "mint",
    lessons: [
      {
        title: "Сигналы через Event",
        body: "Событие asyncio.Event хранит флаг. Вызов wait ждёт его установки, а set разрешает продолжить работу всем ожидающим. Сбросить флаг можно с помощью clear.\nСигнал остаётся установленным и для будущих ожидающих, пока его явно не сбросят.",
        example: "import asyncio\nevent = asyncio.Event()\nprint(event.is_set())\nevent.set()\nprint(await event.wait())",
        output: "False\nTrue",
        note: "Event не считает количество сигналов. Два вызова set подряд оставляют один установленный флаг.",
        task: "Запусти обработчик для каждого слова строки. Каждый должен дождаться общего сигнала и вернуть слово в верхнем регистре. Выведи результаты по порядку.",
        hint: "Создай задачи, установи gate через set и дождись списка через gather.",
        answer: "import asyncio\ngate = asyncio.Event()\nasync def work(word):\n    await gate.wait()\n    return word.upper()\ntasks = [asyncio.create_task(work(w)) for w in input().split()]\ngate.set()\nprint(*await asyncio.gather(*tasks))",
        starter: "import asyncio\ngate = asyncio.Event()\nasync def work(word):\n    await gate.wait()\n    return word.upper()\ntasks = [asyncio.create_task(work(w)) for w in input().split()]\n...",
        tests: [["кот дом","КОТ ДОМ"],["а","А"],["red blue","RED BLUE"]]
      },
      {
        title: "Гонка данных и Lock",
        body: "Даже в одном потоке другая задача может изменить данные во время await. Если несколько операций читают старое значение до паузы и записывают результат после неё, часть обновлений потеряется.\nКонтекст async with lock пропускает в критическую секцию одну задачу за раз. Все участники должны использовать один объект блокировки.",
        example: "import asyncio\nlock = asyncio.Lock()\nasync with lock:\n    print(lock.locked())\nprint(lock.locked())",
        output: "True\nFalse",
        note: "Старайся не держать блокировку во время долгих ожиданий. В упражнении пауза специально показывает возможность переключения.",
        task: "Введены изменения счёта через пробел. Защити чтение и запись общего баланса одной блокировкой и выведи итог.",
        hint: "Помести чтение, паузу и запись внутрь одного async with lock.",
        answer: "import asyncio\nlock = asyncio.Lock()\nbalance = [0]\nasync def add(n):\n    async with lock:\n        old = balance[0]\n        await asyncio.sleep(0)\n        balance[0] = old + n\nnums = list(map(int, input().split()))\nawait asyncio.gather(*(add(n) for n in nums))\nprint(balance[0])",
        starter: "import asyncio\nlock = asyncio.Lock()\nbalance = [0]\nasync def add(n):\n    ...\nnums = list(map(int, input().split()))\nawait asyncio.gather(*(add(n) for n in nums))\nprint(balance[0])",
        tests: [["1 2 3","6"],["10 -2 1","9"],["7","7"]]
      },
      {
        title: "Ограничение конкуренции с Semaphore",
        body: "Семафор выдаёт заданное число разрешений. Если все заняты, следующая задача ждёт освобождения одного из них. Выход из async with возвращает разрешение.\nТак можно ограничить количество одновременных запросов к медленному ресурсу. В песочнице вместо сети используем короткую паузу.",
        example: "import asyncio\ngate = asyncio.Semaphore(2)\nasync with gate:\n    print(gate.locked())\n    async with gate: print(gate.locked())",
        output: "False\nTrue",
        note: "Семафор ограничивает число одновременных операций. Частота запусков за секунду зависит ещё и от длительности работы.",
        task: "Введены лимит k и число задач n от 1 до 10. Ограничь число одновременно работающих корутин. Выведи пиковую занятость.",
        hint: "Создай общий Semaphore(k) и оберни в async with участок от увеличения счётчика до его уменьшения.",
        answer: "import asyncio\nk, n = map(int, input().split())\ngate = asyncio.Semaphore(k)\nstats = [0, 0]\nasync def job():\n    async with gate:\n        stats[0] += 1\n        stats[1] = max(stats)\n        await asyncio.sleep(0)\n        stats[0] -= 1\nawait asyncio.gather(*(job() for _ in range(n)))\nprint(stats[1])",
        starter: "import asyncio\nk, n = map(int, input().split())\ngate = ...\nstats = [0, 0]\nasync def job():\n    ...\nawait asyncio.gather(*(job() for _ in range(n)))\nprint(stats[1])",
        tests: [["2 5","2"],["4 2","2"],["1 4","1"]]
      },
      {
        title: "Асинхронная очередь Queue",
        body: "Очередь связывает производителя и потребителя. Метод put добавляет элемент, get ждёт следующий. У ограниченной очереди заполнение приостанавливает производителя.\nПосле обработки каждого элемента вызывай task_done. Ожидание join завершится, когда число незаконченных работ станет равным нулю.",
        example: "import asyncio\nq = asyncio.Queue()\nawait q.put(\"письмо\")\nprint(await q.get())\nq.task_done()\nawait q.join()",
        output: "письмо",
        note: "Вызов get извлекает элемент, но не отмечает завершение его обработки.",
        task: "В очереди лежат числа из входной строки и маркер None. Прочитай элементы до маркера, отметь каждый обработанным и выведи сумму.",
        hint: "Вызови task_done в finally, чтобы учесть и маркер остановки. Ноль является обычным числом.",
        answer: "import asyncio\nq = asyncio.Queue()\nfor n in map(int, input().split()): await q.put(n)\nawait q.put(None)\ntotal = 0\nwhile True:\n    x = await q.get()\n    try:\n        if x is None: break\n        total += x\n    finally:\n        q.task_done()\nawait q.join()\nprint(total)",
        starter: "import asyncio\nq = asyncio.Queue()\nfor n in map(int, input().split()): await q.put(n)\nawait q.put(None)\ntotal = 0\n...\nawait q.join()\nprint(total)",
        tests: [["1 0 2","3"],["-4 5","1"],["0","0"]]
      },
      {
        title: "Асинхронные генераторы",
        body: "Конструкция async def с yield создаёт асинхронный генератор. Между выдачами значений он может ожидать новые данные через await.\nПеребирай такой источник через async for. На каждом шаге цикл ожидает следующее значение, пока источник не исчерпается.",
        example: "import asyncio\nasync def stream():\n    for n in range(3):\n        await asyncio.sleep(0)\n        yield n\nasync for x in stream(): print(x)",
        output: "0\n1\n2",
        note: "Асинхронный генератор нельзя просто передать в обычный list. Используй асинхронное списковое включение.",
        task: "Введены целые числа. Выдавай из генератора только положительные, уступая управление перед каждой выдачей. Выведи список квадратов полученных чисел.",
        hint: "Для сбора результатов используй [x*x async for x in positives(nums)].",
        answer: "import asyncio\nasync def positives(nums):\n    for n in nums:\n        if n > 0:\n            await asyncio.sleep(0)\n            yield n\nnums = map(int, input().split())\nprint([x*x async for x in positives(nums)])",
        starter: "import asyncio\nasync def positives(nums):\n    ...\nnums = map(int, input().split())\nprint(...)",
        tests: [["2 -5 0 3","[4, 9]"],["-1 0","[]"],["5","[25]"]]
      }
    ]
  },
  {
    name: "Тестирование и отладка", icon: "check", color: "mint",
    lessons: [
      {
        title: "Проверки через assert",
        body: "Утверждение `assert условие` вызывает AssertionError, если условие ложно. После запятой можно добавить пояснение. Хорошая проверка связывает конкретный вход с результатом, который можно вычислить независимо.\nСначала проверь нормальный случай, затем граничные значения. Убедись, что тест ловит известную ошибку.",
        example: "def twice(n): return n * 2\nassert twice(0) == 0\nassert twice(-3) == -6\nprint(\"OK\")",
        output: "OK",
        note: "При запуске с оптимизацией проверки assert могут отключаться. Для обязательной валидации используй явное исключение.",
        task: "Даны числа x и ожидаемый квадрат. Проверь равенство с помощью assert. Выведи OK при успехе и «ошибка» при несовпадении.",
        hint: "Перехвати AssertionError именно для проверяемого утверждения.",
        answer: "x, expected = map(int, input().split())\ntry:\n    assert x * x == expected\n    print(\"OK\")\nexcept AssertionError:\n    print(\"ошибка\")",
        starter: "x, expected = map(int, input().split())\n...",
        tests: [["-3 9","OK"],["4 15","ошибка"],["0 0","OK"]]
      },
      {
        title: "Таблица тестовых случаев",
        body: "Когда проверяется одно правило на разных данных, составь таблицу из аргументов и ожидаемых значений. Обойди её в цикле и сравни фактический результат с эталоном.\nПолезно включить значения чуть ниже, ровно на границе и чуть выше порога.",
        example: "cases = [(9, False), (10, True), (11, True)]\nfor n, expected in cases:\n    assert (n >= 10) == expected\nprint(len(cases))",
        output: "3",
        note: "Если вычислять эталон тем же алгоритмом, ошибка может повториться с обеих сторон сравнения.",
        task: "Функция допускает числа от 1 до 10 включительно. Первая строка содержит n, далее n пар «число ожидаемый_ответ», где ответ 0 или 1. Выведи список номеров проваленных проверок с единицы.",
        hint: "Сравни результат valid(x) с bool(expected) и добавь номер при несовпадении.",
        answer: "def valid(n): return 1 <= n <= 10\nfailed = []\nfor i in range(1, int(input()) + 1):\n    x, expected = map(int, input().split())\n    if valid(x) != bool(expected):\n        failed.append(i)\nprint(failed)",
        starter: "def valid(n): return 1 <= n <= 10\nfailed = []\nfor i in range(1, int(input()) + 1):\n    x, expected = map(int, input().split())\n    ...\nprint(failed)",
        tests: [["4\n0 0\n1 1\n10 0\n11 1","[3, 4]"],["1\n5 1","[]"],["0","[]"]]
      },
      {
        title: "Тесты с unittest",
        body: "Класс unittest.TestCase содержит готовые проверки. Метод assertEqual сравнивает значения, а assertTrue проверяет истинность. Методы с префиксом test загружает стандартный загрузчик тестов.\nВ браузере удобно запускать набор вручную и читать TestResult. Это позволяет не зависеть от аргументов командной строки.",
        example: "import unittest\nclass TestSum(unittest.TestCase):\n    def test_sum(self):\n        self.assertEqual(sum([2, 3]), 5)\nresult = TestSum(\"test_sum\").run()\nprint(result.wasSuccessful())",
        output: "True",
        note: "Ошибки в самом тесте попадают в errors. Проваленные утверждения учитываются отдельно в failures.",
        task: "Введена строка. Проверь, что её длина не меньше трёх и она начинается с заглавной буквы. Запусти два отдельных теста и выведи число тестов и провалов.",
        hint: "Для длины используй assertGreaterEqual, для первой буквы — assertTrue и isupper. Срез [:1] безопасен для пустой строки.",
        answer: "import unittest\nword = input()\nclass TestWord(unittest.TestCase):\n    def test_length(self):\n        self.assertGreaterEqual(len(word), 3)\n    def test_upper(self):\n        self.assertTrue(word[:1].isupper())\nsuite = unittest.defaultTestLoader.loadTestsFromTestCase(TestWord)\nresult = unittest.TestResult()\nsuite.run(result)\nprint(result.testsRun, len(result.failures))",
        starter: "import unittest\nword = input()\nclass TestWord(unittest.TestCase):\n    ...\nsuite = unittest.defaultTestLoader.loadTestsFromTestCase(TestWord)\nresult = unittest.TestResult()\nsuite.run(result)\nprint(result.testsRun, len(result.failures))",
        tests: [["Мир","2 0"],["да","2 2"],["кот","2 1"],["А","2 1"]]
      },
      {
        title: "Проверка исключений",
        body: "Контекст `assertRaises` успешен, когда проверяемая операция вызывает ожидаемое исключение. Отсутствие ошибки означает провал теста, другое исключение считается ошибкой теста.\nПомещай в контекст только проверяемое действие. Иначе тест может пройти из-за другой операции.",
        example: "import unittest\ncase = unittest.TestCase()\nwith case.assertRaises(ValueError):\n    int(\"abc\")\nprint(\"OK\")",
        output: "OK",
        note: "Исключение должно возникнуть внутри with. Если вызвать функцию заранее, проверка не успеет его перехватить.",
        task: "Напиши функцию positive, которая возвращает число больше нуля и вызывает ValueError для остальных. Проверка выводит число или «отклонено».",
        hint: "Вызови raise ValueError при n <= 0 и верни n в обычном случае.",
        answer: "import unittest\ndef positive(n):\n    if n <= 0: raise ValueError(\"positive expected\")\n    return n\nn = int(input())\nif n <= 0:\n    with unittest.TestCase().assertRaises(ValueError):\n        positive(n)\n    print(\"отклонено\")\nelse:\n    print(positive(n))",
        starter: "import unittest\ndef positive(n):\n    ...\nn = int(input())\nif n <= 0:\n    with unittest.TestCase().assertRaises(ValueError):\n        positive(n)\n    print(\"отклонено\")\nelse:\n    print(positive(n))",
        tests: [["0","отклонено"],["-4","отклонено"],["12","12"]]
      },
      {
        title: "Подмена зависимости с Mock",
        body: "Объект Mock позволяет проверить взаимодействие с функцией без обращения к внешней системе. Аргумент return_value определяет результат, а call_count показывает число вызовов.\nПередавай зависимость в функцию параметром. Так в тесте можно наблюдать вызовы, оставляя настоящую реализацию отдельно.",
        example: "from unittest.mock import Mock\nsend = Mock(return_value=True)\nprint(send(\"письмо\"), send.call_count)\nsend.assert_called_once_with(\"письмо\")",
        output: "True 1",
        note: "Проверяй только существенные взаимодействия. Излишне точные проверки внутреннего порядка затрудняют изменение реализации.",
        task: "Сервис получает слова через пробел. Вызови send один раз для каждого уникального слова в порядке появления. Выведи число вызовов и переданные слова.",
        hint: "Перебирай ключи dict.fromkeys(words). Mock сохранит каждый вызов в call_args_list.",
        answer: "from unittest.mock import Mock\ndef notify(words, send):\n    for word in dict.fromkeys(words):\n        send(word)\nsend = Mock()\nnotify(input().split(), send)\nprint(send.call_count, *(c.args[0] for c in send.call_args_list))",
        starter: "from unittest.mock import Mock\ndef notify(words, send):\n    ...\nsend = Mock()\nnotify(input().split(), send)\nprint(send.call_count, *(c.args[0] for c in send.call_args_list))",
        tests: [["б а б","2 б а"],["abc","1 abc"],["x x x","1 x"]]
      }
    ]
  },
  {
    name: "Проекты продвинутого уровня", icon: "trophy", color: "gold",
    lessons: [
      {
        title: "Корзина интернет-магазина",
        body: "Собери модель заказа из неизменяемых позиций и корзины. Позиция знает цену и количество, корзина объединяет их стоимости и применяет правило скидки.\nСчитай в целых рублях. Отдельно проверь заказ ровно на пороге скидки, пустую корзину и сумму, которая не делится на 10.",
        example: "from dataclasses import dataclass\n@dataclass(frozen=True)\nclass Line:\n    price: int\n    qty: int\n    @property\n    def total(self): return self.price * self.qty\nprint(Line(70, 3).total)",
        output: "210",
        note: "По условию вниз округляется скидка. Округление итоговой цены даст другой ответ.",
        task: "Дано число позиций n, затем n строк «цена количество». При сумме от 1000 рублей скидка равна 10% с округлением вниз, иначе 0. Выведи сумму до скидки, скидку и сумму к оплате.",
        hint: "Реализуй свойство total у позиции и метод summary у корзины. Десять процентов вниз вычисляются через // 10.",
        answer: "from dataclasses import dataclass\n@dataclass(frozen=True)\nclass Line:\n    price: int\n    qty: int\n    @property\n    def total(self): return self.price * self.qty\n\n@dataclass\nclass Cart:\n    items: list[Line]\n    def summary(self):\n        total = sum(x.total for x in self.items)\n        discount = total // 10 if total >= 1000 else 0\n        return total, discount, total - discount\n\nitems = [Line(*map(int, input().split())) for _ in range(int(input()))]\nprint(*Cart(items).summary())",
        starter: "from dataclasses import dataclass\n@dataclass(frozen=True)\nclass Line:\n    price: int\n    qty: int\n    ...\n\n@dataclass\nclass Cart:\n    items: list[Line]\n    def summary(self):\n        ...\n\nitems = [Line(*map(int, input().split())) for _ in range(int(input()))]\nprint(*Cart(items).summary())",
        tests: [["2\n501 2\n7 1","1009 100 909"],["1\n500 2","1000 100 900"],["0","0 0 0"],["1\n999 1","999 0 999"]]
      },
      {
        title: "Журнал последних событий",
        body: "Разбери поток событий по одному, чтобы не хранить полную историю. Ограниченная очередь сохранит последние записи, а Counter сформирует статистику по выбранному окну.\nПодумай, как отличить код ERROR от слова ERROR внутри текста сообщения. Уровень хранится только в начале строки.",
        example: "from collections import Counter, deque\nevents = deque([\"OK\", \"ERROR\", \"OK\"], maxlen=2)\nprint(Counter(events)[\"ERROR\"])",
        output: "1",
        note: "Когда событий меньше размера окна, учитывай все полученные записи.",
        task: "Первая строка содержит n и k. Далее идут n строк вида «уровень сообщение». Подсчитай уровни INFO, WARN и ERROR среди последних k событий. Выведи три числа в этом порядке.",
        hint: "Реализуй генератор, выдающий первое слово строки, и передай его в deque с maxlen=k.",
        answer: "from collections import Counter, deque\ndef levels(n):\n    for _ in range(n):\n        yield input().split(maxsplit=1)[0]\n\nn, k = map(int, input().split())\nrecent = deque(levels(n), maxlen=k)\nstats = Counter(recent)\nprint(stats[\"INFO\"], stats[\"WARN\"], stats[\"ERROR\"])",
        starter: "from collections import Counter, deque\ndef levels(n):\n    ...\n\nn, k = map(int, input().split())\n...\nprint(stats[\"INFO\"], stats[\"WARN\"], stats[\"ERROR\"])",
        tests: [["4 3\nERROR old\nWARN slow\nINFO ERROR ignored\nWARN retry","1 2 0"],["1 5\nERROR stop","0 0 1"],["0 3","0 0 0"],["2 1\nINFO a\nINFO b","1 0 0"]]
      },
      {
        title: "Диспетчер заявок",
        body: "Очередь заявок должна отдавать в первую очередь самые срочные. Храни в куче кортежи из приоритета, номера поступления и имени. Номер поступления разрешает равенство приоритетов.\nОтдели обработку команд от представления заявки. При пустой очереди диспетчер должен продолжать принимать команды.",
        example: "from heapq import heappop\njobs = [(1, 0, \"Яна\"), (1, 1, \"Антон\")]\nprint(heappop(jobs)[2])",
        output: "Яна",
        note: "Если пропустить порядковый номер, при равном приоритете Python сравнит имена и нарушит порядок обслуживания.",
        task: "Первая строка содержит n, далее n команд. «add p имя» добавляет заявку с целым приоритетом p. «next» извлекает и печатает имя с наименьшим p или дефис для пустой очереди. При равенстве обслужи более раннюю заявку. Хотя бы одна команда next гарантирована.",
        hint: "Используй номер команды i для разрешения равенства приоритетов. Вызови heappush для добавления и heappop для извлечения.",
        answer: "from heapq import heappush, heappop\njobs = []\nfor i in range(int(input())):\n    parts = input().split()\n    if parts[0] == \"add\":\n        heappush(jobs, (int(parts[1]), i, parts[2]))\n    else:\n        print(heappop(jobs)[2] if jobs else \"-\")",
        starter: "from heapq import heappush, heappop\njobs = []\nfor i in range(int(input())):\n    parts = input().split()\n    ...",
        tests: [["5\nadd 3 Аня\nadd 1 Яна\nadd 1 Боря\nnext\nnext","Яна\nБоря"],["1\nnext","-"],["4\nnext\nadd 5 Лев\nnext\nnext","-\nЛев\n-"],["3\nadd 10 A\nadd 2 B\nnext","B"]]
      },
      {
        title: "Асинхронный сбор показаний",
        body: "Смоделируем несколько датчиков, которые отдают текстовые данные. Каждый запрос немного ждёт, затем превращает ответ в число. Повреждённая строка не должна мешать обработке остальных датчиков.\nЗапусти запросы через gather и раздели результаты на числа и ошибки. Порядок завершения не влияет на сумму.",
        example: "import asyncio\nasync def read(s):\n    await asyncio.sleep(0)\n    return int(s)\nitems = await asyncio.gather(read(\"5\"), read(\"x\"), return_exceptions=True)\nprint(items[0], isinstance(items[1], ValueError))",
        output: "5 True",
        note: "Нулевые и отрицательные показания допустимы. Не отбрасывай их при фильтрации.",
        task: "Прочитай показания через пробел. Напиши корутину read с паузой и преобразованием в int. Выполни все чтения через gather. Выведи сумму корректных целых и количество ошибок преобразования.",
        hint: "Включи return_exceptions=True. Ошибки ValueError можно посчитать, вычтя число целых из общего числа результатов.",
        answer: "import asyncio\nasync def read(text):\n    await asyncio.sleep(0)\n    return int(text)\n\nasync def report(words):\n    items = await asyncio.gather(*(read(s) for s in words), return_exceptions=True)\n    valid = [x for x in items if isinstance(x, int)]\n    return sum(valid), len(items) - len(valid)\n\nprint(*await report(input().split()))",
        starter: "import asyncio\nasync def read(text):\n    ...\n\nasync def report(words):\n    ...\n\nprint(*await report(input().split()))",
        tests: [["10 x 3 -2","11 1"],["x y","0 2"],["0 5 1","6 0"],["1.5 -4","-4 1"]]
      },
      {
        title: "Конвейер обработки заказов",
        body: "Последний проект объединяет Queue, TaskGroup и конкурентную обработку. Положи работы в очередь и запусти двух потребителей. Для завершения каждому потребуется свой маркер None.\nЗадачи могут закончить работу в разном порядке. Сохрани индекс вместе с заказом и запиши результат в соответствующую позицию выходного списка. Так ответ не зависит от планировщика.",
        example: "import asyncio\nasync def pack(n):\n    await asyncio.sleep(0)\n    return n + 5\nprint(await asyncio.gather(pack(3), pack(1)))",
        output: "[8, 6]",
        note: "Если отправить один маркер на двух потребителей, второй останется ждать. Для каждого get нужен парный вызов task_done, включая маркеры.",
        task: "Даны веса заказов через пробел. Для каждого заказа рассчитай стоимость 50 + 3 × вес. Запусти двух обработчиков очереди, дождись их завершения и выведи стоимости в исходном порядке.",
        hint: "В worker получай пары индекс и вес. Заверши цикл при None. В main положи два маркера после заказов и создай две задачи через group.create_task.",
        answer: "import asyncio\nasync def worker(q, result):\n    while True:\n        item = await q.get()\n        try:\n            if item is None: return\n            i, weight = item\n            await asyncio.sleep(0)\n            result[i] = 50 + 3 * weight\n        finally:\n            q.task_done()\n\nasync def main(weights):\n    q = asyncio.Queue()\n    result = [0] * len(weights)\n    for pair in enumerate(weights): await q.put(pair)\n    for _ in range(2): await q.put(None)\n    async with asyncio.TaskGroup() as group:\n        for _ in range(2):\n            group.create_task(worker(q, result))\n        await q.join()\n    return result\n\nweights = list(map(int, input().split()))\nprint(*await main(weights))",
        starter: "import asyncio\nasync def worker(q, result):\n    ...\n\nasync def main(weights):\n    q = asyncio.Queue()\n    result = [0] * len(weights)\n    for pair in enumerate(weights): await q.put(pair)\n    ...\n    return result\n\nweights = list(map(int, input().split()))\nprint(*await main(weights))",
        tests: [["1 4 2","53 62 56"],["0","50"],["8 8 1 5","74 74 53 65"]]
      }
    ]
  }
];
