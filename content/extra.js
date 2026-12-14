// Chapter 0 · bosses, Advent calendar, ranks and achievements
GM.chapter = { n: 0, title: `Christmas ×4`, sub: `Mei’s first Christmas in Frankfurt` };

GM.bosses = [
  { id: "b1", day: "Sat 19 Dec", title: `The Real Santa`, sub: `From a bishop in today’s Turkey to Sinterklaas and the Coca-Cola Santa.`,
    listen: { title: `The Bishop and the Three Bags of Gold`, paras: [
      { en: `About seventeen hundred years ago, in a town called Myra, in what is now Turkey, there lived a young bishop called Nicholas. His parents had died when he was young and had left him a lot of money, but Nicholas didn’t want to be rich. He wanted to help people.`, zh: `大约一千七百年前，在一个叫米拉的小镇——也就是今天的土耳其——住着一位年轻的主教，名叫尼古拉。他的父母在他年轻时就去世了，给他留下了很多钱，但尼古拉不想做有钱人。他想帮助别人。` },
      { en: `In the same town lived a poor man with three daughters. In those days, a young woman needed money, called a dowry, to get married. The man had nothing, and he was desperate.`, zh: `同一个镇上住着一个穷人，他有三个女儿。那个年代，年轻女子结婚需要一笔钱，叫做嫁妆。这个人一无所有，非常绝望。` },
      { en: `One night, Nicholas walked quietly to the man’s house and threw a bag of gold through the open window. Then he disappeared. The next morning the family found the gold, and the oldest daughter could get married.`, zh: `一天夜里，尼古拉悄悄走到那户人家，把一袋金子从开着的窗户扔了进去，然后就消失了。第二天早上，这家人发现了金子，大女儿终于可以结婚了。` },
      { en: `A little later, Nicholas did the same thing again, for the second daughter. The father wanted to know who their secret friend was, so on the third night he waited by the window. When the third bag came in, he ran outside and caught Nicholas. Nicholas asked him to keep the secret: helping people, he said, is not something you do to get thanks.`, zh: `不久之后，尼古拉又为二女儿做了同样的事。父亲想知道这位神秘的朋友是谁，于是第三天晚上他守在窗边。第三袋金子扔进来时，他冲出去抓住了尼古拉。尼古拉请他保守秘密：他说，帮助别人不是为了得到感谢。` },
      { en: `In some versions of the story, the third bag fell into a stocking that was drying by the fire. That is why, many centuries later, children still hang up stockings or put out their shoes, and hope to find something inside. After his death, Nicholas became one of the most popular saints in Europe: the protector of children, sailors and merchants.`, zh: `在有些版本的故事里，第三袋金子掉进了一只挂在火炉边烘干的长袜里。这就是为什么许多世纪之后，孩子们仍然会挂起长袜或者把鞋子放在外面，希望在里面找到些什么。尼古拉去世后，成为欧洲最受欢迎的圣人之一：儿童、水手和商人的守护者。` }
    ] },
    read: { title: `How Santa Got His Red Coat`, paras: [
      { en: `Saint Nicholas’s Day, 6 December, was celebrated across Europe for centuries. In the Netherlands he became Sinterklaas: an old man with a long white beard, a red bishop’s robe and a tall hat, who still arrives by boat every November.`, zh: `12 月 6 日的圣尼古拉节在欧洲各地庆祝了几百年。在荷兰，他变成了 Sinterklaas：一位留着长长白胡子、穿着红色主教长袍、戴着高帽子的老人，直到今天每年十一月仍然坐船到来。` },
      { en: `In the 1600s, Dutch settlers brought Sinterklaas to New Amsterdam — the city we now call New York. Slowly, in English, the name changed to “Santa Claus”. In 1823, a poem called “A Visit from St. Nicholas” (“’Twas the night before Christmas…”) described him as a jolly, round little man in a sleigh pulled by eight reindeer, who came down the chimney on Christmas Eve.`, zh: `十七世纪，荷兰移民把 Sinterklaas 带到了新阿姆斯特丹——就是今天的纽约。在英语里，这个名字慢慢变成了“Santa Claus”。1823 年，一首名为《圣尼古拉来访》（“圣诞节前夜……”）的诗把他描写成一个快乐、圆滚滚的小个子，坐着八头驯鹿拉的雪橇，在平安夜从烟囱下来。` },
      { en: `In the 1860s, the cartoonist Thomas Nast drew Santa for Harper’s Weekly, a popular magazine. He gave Santa a home at the North Pole, a workshop full of elves and a list of good and bad children. His Santa often wore red, but sometimes brown or green.`, zh: `十九世纪六十年代，漫画家托马斯·纳斯特为当时很受欢迎的《哈泼斯周刊》画圣诞老人。他给圣诞老人安排了北极的家、一个满是小精灵的工作坊，还有一份好孩子和坏孩子的名单。他画的圣诞老人常穿红色，但有时也穿棕色或绿色。` },
      { en: `Many people believe that Coca-Cola invented the red Santa. This is a myth: red Santas existed long before. But in 1931 the company asked the artist Haddon Sundblom to paint Santa for its winter advertisements. For more than thirty years, his warm, friendly Santa in a red coat with white fur appeared everywhere, and that image became the Santa the whole world knows today.`, zh: `很多人以为是可口可乐发明了红衣圣诞老人。这是个误解：红衣圣诞老人早就存在了。不过 1931 年，这家公司请画家哈登·桑德布洛姆为冬季广告画圣诞老人。三十多年里，他笔下那个穿着白毛边红外套、温暖友善的圣诞老人随处可见，这个形象也成了今天全世界熟悉的圣诞老人。` },
      { en: `Meanwhile, Europe kept its own traditions. Germans have Nikolaus and the Christkind, Spanish children wait for the Kings, and in China, 圣诞老人 smiles from shop windows next to red lanterns. One bishop, seventeen centuries, and a lot of different coats.`, zh: `与此同时，欧洲保留了自己的传统。德国人有圣尼古拉和圣婴，西班牙孩子等待三王，而在中国，圣诞老人在商店橱窗里的红灯笼旁微笑。一位主教，十七个世纪，还有许多件不同的外套。` }
    ] },
    qs: [
      { q: `Where did Nicholas live?`, zh: `尼古拉住在哪里？`, o: [`In Myra, in today’s Turkey`, `In Rome`, `In Amsterdam`], a: 0 },
      { q: `Why did the poor man’s daughters need money?`, zh: `穷人的女儿们为什么需要钱？`, o: [`To travel`, `To get married (a dowry)`, `To buy a house`], a: 1 },
      { q: `How did Nicholas give the gold?`, zh: `尼古拉是怎么送金子的？`, o: [`He gave it in church.`, `He threw it through the window at night.`, `He sent it in a letter.`], a: 1 },
      { q: `What happened on the third night?`, zh: `第三天晚上发生了什么？`, o: [`The father caught Nicholas.`, `Nicholas didn’t come.`, `Someone stole the gold.`], a: 0 },
      { q: `Why do children hang up stockings, according to the story?`, zh: `根据故事，孩子们为什么挂长袜？`, o: [`A bag of gold fell into a stocking.`, `Stockings are warm.`, `Santa has cold feet.`], a: 0 },
      { q: `How does Sinterklaas arrive in the Netherlands?`, zh: `Sinterklaas 怎样到达荷兰？`, o: [`By sleigh`, `By boat`, `By train`], a: 1 },
      { q: `What did the 1823 poem describe?`, zh: `1823 年的那首诗描写了什么？`, o: [`A tall, thin bishop`, `A jolly little man with eight reindeer`, `A man in a green coat`], a: 1 },
      { q: `What did Thomas Nast add to the story?`, zh: `托马斯·纳斯特给故事加了什么？`, o: [`The North Pole, elves and a list`, `The red coat`, `The Christkind`], a: 0 },
      { q: `Did Coca-Cola invent the red Santa?`, zh: `红衣圣诞老人是可口可乐发明的吗？`, o: [`Yes, in 1931`, `No, red Santas existed before`, `Nobody knows`], a: 1 },
      { q: `Who brings presents to Spanish children, according to the text?`, zh: `根据文章，谁给西班牙孩子送礼物？`, o: [`Sinterklaas`, `The Kings`, `The Christkind`], a: 1 }
    ] },
  { id: "b2", day: "Sun 20 Dec", title: `The Christmas Video Call`, sub: `Grandma Lin in Shanghai and Abuela Carmen in Valencia, on the same call. In English.`,
    intro: { en: `Grandma Lin is learning English on her phone, so tonight everybody speaks English — slowly. You are Mei. Listen, and choose the best answer each time it’s your turn.`, zh: `外婆正在用手机学英语，所以今晚大家都说英语——慢慢说。你就是 Mei。认真听，每次轮到你时，选出最好的回答。` },
    call: [
      { who: "Carmen", en: `¡Hola, guapa! Can you hear me? I can only see your ceiling!`, zh: `你好，美女！听得到吗？我只能看到你家天花板！` },
      { who: "Mei", o: [`Sorry, Abuela! Is it better now?`, `Sorry, Abuela! Is it more good now?`, `Sorry, Abuela! It is better now?`], a: 0, why: `good → better. Questions: Is it…?` },
      { who: "Lin", en: `Mei, why is it so dark there? It’s only five o’clock!`, zh: `梅，你那边怎么这么黑？才五点钟！` },
      { who: "Mei", o: [`In winter it is getting dark at four here.`, `In winter it gets dark at four here.`, `In winter it get dark at four here.`], a: 1, why: `A general fact → present simple, with -s.` },
      { who: "Carmen", en: `Did the children like Nikolaus Day?`, zh: `孩子们喜欢圣尼古拉节吗？` },
      { who: "Mei", o: [`Yes! Nico find chocolate in his boot.`, `Yes! Nico found chocolate in his boot.`, `Yes! Nico has found chocolate in his boot last week.`], a: 1, why: `Finished past → found (irregular past simple).` },
      { who: "Lin", en: `Chocolate in a shoe? Is that clean?`, zh: `巧克力放在鞋里？干净吗？` },
      { who: "Mei", o: [`Don’t worry, he cleaned them first.`, `Don’t worry, he clean them first.`, `Don’t worry, he has cleaned them last night.`], a: 0, why: `Past simple: cleaned.` },
      { who: "Carmen", en: `And the Christmas market? Pablo says you drank Glühwein!`, zh: `圣诞市场呢？Pablo 说你喝了热红酒！` },
      { who: "Mei", o: [`Only a few. It had too many sugar for me.`, `Only a little. It had too much sugar for me.`, `Only a little. It had too much sugars.`], a: 1, why: `Uncountable → a little, too much sugar.` },
      { who: "Lin", en: `Have you bought the apples for Christmas Eve?`, zh: `平安夜的苹果买了吗？` },
      { who: "Mei", o: [`Yes, I have bought them yesterday. Nico’s teacher loved the idea.`, `Yes, I buyed them yesterday. Nico’s teacher loved the idea.`, `Yes, I bought them yesterday. Nico’s teacher loved the idea.`], a: 2, why: `“Yesterday” → past simple: bought.` },
      { who: "Pablo", en: `Abuela, Mei has already explained all our traditions to the Kita. She’s the expert now.`, zh: `奶奶，Mei 已经给幼儿园讲过我们所有的传统了。她现在是专家了。` },
      { who: "Lin", en: `Mei, what does Nico want for Christmas?`, zh: `梅，Nico 圣诞节想要什么？` },
      { who: "Mei", o: [`A fire engine bigger than his bed!`, `A fire engine more big than his bed!`, `A fire engine biggest than his bed!`], a: 0, why: `Comparative: bigger than.` },
      { who: "Carmen", en: `¡Ay, Dios mío! And where are you going to put it?`, zh: `天哪！你们要把它放哪儿？` },
      { who: "Mei", o: [`Good question. Our flat isn’t enough big.`, `Good question. Our flat isn’t big enough.`, `Good question. Our flat is too much small.`], a: 1, why: `Adjective + enough: big enough.` },
      { who: "Lin", en: `Is Bao walking yet?`, zh: `Bao 会走路了吗？` },
      { who: "Mei", o: [`She is learning. Look, she is standing up now!`, `She learns. Look, she stands up now!`, `She is learn. Look, she is stand up now!`], a: 0, why: `Happening now / this month → present continuous.` },
      { who: "Carmen", en: `¡Bravo, Bao! And Mei, your English is getting better every day.`, zh: `Bao 真棒！Mei，你的英语一天比一天好。` },
      { who: "Lin", en: `Yes! Better than mine.`, zh: `是啊！比我的好。` },
      { who: "Mei", o: [`Thank you! I practise every evening since this month.`, `Thank you! I have practised every evening this month.`, `Thank you! I am practising every evening since December.`], a: 1, why: `Unfinished time (this month), connected to now → present perfect.` },
      { who: "Lin", en: `圣诞快乐! Merry Christmas, everybody!`, zh: `圣诞快乐！大家圣诞快乐！` },
      { who: "Mei", o: [`Merry Christmas to both of you, and see you at Spring Festival!`, `Merry Christmas for the both of you, see you in a Spring Festival!`, `Merry Christmas to both of you, and see you in the Spring Festival!`], a: 0, why: `“to both of you” and festivals usually without “the”: at Spring Festival.` }
    ],
    qs: [
      { q: `What could Abuela Carmen see at the start of the call?`, zh: `通话一开始，Carmen 奶奶能看到什么？`, o: [`Only the ceiling`, `The Christmas tree`, `Bao`], a: 0 },
      { q: `Why was Grandma Lin surprised?`, zh: `外婆为什么感到惊讶？`, o: [`It was dark at five o’clock.`, `It was snowing.`, `Nico was speaking German.`], a: 0 },
      { q: `What was Grandma Lin worried about?`, zh: `外婆担心什么？`, o: [`Chocolate in a shoe`, `The price of apples`, `The cold weather`], a: 0 },
      { q: `What does Pablo say about Mei?`, zh: `Pablo 怎么评价 Mei？`, o: [`She’s the expert now.`, `She can’t cook.`, `She’s very tired.`], a: 0 },
      { q: `What is Bao doing?`, zh: `Bao 在做什么？`, o: [`Learning to walk`, `Talking a lot`, `Sleeping`], a: 0 },
      { q: `Why does everybody speak English on the call?`, zh: `为什么通话里大家都说英语？`, o: [`Grandma Lin is learning English too.`, `Pablo doesn’t speak Chinese.`, `The phone only works in English.`], a: 0 }
    ] }
];

