// Chapter 0 · Prologue: Meet Mei
// Text markers: [w:shown|key] new word · [p:shown|key] phrase · [g:shown] grammar spot
window.GM = window.GM || { missions: [] };
GM.missions.push({
  id: "m0", day: "Sat 12 Dec", title: `Meet Mei`, sub: `A new life in Frankfurt`,
  diary: { date: `12 December`, en: `I am writing this at the kitchen table. Well, it is not really a kitchen table: our new flat came without a kitchen, so we are using a camping table until Saturday. Pablo is building an IKEA cupboard and saying words in Spanish that I will not teach the kids. Nico is asking every five minutes when it will snow. Bao is sleeping, finally. Outside, it is dark at half past four. Welcome to Germany, Mei.`,
    zh: `我正坐在厨房桌子前写这篇日记。其实这不算真正的厨房桌子：我们的新公寓没有厨房，所以周六之前我们只能用一张露营桌。Pablo 正在组装宜家的柜子，嘴里说着一些我不会教给孩子们的西班牙语。Nico 每五分钟就问一次什么时候下雪。Bao 终于睡着了。外面，四点半天就黑了。欢迎来到德国，Mei。` },
  text: { title: `A New Life in Frankfurt`, paras: [
    { en: `Mei Chen comes from Shanghai, but this winter she [g:is living] in a small flat in Frankfurt. She [g:speaks] Shanghainese with her mother, Mandarin with her friends and English with her husband, Pablo, who grew up in Valencia. The family moved to Germany three weeks ago because Pablo got a job at a bank, and they are still [p:settling in|settle in].`,
      zh: `陈梅来自上海，但这个冬天她住在法兰克福的一间小公寓里。她和妈妈说上海话，和朋友说普通话，和在瓦伦西亚长大的丈夫 Pablo 说英语。三周前，因为 Pablo 在一家银行找到了工作，全家搬到了德国，他们还在慢慢安顿下来。` },
    { en: `Mei and Pablo have two children. Nico is four and [p:full of questions]. He [g:asks] “why?” about a hundred times a day, and he answers in whatever language comes first: “Mamá, why is it 黑 already?” Bao is one. She doesn’t talk much yet, but she [g:is learning] to walk this month, so nothing in the flat is safe.`,
      zh: `Mei 和 Pablo 有两个孩子。Nico 四岁，满脑子都是问题。他一天要问大约一百次“为什么”，而且哪种语言先冒出来就用哪种：“Mamá，为什么天已经黑了？” Bao 一岁。她还不怎么说话，但这个月正在学走路，所以家里没有任何东西是安全的。` },
    { en: `Life in Germany [w:surprises|surprise] Mei every day. Most shops close on Sundays, and on a Sunday you shouldn’t even [w:drill] a hole in the wall. People [g:recycle] almost everything: there are five different [w:bins|bin] in the [w:courtyard]. And in December it [g:gets] dark before five o’clock. “In Shanghai the streets are busy all night,” Mei tells Pablo. “Here, at eight o’clock, the whole street [g:is sleeping].”`,
      zh: `德国的生活每天都让 Mei 感到意外。大多数商店周日关门，而且周日你甚至不应该在墙上钻孔。人们几乎什么都回收：院子里有五种不同的垃圾桶。十二月不到五点天就黑了。“在上海，街上整夜都很热闹，”Mei 对 Pablo 说，“在这里，八点钟整条街就睡着了。”` },
    { en: `But Mei also sees the good things. The [w:neighbourhood] is quiet and green, and the playground is only two minutes away. Right now the whole city [g:is getting] ready for Christmas. There are paper stars in the windows, and the smell of roasted almonds [g:is coming] from the market in the old town. Nico wants to go there every single day.`,
      zh: `但 Mei 也看到了好的一面。这个街区安静又绿树成荫，游乐场走两分钟就到。现在整个城市都在为圣诞节做准备。窗户上贴着纸星星，老城区的市场飘来烤杏仁的香味。Nico 每天都想去那里。` },
    { en: `Sometimes Mei feels a little [w:homesick]. Her English is good but not perfect: she [g:understands] almost everything, but grammar [p:drives her crazy|drive somebody crazy]. So this month she [g:is keeping] a diary in English. Every evening, when the kids are finally asleep, she writes about her day: four cultures, two kids and one very confused Christmas.`,
      zh: `有时候 Mei 会有点想家。她的英语不错，但不完美：她几乎什么都听得懂，但语法让她抓狂。所以这个月她在用英语写日记。每天晚上，等孩子们终于睡着了，她就写下当天的事：四种文化、两个孩子，还有一个乱成一团的圣诞节。` }
  ] },
  vocab: {
    "settle in": { pos: `phrasal verb`, en: `To start to feel comfortable in a new home, job or place.`, zh: `安顿下来；适应（新环境）`, ex: `How are the kids settling in at the new Kita?` },
    "full of questions": { pos: `phrase`, en: `Asking a lot of questions all the time.`, zh: `满脑子问题；问题特别多`, ex: `Train is full of questions about trains, of course.` },
    "surprise": { pos: `verb`, en: `To make someone feel surprised because something is unexpected.`, zh: `使惊讶；出乎意料`, ex: `The price of the flat surprised us.` },
    "drill": { pos: `verb / noun`, en: `To make a hole with a machine (a drill).`, zh: `钻（孔）；电钻`, ex: `Please don’t drill on Sunday!` },
    "bin": { pos: `noun`, en: `A container for rubbish (US: trash can).`, zh: `垃圾桶`, ex: `Paper goes in the blue bin.` },
    "courtyard": { pos: `noun`, en: `An open space surrounded by buildings or walls.`, zh: `院子；庭院`, ex: `The kids play in the courtyard after lunch.` },
    "neighbourhood": { pos: `noun`, en: `The area of a town where you live, and the people there.`, zh: `街区；社区；邻里`, ex: `It’s a friendly neighbourhood with lots of young families.` },
    "homesick": { pos: `adjective`, en: `Sad because you are far away from your home and family.`, zh: `想家的；思乡的`, ex: `I feel homesick when I smell Shanghai food.` },
    "drive somebody crazy": { pos: `phrase (informal)`, en: `To make someone very annoyed or frustrated.`, zh: `把某人逼疯；让人抓狂`, ex: `The noise from the neighbours drives me crazy.` },
    "keep a diary": { pos: `phrase`, en: `To write about your day regularly in a book or notebook.`, zh: `记日记`, ex: `I kept a diary when I was a student.` }
  },
  qs: [
    { q: `Why did the family move to Germany?`, zh: `一家人为什么搬到德国？`, o: [`Pablo got a job at a bank.`, `Mei wanted to study German.`, `They wanted to live near family.`], a: 0 },
    { q: `Which language does Mei speak with her mother?`, zh: `Mei 和妈妈说哪种语言？`, o: [`Mandarin`, `Shanghainese`, `English`], a: 1 },
    { q: `What is Bao learning this month?`, zh: `Bao 这个月在学什么？`, o: [`To talk`, `To walk`, `To swim`], a: 1 },
    { q: `What surprises Mei about Sundays?`, zh: `关于周日，什么让 Mei 感到意外？`, o: [`Shops are closed and people must be quiet.`, `Everybody goes to church.`, `The trains are free.`], a: 0 },
    { q: `Why is Mei keeping a diary in English?`, zh: `Mei 为什么用英语写日记？`, o: [`Her teacher asked her to.`, `To practise her English, especially grammar.`, `To send it to her mother.`], a: 1 }
  ],
  gram: {
    title: `Present simple vs present continuous`, short: `Present simple = habits and facts. Present continuous (am/is/are + -ing) = now, or a temporary situation.`,
    intro: { en: `English has two present tenses. Ask yourself: is it always true (a habit, a fact), or is it happening now / only for a short time?`, zh: `英语有两个现在时。问问自己：这是一直如此的（习惯、事实），还是此刻正在发生／只是暂时的？` },
    points: [
      { h: `Present simple: habits, facts, routines`, en: `Use the base verb. With he / she / it, add -s. Negatives and questions use do / does.`, zh: `用动词原形。主语是 he / she / it 时加 -s。否定和疑问用 do / does。`, ex: [`Pablo works at a bank.`, `Nico asks “why?” a hundred times a day.`, `In December it gets dark before five.`, `Bao doesn’t talk much yet.`] },
      { h: `Present continuous: now and “around now”`, en: `am / is / are + verb-ing. For things happening at this moment, or temporary situations (this week, this month).`, zh: `am / is / are + 动词-ing。表示此刻正在发生，或暂时的情况（这周、这个月）。`, ex: [`Shh! Bao is sleeping.`, `This winter Mei is living in Frankfurt.`, `This month she is keeping a diary.`, `The city is getting ready for Christmas.`] },
      { h: `State verbs: no -ing`, en: `Verbs for thoughts, feelings and possession usually stay simple: know, understand, want, like, love, need, believe, belong, agree.`, zh: `表示想法、感受、拥有的“状态动词”通常不用进行时：know, understand, want, like, love, need, believe, belong, agree。`, ex: [`She understands almost everything. (not: is understanding)`, `Nico wants to go every day. (not: is wanting)`] }
    ],
    trap: { en: `Chinese verbs never change, so it’s easy to forget the -s: she speaks, he works, it gets. And don’t put “am/is” before a normal verb for habits: “I am work in a bank” ✗ → “I work in a bank” ✓. “I am agree” ✗ → “I agree” ✓.`, zh: `中文动词没有变化，所以很容易忘记 -s：she speaks, he works, it gets。描述习惯时，不要在普通动词前加 am/is：“I am work in a bank” ✗ → “I work in a bank” ✓。“I am agree” ✗ → “I agree” ✓。` },
    ex: [
      { t: "gap", q: `Pablo ___ at a bank in Frankfurt.`, o: [`works`, `is working`, `work`], a: 0, why: `A job is a permanent fact → present simple, with -s after “Pablo” (he).`, zh: `工作是长期事实 → 一般现在时，第三人称加 -s。` },
      { t: "gap", q: `Shh! Bao ___. Don’t wake her up.`, o: [`sleeps`, `is sleeping`, `sleep`], a: 1, why: `It’s happening right now → present continuous.`, zh: `此刻正在发生 → 现在进行时。` },
      { t: "gap", q: `Nico ___ “why?” a hundred times a day.`, o: [`asks`, `is asking`, `ask`], a: 0, why: `“A hundred times a day” is a habit → present simple.`, zh: `“一天一百次”是习惯 → 一般现在时。` },
      { t: "type", q: `Mei ___ (not / understand) German yet.`, a: [`doesn't understand`, `does not understand`], why: `“Understand” is a state verb (no -ing). Negative: doesn’t + base verb.`, zh: `understand 是状态动词，不用 -ing。否定：doesn’t + 动词原形。` },
      { t: "pick", o: [`I am agree with you.`, `I agree with you.`, `I agreeing with you.`], a: 1, why: `“Agree” is a verb, so we don’t need “am”.`, zh: `agree 本身就是动词，前面不用 am。` },
      { t: "spot", s: `She speak four languages.`, w: 1, fix: `She speaks four languages.`, why: `He / she / it → add -s.`, zh: `第三人称单数要加 -s。` },
      { t: "gap", q: `This month Mei ___ a diary in English.`, o: [`keeps`, `is keeping`], a: 1, why: `“This month” = a temporary situation → present continuous.`, zh: `“这个月”是暂时情况 → 现在进行时。` },
      { t: "gap", q: `In winter it ___ dark very early in Germany.`, o: [`gets`, `is getting`], a: 0, why: `A general fact that is always true → present simple.`, zh: `普遍事实 → 一般现在时。` },
      { t: "order", a: `The children are watching cartoons right now.`, why: `am/is/are + -ing, and “right now” at the end.`, zh: `am/is/are + -ing，“right now” 放在句末。` },
      { t: "type", q: `Look! It ___ (snow)!`, a: [`is snowing`, `'s snowing`], why: `“Look!” = happening now → is + snowing.`, zh: `“Look!” 表示正在发生 → is snowing。` },
      { t: "pick", o: [`I am wanting a coffee.`, `I want a coffee.`, `I wanting a coffee.`], a: 1, why: `“Want” is a state verb: no -ing.`, zh: `want 是状态动词，不用进行时。` },
      { t: "spot", s: `Pablo is work today until six.`, w: 2, fix: `Pablo is working today until six.`, why: `After “is” we need the -ing form.`, zh: `is 后面要用 -ing 形式。` },
      { t: "gap", q: `Do you ___ what I mean?`, o: [`know`, `knowing`, `knows`], a: 0, why: `After “do” → base verb. And “know” is a state verb.`, zh: `do 后面用动词原形；know 是状态动词。` },
      { t: "gap", q: `We usually ___ dinner at seven, but tonight we’re eating late.`, o: [`have`, `are having`], a: 0, why: `“Usually” = a routine → present simple.`, zh: `usually 表示日常习惯 → 一般现在时。` },
      { t: "order", a: `Bao is learning to walk this month.`, why: `A temporary process (“this month”) → present continuous.`, zh: `“这个月”的暂时过程 → 现在进行时。` }
    ]
  },
  local: [
    { en: `We’re still settling in.`, zh: `我们还在适应中。`, when: `When someone asks how the move is going.` },
    { en: `Sorry, my kids are a bit wild today!`, zh: `不好意思，我家孩子今天有点疯。`, when: `At the playground, at a café, on the tram…` },
    { en: `I’m from Shanghai, but we live in Frankfurt now.`, zh: `我是上海人，不过我们现在住在法兰克福。`, when: `Introducing yourself.` }
  ],
  wort: { de: `Hallo, ich bin neu hier.`, en: `Hi, I’m new here.`, zh: `你好，我是新来的。`, note: `Perfect for the first day at the Kita or with the neighbours.` },
  turn: { en: `Write 2–3 sentences about your family right now. Use one present simple and one present continuous.`, zh: `写 2–3 句话介绍你家现在的情况。用一个一般现在时，一个现在进行时。`,
    model: `Train is three and he loves trains. He asks a lot of questions every day. This week Fire Truck is learning to climb the stairs, so I am not sitting down much!`,
    check: [`Did you add -s after he / she / it?`, `Did you use am / is / are + -ing for “now” or “this week”?`, `No -ing with know, want, like, understand?`] }
});
