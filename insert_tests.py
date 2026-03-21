import psycopg2
import json
import sys

# The URL from init_db.py
DB_URL = "postgresql://neondb_owner:npg_okOE2hWBMpX4@ep-withered-frost-amnqmmh7-pooler.c-5.us-east-1.aws.neon.tech/neondb?sslmode=require"

json_string = r"""
[
  {
    "question_text": "Ақпаратты өңдейтін құрылғы",
    "section": 1,
    "options": [
      { "text": "BIOS", "isCorrect": false },
      { "text": "процессор", "isCorrect": true },
      { "text": "плоттер", "isCorrect": false },
      { "text": "жад", "isCorrect": false }
    ]
  },
  {
    "question_text": "Желінің өткізу қабілеті",
    "section": 1,
    "options": [
      { "text": "q = I/t", "isCorrect": true },
      { "text": "I = q/t", "isCorrect": false },
      { "text": "I = K·t", "isCorrect": false },
      { "text": "V = q·t", "isCorrect": false }
    ]
  },
  {
    "question_text": "Адамның көздеген қызметінің алуан түрлі саласына пайдалануға арналған ақпараттың жарамдылық қасиеті",
    "section": 1,
    "options": [
      { "text": "құндылық", "isCorrect": true },
      { "text": "толықтық", "isCorrect": false },
      { "text": "өзектілік", "isCorrect": false },
      { "text": "сенімділік", "isCorrect": false }
    ]
  },
  {
    "question_text": "Программа кодында жіберілген қатені түзетуші құрал",
    "section": 1,
    "options": [
      { "text": "тест", "isCorrect": false },
      { "text": "интерпретация", "isCorrect": false },
      { "text": "код", "isCorrect": false },
      { "text": "дебаггер", "isCorrect": true }
    ]
  },
  {
    "question_text": "Ақпараттық қауіпсіздік жүйесінің бағыттары",
    "section": 1,
    "options": [
      { "text": "компьютерлік, желілік", "isCorrect": true },
      { "text": "желілік, адрестік", "isCorrect": false },
      { "text": "компьютерлік, қоғамдық", "isCorrect": false },
      { "text": "серверлік, компьютерлік", "isCorrect": false }
    ]
  },
  {
    "question_text": "Процессордың базалық құрылымы",
    "section": 1,
    "options": [
      { "text": "АЛҚ, БҚ, жад регистрлері", "isCorrect": true },
      { "text": "БҚ, жад регистрі, шиналар блогы", "isCorrect": false },
      { "text": "АЛҚ, шиналар блогы, регистрлар блогы", "isCorrect": false },
      { "text": "БҚ, шиналар блогы, жад регистрі", "isCorrect": false }
    ]
  },
  {
    "question_text": "Бастапқы деректерді дайындау, қолдану және алынған нәтижелерді бағалау бойынша жұмсалатын күшті азайтуға, пайдаланушының эмоцияларын туғызуға мүмкіндік беретін программалық жасақтаманың сапа критерийі",
    "section": 1,
    "options": [
      { "text": "функционалдық", "isCorrect": false },
      { "text": "сенімділік", "isCorrect": false },
      { "text": "тиімділік", "isCorrect": false },
      { "text": "эргономикалық", "isCorrect": true }
    ]
  },
  {
    "question_text": "ASCII кодтау кестесінің стандартты бөлігінде орналасқан кодтар",
    "section": 1,
    "options": [
      { "text": "128-255", "isCorrect": false },
      { "text": "0-255", "isCorrect": false },
      { "text": "0-127", "isCorrect": true },
      { "text": "0-7", "isCorrect": false }
    ]
  },
  {
    "question_text": "Деректер қорын басқару жүйесіндегі баған аты (кестеде id және Аты бағандары бар)",
    "section": 1,
    "options": [
      { "text": "жазба", "isCorrect": false },
      { "text": "кортеж", "isCorrect": false },
      { "text": "компонент", "isCorrect": false },
      { "text": "атрибут", "isCorrect": true }
    ]
  },
  {
    "question_text": "Өте сақ болуды қажет ететін виртуалды шындық құрылғысы",
    "section": 1,
    "options": [
      { "text": "костюм", "isCorrect": false },
      { "text": "VR көзілдірік", "isCorrect": false },
      { "text": "VR қолғап", "isCorrect": false },
      { "text": "бас киім", "isCorrect": true }
    ]
  },
  {
    "question_text": "Кестедегі «Мерзім» бағанын пішімдеу (D1:D14 диапазонындағы күн форматты баған)",
    "section": 1,
    "options": [
      { "text": "кестеге шегара қою; D1 ұяшығын түске бояу", "isCorrect": false },
      { "text": "кестеге шегара қою; D1:D14 диапазонындағы мәтін түсін өзгерту", "isCorrect": false },
      { "text": "кестеге шегара қою; D1:D14 диапазонын түске бояу", "isCorrect": true },
      { "text": "кестеге шегара қою; D2:D14 диапазонын түске бояу", "isCorrect": false }
    ]
  },
  {
    "question_text": "Берілген программаның нәтижесі: i=s=0 / for i in range(1,101): / s+=i / print(s)",
    "section": 1,
    "options": [
      { "text": "1-ден 101-ге дейінгі сандар қосындысы", "isCorrect": false },
      { "text": "1-ден 101-ге дейінгі сандар көбейтіндісі", "isCorrect": false },
      { "text": "1-ден 100-ге дейінгі сандар қосындысы", "isCorrect": true },
      { "text": "1ден 100-ге дейінгі сандар көбейтіндісі", "isCorrect": false }
    ]
  },
  {
    "question_text": "Кестеде берілген есептің нәтижесін табу үшін 3-ші бағанды есептеу (A∨B бағаны, A және B мәндері: 1,1 / 0,0 / 0,1 / 1,0)",
    "section": 1,
    "options": [
      { "text": "1,1,1,0", "isCorrect": false },
      { "text": "1,1,0,0", "isCorrect": false },
      { "text": "1,0,1,0", "isCorrect": false },
      { "text": "1,0,1,1", "isCorrect": true }
    ]
  },
  {
    "question_text": "Біркестелік деректер қорында кесте құру үшін қолданылмайтын деректер типі",
    "section": 1,
    "options": [
      { "text": "select", "isCorrect": true },
      { "text": "char", "isCorrect": false },
      { "text": "varchar", "isCorrect": false },
      { "text": "float", "isCorrect": false }
    ]
  },
  {
    "question_text": "Сұраныстың нәтиже жиынтығына қосылатын бағандарды анықтайтын блок (SQL)",
    "section": 1,
    "options": [
      { "text": "having", "isCorrect": false },
      { "text": "from", "isCorrect": false },
      { "text": "select", "isCorrect": true },
      { "text": "where", "isCorrect": false }
    ]
  },
  {
    "question_text": "Тұрмыстық заттар интернетіне жатпайды",
    "section": 1,
    "options": [
      { "text": "ақылды үй жүйелері", "isCorrect": false },
      { "text": "тұрмыстық электр құралдары", "isCorrect": false },
      { "text": "алып жүретін гаджеттер", "isCorrect": false },
      { "text": "ақылды қалалар", "isCorrect": true }
    ]
  },
  {
    "question_text": "Электрондық кестеде көрсетілген әрекет (ұяшық форматын өзгерту терезесі суреті)",
    "section": 1,
    "options": [
      { "text": "ауқым", "isCorrect": false },
      { "text": "сұрыптау", "isCorrect": false },
      { "text": "форматтау", "isCorrect": true },
      { "text": "формула", "isCorrect": false }
    ]
  },
  {
    "question_text": "1101(10) + C1(16) қосындының мәні",
    "section": 1,
    "options": [
      { "text": "2818(10)", "isCorrect": false },
      { "text": "3342(10)", "isCorrect": false },
      { "text": "5402(10)", "isCorrect": false },
      { "text": "2241(10)", "isCorrect": false }
    ]
  },
  {
    "question_text": "Nomenclature және description кестелері берілген. mysql> SELECT * FROM nomenclature INNER JOIN description USING(id) біріктіру нәтижесі",
    "section": 1,
    "options": [
      { "text": "id:1-Кітап-Ғажайып кітап, id:2-Орындық-Ғажайып кітап, id:3-Қалам-Ғажайып кітап", "isCorrect": false },
      { "text": "id:1-Кітап-Ғажайып кітап, id:3-Қалам-Жасыл қалам", "isCorrect": false },
      { "text": "id:1-Кітап-Жасыл қалам, id:2-Орындық-Қызыл көйлек", "isCorrect": false },
      { "text": "id:3-Қалам-Қызыл көйлек, id:2-Орындық-Жасыл қалам", "isCorrect": false }
    ]
  },
  {
    "question_text": "Берілген html кодтағы нөмірленген тізімді бас әріптермен нөмірлеуге ауыстыру үшін қолданылады",
    "section": 1,
    "options": [
      { "text": "type= square", "isCorrect": false },
      { "text": "type=\"A\"", "isCorrect": true },
      { "text": "type=\"a\"", "isCorrect": false },
      { "text": "type=circle", "isCorrect": false }
    ]
  },
  {
    "question_text": "Параметрлі цикл жұмысын ұйымдастыруға арналған функция (студент бағасы программасы)",
    "section": 1,
    "options": [
      { "text": "for", "isCorrect": false },
      { "text": "or", "isCorrect": false },
      { "text": "if", "isCorrect": false },
      { "text": "range()", "isCorrect": true }
    ]
  },
  {
    "question_text": "Логикалық көбейту (студент бағасы программасы, if x>=90 or x<=100 қатесін түзету)",
    "section": 1,
    "options": [
      { "text": "and", "isCorrect": true },
      { "text": "not", "isCorrect": false },
      { "text": "false", "isCorrect": false },
      { "text": "true", "isCorrect": false }
    ]
  },
  {
    "question_text": "Егер қатесі бар есепке төрт студенттің балын енгізсек 70, 80, 95, 100 нәтижесінде қандай сан шығады? (if x>=90 or x<=100)",
    "section": 1,
    "options": [
      { "text": "4", "isCorrect": true },
      { "text": "2", "isCorrect": false },
      { "text": "3", "isCorrect": false },
      { "text": "0", "isCorrect": false }
    ]
  },
  {
    "question_text": "Есеп шарты бойынша орындалу үшін, өзгеріс енгізілген дұрыс программа фрагменті (90-100 аралығы)",
    "section": 1,
    "options": [
      { "text": "for i in range(1,n*1): print(str(i),end='') x=int(input('-stydent baly='))", "isCorrect": false },
      { "text": "if x>=90 and x<=100: z+=1 print('90-100 ball algan sany = ',z)", "isCorrect": true },
      { "text": "for i in range(1,n-1): print(str(i),end='') x=int(input('-stydent baly='))", "isCorrect": false },
      { "text": "if x>=90 not x<=100: z+=1 print('90-100 ball algan sany = ',z)", "isCorrect": false }
    ]
  },
  {
    "question_text": "Программаға түзетулер жүргізілген соң 10 студенттің балы енгізілді: 85, 75, 90, 92, 100, 65, 91, 80, 70, 100. Есептің нәтижесі",
    "section": 1,
    "options": [
      { "text": "5", "isCorrect": true },
      { "text": "4", "isCorrect": false },
      { "text": "3", "isCorrect": false },
      { "text": "10", "isCorrect": false }
    ]
  },
  {
    "question_text": "Берілген төрт санның арифметикалық ортасын табу (A1=300, A2=50, A3=9, A4=3)",
    "section": 1,
    "options": [
      { "text": "=(A1+A2+A3+A4)*4", "isCorrect": false },
      { "text": "=СРЗНАЧ(A1:A4)", "isCorrect": true },
      { "text": "=СРЗНАЧ(A1+A4)", "isCorrect": false },
      { "text": "=(A1+A2+A3+A4)/4", "isCorrect": true },
      { "text": "=СРЗНАЧ(A1-A4)", "isCorrect": false },
      { "text": "=A1+A2+A3+A4/4", "isCorrect": false }
    ]
  },
  {
    "question_text": "37(10) санының екілік және сегіздік жүйедегі мән(-дер)і",
    "section": 1,
    "options": [
      { "text": "100101(2)", "isCorrect": true },
      { "text": "25(8)", "isCorrect": false },
      { "text": "45(8)", "isCorrect": true },
      { "text": "101111(2)", "isCorrect": false },
      { "text": "67(8)", "isCorrect": false },
      { "text": "101101(2)", "isCorrect": false }
    ]
  },
  {
    "question_text": "Startup(стартап)-ты жасау кезеңіне жатпайтынын көрсетіңіз",
    "section": 1,
    "options": [
      { "text": "ашық бета-нұсқа", "isCorrect": false },
      { "text": "seed-«егін егу»", "isCorrect": false },
      { "text": "прототип", "isCorrect": false },
      { "text": "дайын өнім", "isCorrect": true },
      { "text": "сәтті көшірме", "isCorrect": true },
      { "text": "альфа-нұсқа", "isCorrect": false }
    ]
  },
  {
    "question_text": "IP-мекенжайлардың бөлінуі",
    "section": 1,
    "options": [
      { "text": "статикалық", "isCorrect": true },
      { "text": "динамикалық", "isCorrect": true },
      { "text": "бір мекемелік", "isCorrect": false },
      { "text": "ауқымды", "isCorrect": false },
      { "text": "жергілікті", "isCorrect": false },
      { "text": "серверлік", "isCorrect": false }
    ]
  },
  {
    "question_text": "Ақпаратты қорғауды қамтамасыз ететін әдіс(-тер)",
    "section": 1,
    "options": [
      { "text": "ақпараттылық", "isCorrect": false },
      { "text": "тұтастық", "isCorrect": false },
      { "text": "бақылаушылық", "isCorrect": false },
      { "text": "ұйымдастырушылық", "isCorrect": true },
      { "text": "құқықтық", "isCorrect": true },
      { "text": "инженерлік-техникалық", "isCorrect": true }
    ]
  },
  {
    "question_text": "Қарапайым A және B пікірлерінің логикалық қосынды(лары)сы",
    "section": 1,
    "options": [
      { "text": "A∨B", "isCorrect": true },
      { "text": "A+B", "isCorrect": true },
      { "text": "A∧B", "isCorrect": false },
      { "text": "A or B", "isCorrect": true },
      { "text": "¬A", "isCorrect": false },
      { "text": "A&B", "isCorrect": false }
    ]
  },
  {
    "question_text": "html-кодта берілген мультимедиалық тег(-тер) (audio, source тегтері бар код)",
    "section": 1,
    "options": [
      { "text": "source", "isCorrect": true },
      { "text": "html", "isCorrect": false },
      { "text": "audio", "isCorrect": true },
      { "text": "sound", "isCorrect": false },
      { "text": "ogg", "isCorrect": false },
      { "text": "title", "isCorrect": false }
    ]
  },
  {
    "question_text": "Программа фрагментіне айнымалыға «Мемлекеттік» сөзін енгізгендегі нәтижесі(нәтижелері): s=input() / print(len(s*2)) / t=input() / number=int(t) / u=str(number)",
    "section": 1,
    "options": [
      { "text": "22", "isCorrect": true },
      { "text": "Мемлекеттік Мемлекеттік", "isCorrect": false },
      { "text": "True", "isCorrect": false },
      { "text": "2", "isCorrect": false },
      { "text": "False", "isCorrect": false },
      { "text": "Мемлекеттік", "isCorrect": false }
    ]
  },
  {
    "question_text": "НЕМЕСЕ логикалық элементтің сызба(-лары)сы",
    "section": 1,
    "options": [
      { "text": "A → & → A·B (AND элементі)", "isCorrect": false },
      { "text": "B варианты (суретте жоқ)", "isCorrect": false },
      { "text": "A,B → 1 → A+B (OR элементі, «1» белгісімен)", "isCorrect": true },
      { "text": "X → ○ → Y (NOT элементі)", "isCorrect": false },
      { "text": "X1,X2 → D-пішінді → Y (OR элементі, АҚШ стандарты)", "isCorrect": true },
      { "text": "A,B → & → A·B (AND элементі)", "isCorrect": false }
    ]
  },
  {
    "question_text": "MySQL-да қалалар туралы біркестелі деректер қоры құрылған. Осы кестеде қолданылуы мүмкін баған(-дар)",
    "section": 1,
    "options": [
      { "text": "сүйікті тағамы", "isCorrect": false },
      { "text": "қызметі", "isCorrect": false },
      { "text": "мемлекет", "isCorrect": true },
      { "text": "халық саны", "isCorrect": true },
      { "text": "шот балансы", "isCorrect": false },
      { "text": "қала", "isCorrect": true }
    ]
  }
]
"""

def insert_data():
    questions_data = json.loads(json_string)
    
    try:
        conn = psycopg2.connect(DB_URL)
        cur = conn.cursor()
        
        # 1. Create a Test First
        cur.execute("""
            INSERT INTO tests (title, subject, duration_minutes, description) 
            VALUES (%s, %s, %s, %s) RETURNING id;
        """, ("Информатикадан жиынтық тестілеу (ҰБТ формат)", "Информатика", 90, "Жаңа базадағы сұрақтар жинағы"))
        
        test_id = cur.fetchone()[0]
        print(f"Created new test with ID: {test_id}")
        
        # 2. Insert questions
        for q in questions_data:
            cur.execute("""
                INSERT INTO questions (test_id, section, question_text, options)
                VALUES (%s, %s, %s, %s);
            """, (test_id, q.get("section", 1), q["question_text"], json.dumps(q["options"], ensure_ascii=False)))
            
        conn.commit()
        cur.close()
        conn.close()
        print(f"Successfully inserted {len(questions_data)} questions into the database.")
    except Exception as e:
        print(f"Error inserting DB: {e}")
        sys.exit(1)

if __name__ == "__main__":
    insert_data()