GM.ranks = [[0, `Tourist`], [400, `Visitor`], [1000, `Newcomer`], [1800, `Neighbour`], [2800, `Local`], [4000, `Insider`], [5500, `Ambassador`], [7500, `Global Mum`]];

// Advent calendar: door n opens on n December if its task is done (12–25 December).
GM.advent = {
  12: { t: `First Snowflake`, how: `Finish the Prologue: Meet Mei.`, kind: "text", treat: `German word of the day: die Schneeflocke = the snowflake (雪花). And der Schnee = the snow. Nico has asked “Wann schneit es?” (When will it snow?) eleven times today.` },
  13: { t: `Boots by the Door`, how: `Finish Mission 1: Boots by the Door.`, kind: "song", treat: `O Christmas tree, O Christmas tree,\nHow lovely are thy branches!\nNot only green in summer’s heat,\nBut also winter’s snow and sleet.\nO Christmas tree, O Christmas tree,\nHow lovely are thy branches!\n\n(In German: “O Tannenbaum, o Tannenbaum, wie grün sind deine Blätter…”)` },
  14: { t: `Glühwein Ready`, how: `Finish Mission 2: Glühwein & Gingerbread.`, kind: "text", treat: `Bethmännchen to bake with Train (about 30 pieces)\n\n• 200 g marzipan\n• 75 g ground almonds\n• 50 g icing sugar\n• 1 egg (white for the dough, yolk for brushing)\n• about 45 blanched almonds, cut in half\n\n1. Heat the oven to 150 °C. Knead the marzipan, ground almonds, icing sugar and the egg white into a smooth dough.\n2. Roll small balls, the size of a walnut.\n3. Train’s job: press three almond halves onto the sides of each ball.\n4. Brush with the egg yolk mixed with a little water.\n5. Bake for 12–15 minutes, until golden. Fire Truck’s job: tasting.` },
  15: { t: `Lottery Winner`, how: `Finish Mission 3: Three Kings and a Lottery.`, kind: "text", treat: `El Gordo has been played every year since 1812, even during wars. A full ticket costs 200 euros, so people buy a “décimo” — one tenth — for 20 euros. The top prize for one décimo is 400,000 euros. The draw lasts about four hours, and the children of San Ildefonso school sing every number.` },
  16: { t: `Peace Apple`, how: `Finish Mission 4: Apples on Christmas Eve.`, kind: "text", treat: `Chinese is full of food puns, and now you can explain them in English:\n\n• 苹果 (píngguǒ) sounds like 平安 (píng’ān) → “peace”.\n• 鱼 (yú, fish) sounds like 余 (yú) → “surplus”: may you have more than enough every year.\n• 年糕 (niángāo, rice cake) sounds like 年高 → “higher every year”.\n\nUseful sentence: “It’s a pun: the word for apple sounds like the word for peace.”` },
  17: { t: `Santa’s Little Helper`, how: `Finish Mission 5: Gift Overload.`, kind: "text", treat: `Five ways to say thank you for a present:\n\n1. “Oh, you shouldn’t have!” (= it’s too generous)\n2. “It’s exactly what I wanted.”\n3. “How thoughtful of you!”\n4. “The kids are going to love it.”\n5. “I’ll think of you every time I use it.”` },
  18: { t: `Grammar Elf`, how: `Do 15 exercises in the Grammar Gym.`, kind: "colour", treat: `A Christmas colouring page for Fire Truck. Take a screenshot and print it, or let Train colour it on paper!` },
  19: { t: `Myth Buster`, how: `Beat Boss 1: The Real Santa.`, kind: "text", treat: `Santa around the world:\n\n• English: Santa Claus / Father Christmas\n• German: der Weihnachtsmann\n• Spanish: Papá Noel\n• Chinese: 圣诞老人 (Christmas old man)\n• French: le Père Noël\n• Italian: Babbo Natale\n• Dutch: de Kerstman (and Sinterklaas on 5 December)\n• Portuguese: Pai Natal\n• Finnish: Joulupukki (“the Christmas goat”!)\n• Russian: Ded Moroz (Grandfather Frost)` },
  20: { t: `Family on the Line`, how: `Beat Boss 2: The Christmas Video Call.`, kind: "frame", treat: `A golden frame for your fridge. Go and have a look!` },
  21: { t: `Shortest Day`, how: `Do any lesson, review or exercise on 21 December or later.`, kind: "text", treat: `21 December is the winter solstice — die Wintersonnenwende. In Frankfurt the sun rises at about 8:20 and sets at about 16:25: only 8 hours of daylight. In Shanghai you get about 10 hours. In Chinese tradition it’s 冬至, when many families eat 汤圆 or 饺子. From tomorrow, the days get longer!` },
  22: { t: `Card Writer`, how: `Write a Christmas message in English (at least 15 words) behind this door.`, kind: "card", treat: `Ideas for Christmas cards:\n\n• “Wishing you a warm and peaceful Christmas and a happy New Year.”\n• “Merry Christmas from our little family in Frankfurt! We miss you.”\n• “Thank you for everything this year. Have a wonderful Christmas!”\n• “Season’s greetings!” (good for colleagues)` },
  23: { t: `Snowstorm`, how: `Review 50 flashcards in total.`, kind: "song", treat: `Deck the halls with boughs of holly,\nFa la la la la, la la la la!\n’Tis the season to be jolly,\nFa la la la la, la la la la!\nDon we now our gay apparel,\nFa la la, la la la, la la la!\nTroll the ancient Yuletide carol,\nFa la la la la, la la la la!\n\n(holly = 冬青 · jolly = happy · apparel = clothes · Yuletide = Christmas time)` },
  24: { t: `Christmas Eve Scholar`, how: `Be active on 24 December or later.`, kind: "letter", treat: `Dear friend,\n\nIt’s Christmas Eve in Frankfurt. The Christkind is coming tonight, Papá Noel tomorrow, the Kings in January and the red envelopes in February. Nico thinks he lives in the best country in the world. Bao is asleep in her new cardboard box.\n\nThank you for reading my diary every day. Your English is better than you think — I hope you know that.\n\nNext year we have a lot to talk about: bilingual kids, tiger mums, German flats without kitchens… I’ll be here.\n\nMerry Christmas, 圣诞快乐, Feliz Navidad, Frohe Weihnachten!\n\nMei` },
  25: { t: `The Child Is Born`, how: `Be active on 25 December (Christmas Day).`, kind: "nativity",
    treat: `Merry Christmas! Today Christians all over the world remember the birth of Jesus. For hundreds of years before that night in Bethlehem, the prophets of Israel had spoken about a child who would come.

THE PROPHECIES
• About 1,000 years before: God promised King David that one of his descendants would have a kingdom that would last for ever (2 Samuel 7).
• About 700 years before, the prophet Isaiah wrote: “The virgin will become pregnant and give birth to a son, and she will call him Immanuel” — which means “God with us” (Isaiah 7:14).
• Isaiah also wrote: “A child is born for us, a son is given to us … and he will be called Wonderful Counsellor, Mighty God, Everlasting Father, Prince of Peace” (Isaiah 9:6).
• The prophet Micah named the town: “But you, Bethlehem, although you are small among the towns of Judah, out of you will come a ruler for Israel” (Micah 5:2).
• Even older words spoke of “a star that will come out of Jacob” (Numbers 24:17), and of kings from far away who would bring gifts of gold and incense (Psalm 72, Isaiah 60).

HOW IT HAPPENED
In Nazareth, the angel Gabriel visited a young woman called Mary and told her that she would have a son. Mary was afraid, but she answered: “I am the Lord’s servant. Let it happen as you have said.” Mary was engaged to Joseph, a carpenter from the family of King David.

Then the Roman emperor, Caesar Augustus, ordered a census, and everyone had to go to their family’s home town. So Joseph and Mary, who was expecting her baby, travelled about 150 kilometres to Bethlehem: the town Micah had named. There was no room for them at the inn. That night Mary gave birth to her first son, wrapped him in cloth and laid him in a manger, the box where animals eat.

In the fields nearby, shepherds were watching their sheep. An angel appeared and said: “Don’t be afraid. I bring you good news of great joy for all the people. Today in the town of David a Saviour has been born for you.” Suddenly many angels were singing: “Glory to God in the highest, and peace on earth.” The shepherds hurried to Bethlehem and found the baby, just as the angel had said.

Later, wise men from the East followed a star to Bethlehem and brought gold, frankincense and myrrh. In Spain they are the Reyes Magos, who still bring presents on 6 January.

Words for today: the Nativity = the birth of Jesus · a prophecy = words that say what will happen · a manger = a box for animals’ food · a shepherd = a person who looks after sheep · a census = an official count of people · frankincense and myrrh = sweet-smelling resins, precious gifts in ancient times.`,
    zh: `圣诞快乐！今天，世界各地的基督徒纪念耶稣的诞生。在伯利恒的那一夜之前几百年，以色列的先知们就已经说到一个将要来临的孩子。

预言
• 大约一千年前：神应许大卫王，他的一位后裔将拥有一个永远长存的国度（撒母耳记下 7 章）。
• 大约七百年前，先知以赛亚写道：“必有童女怀孕生子，给他起名叫以马内利”，意思是“神与我们同在”（以赛亚书 7:14）。
• 以赛亚还写道：“因有一婴孩为我们而生，有一子赐给我们……他名称为奇妙、策士、全能的神、永在的父、和平的君”（以赛亚书 9:6）。
• 先知弥迦说出了那座城的名字：“伯利恒啊，你在犹大诸城中为小，将来必有一位从你那里出来，为我作以色列的掌权者”（弥迦书 5:2）。
• 更古老的经文说到“有星要出于雅各”（民数记 24:17），还说远方的君王要带着金子和乳香来献礼（诗篇 72 篇、以赛亚书 60 章）。

事情是怎样发生的
在拿撒勒，天使加百列来到一位名叫玛利亚的年轻女子那里，告诉她将要生一个儿子。玛利亚很害怕，但她回答说：“我是主的使女，情愿照你的话成就在我身上。”玛利亚已经许配给约瑟，他是大卫家族的一位木匠。

后来，罗马皇帝凯撒奥古斯都下令登记户口，人人都要回到自己家族的故乡。于是约瑟和怀着孩子的玛利亚走了大约 150 公里，来到伯利恒——正是弥迦说过的那座城。客店里没有他们的地方。那天夜里，玛利亚生下了头胎的儿子，用布包起来，放在马槽里，就是给牲口吃食的槽。

附近的田野里，牧羊人正在看守羊群。一位天使向他们显现，说：“不要惧怕！我报给你们大喜的信息，是关乎万民的：今天在大卫的城里，为你们生了救主。”忽然有许多天使一起歌唱：“在至高之处荣耀归于神，在地上平安归于人。”牧羊人急忙赶到伯利恒，找到了那个婴孩，正如天使所说的。

后来，东方的博士跟着一颗星来到伯利恒，献上黄金、乳香和没药。在西班牙，他们就是“三王”（Reyes Magos），至今仍在 1 月 6 日给孩子们带来礼物。

今天的单词：the Nativity = 耶稣诞生 · a prophecy = 预言 · a manger = 马槽 · a shepherd = 牧羊人 · a census = 人口普查 · frankincense and myrrh = 乳香和没药` }
};

GM.achievements = [
  { id: "owl", t: `Night Owl Mum`, d: `A lesson after 9 p.m.` },
  { id: "early", t: `Before the Chaos`, d: `A lesson before 7 a.m.` },
  { id: "nap", t: `Nap Time Hero`, d: `A lesson between 1 and 3 p.m.` },
  { id: "week", t: `First Week`, d: `7-day streak` },
  { id: "unstop", t: `Unstoppable`, d: `30-day streak` },
  { id: "words", t: `Word Collector`, d: `50 words in your flashcards` },
  { id: "gym", t: `Grammar Nerd`, d: `100 exercises in the Grammar Gym` },
  { id: "tiger", t: `Tiger Mum`, d: `100% in a chapter exam` },
  { id: "boss", t: `Boss Slayer`, d: `Beat your first boss` },
  { id: "ch0", t: `Christmas ×4`, d: `Pass the Chapter 0 exam` },
  { id: "frau", t: `Frau Ordnung Defeated`, d: `Beat the neighbour boss (Act I)` },
  { id: "global", t: `Global Mum`, d: `Finish the whole journey` }
];

GM.journey = [
  { act: `CHAPTER 0 · RIGHT NOW` }, { n: 0, t: `Christmas ×4` },
  { act: `ACT I · HOME` }, { n: 1, t: `Three Languages, One Home` }, { n: 2, t: `Tiger Mum vs Mamá vs Mutti` }, { n: 3, t: `Willkommen! First Week in Germany` },
  { act: `ACT II · MUM LIFE AROUND THE WORLD` }, { n: 4, t: `Born Abroad` }, { n: 5, t: `Kinderarzt: Health & Doctors` }, { n: 6, t: `Kita, Schule & Schultüte` }, { n: 7, t: `Food Fights` }, { n: 8, t: `Working Mum Abroad` },
  { act: `ACT III · DEUTSCHLAND DEEP DIVE` }, { n: 9, t: `Made in Germany` }, { n: 10, t: `A Year of German Festivals` }, { n: 11, t: `The Unwritten Rules` }, { n: 12, t: `Germany’s Story` }, { n: 13, t: `Weekend Adventures` },
  { act: `ACT IV · GLOBAL FAMILY` }, { n: 14, t: `Roots: Keeping Chinese Alive` }, { n: 15, t: `¡Olé! The Spanish Side` }, { n: 16, t: `Global Mum` }
];
