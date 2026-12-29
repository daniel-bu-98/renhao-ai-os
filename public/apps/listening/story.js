'use strict';

// A choice, not a speech recognizer, determines Alex's next line.
const encounters = {
  gate: {
    audio: 'Hey, sorry! Can I cut through campus to get to the metro, or do I have to go all the way around?',
    meaning: '不好意思，去地铁站能从校园里穿过去吗？还是得绕一大圈？',
    again: ['Oh, sure! Is there a shortcut through campus to the metro?', '当然。学校里有没有去地铁站的近路？'],
    phrase: ['cut through campus', '从校园里抄近路', '他知道要去哪儿，不确定的是能不能从校园里穿过去。'],
    choices: [
      ['我也顺路，带他一起走', "Actually, I'm heading that way too. I can show you.", 'walk'],
      ['给他指路，我还有事', 'Yeah, you can cut through. Just walk straight past the library.', 'point'],
    ],
  },
  walk: {
    audio: "Thanks for walking with me! I'm Alex, by the way. Do you wanna grab a coffee tomorrow?",
    meaning: '谢谢你陪我走这段路！对了，我叫 Alex。明天想一起喝杯咖啡吗？',
    again: ['Sorry, I mean, are you free for coffee tomorrow?', '我是说，明天有空一起喝咖啡吗？'],
    phrase: ['grab a coffee', '一起喝杯咖啡', '在这里是很随意的邀请，不是在催你去买咖啡。'],
    choices: [],
  },
  point: {
    audio: "Past the library. Got it! I'm Alex. Can I get you a coffee tomorrow to say thanks?",
    meaning: '经过图书馆，明白了！我叫 Alex。明天能请你喝杯咖啡，表示感谢吗？',
    again: ["I'd like to buy you a coffee. How about tomorrow?", '我想请你喝咖啡。明天怎么样？'],
    phrase: ['get you a coffee', '请你喝杯咖啡', '他已经听懂了路线。后半句是邀请，不是接着问路。'],
    choices: [],
  },
  coffee: {
    audio: "Hey, are we still on for coffee at three? I was thinking we could meet by the library.",
    meaning: '嗨，咱们三点喝咖啡的约定还算数吗？我想我们可以在图书馆旁边见。',
    again: ['Just checking. Are we meeting at three today?', '我想确认下，今天是三点见吗？'],
    phrase: ['still on for coffee', '喝咖啡的约定还算数吗', '听到 still on，是在确认已有的安排，而不是发起新邀请。'],
    choices: [
      ['照旧，图书馆见', "Yeah, we're still on. See you by the library!", 'see'],
      ['会迟到，推迟半小时', "I'm running late. Could we do three thirty instead?", 'later'],
    ],
  },
  shortcut: {
    audio: "Hey, it's Alex! Quick question. Can I cut through the courtyard to get to the library?",
    meaning: '嗨，我是 Alex！想问一下，去图书馆能从院子里穿过去吗？',
    again: ["Is it okay to walk across the courtyard? I'm trying to get to the library.", '可以从院子里穿过去吗？我要去图书馆。'],
    phrase: ['cut through the courtyard', '从院子里抄近路', '昨天是穿过校园，今天是穿过院子。换了目的地，问的还是同一件事。'],
    choices: [
      ['可以，出口就在左手边', 'Yep! The exit is on your left.', 'left'],
      ['不行，今天得绕过去', "The gate's locked today. You'll have to go around.", 'around'],
    ],
  },
};
encounters.walk.choices = encounters.point.choices = [
  ['好啊，明天下午三点？', 'Sure! How about three tomorrow afternoon?', 'yes'],
  ['明天有课，下次吧', "I've got class tomorrow. Can I take a rain check?", 'rain'],
];
const endings = {
  yes: ['Three sounds good! Let me get your number. I’ll text you.', '三点可以！留个号码吧，我回头给你发消息。', '你们约好了明天见。', 'coffee'],
  rain: ['Of course! Can we stay in touch? I’m still finding my way around here.', '当然！以后保持联系好吗？我还不太认识这附近的路。', '你们互留了联系方式。', 'shortcut'],
  see: ['Great! I’ll be by the front steps.', '好！我会在正门的台阶旁等你。', '三点，图书馆门口见。'],
  later: ['No rush! Three thirty works for me.', '别急！三点半我也可以。', '见面改到了三点半。'],
  left: ['On my left. Got it. Thanks again!', '左手边，明白了。再次感谢！', '这一次，Alex 找到了近路。'],
  around: ['Oh, good to know. You just saved me a trip!', '还好你告诉我了，省得我白跑一趟！', 'Alex 少走了一段冤枉路。'],
};
const cast = {
  Alex: ['am_fenrir','刚来上海的交换生，喜欢走街串巷。'],
  Mia: ['bf_emma','在校园咖啡馆帮忙的同学，喜欢结交新朋友。'],
  Sam: ['bm_george','摄影社成员，总在追逐傍晚的光线。'],
};
// Each scene is also playable independently. The two versions of scene 2 remember the invitation.
function turn(id, who, text, meaning, again, phrase, choices) {
  encounters[id]={who,audio:text,meaning,again,phrase,choices};
}
function finish(id, who, text, meaning, summary){endings[id]=[text,meaning,summary,null,who];}
turn('order','Mia',"Hey, Alex is saving us a table outside. What can I get you? The iced latte's on the house today.",
  '嗨，Alex 在外面帮我们占了桌。你喝什么？今天冰拿铁免费。',
  ["Would you like a free iced latte, or something else?",'要一杯免费的冰拿铁，还是喝点别的？'],
  ['on the house','店里请客','不是在屋子里，而是费用由店家承担。'],[
    ['来一杯冰拿铁，少冰',"I'll have the iced latte, please. Easy on the ice.",'milk'],
    ['我不喝咖啡，想要茶',"I don't drink coffee. Do you have any tea?",'tea'],
  ]);
turn('milk','Mia',"Sure. We're out of regular milk, though. Is oat milk okay, or would you prefer soy?",'没问题。不过普通牛奶刚用完。燕麦奶可以吗，还是想要豆奶？',
  ['We only have oat milk and soy milk left. Which would you like?','只剩燕麦奶和豆奶了。你喜欢哪种？'],
  ['out of regular milk','普通牛奶用完了','听到 out of，先确认缺了什么，再听替代选项。'],[
    ['燕麦奶可以','Oat milk works for me, thanks!','oat'],['换成豆奶',"Could I get soy milk instead?",'soy'],
  ]);
turn('tea','Mia',"We've got green tea and peach tea. The peach one's a little on the sweet side.",'有绿茶和蜜桃茶。蜜桃茶偏甜。',
  ['Would you like green tea or sweet peach tea?','你想喝绿茶还是甜蜜桃茶？'],
  ['on the sweet side','味道偏甜','on the ... side 是委婉描述某种特点的说法。'],[
    ['绿茶，不加糖','Green tea, please. No sugar.','green'],['就想喝甜的','Something sweet sounds great. Peach tea, please.','peach'],
  ]);
for(const [id,drink,zh] of [['oat','An oat latte','燕麦拿铁'],['soy','A soy latte','豆奶拿铁'],['green','Green tea','绿茶'],['peach','Peach tea','蜜桃茶']])
  finish(id,'Mia',`${drink} it is. I'm Mia, by the way. I'll join you outside in a minute.`,`那就${zh}。对了，我叫 Mia。一会儿我去外面找你们。`,'Mia 也要来一起坐。');
turn('seat','Alex',"There you are! Mind if Mia joins us? She just got off work.",'你来啦！介意 Mia 和我们一起坐吗？她刚下班。',
  ['Can Mia sit with us?','Mia 可以跟我们一起坐吗？'],
  ['Mind if Mia joins us','介意 Mia 加入吗','不介意时可以说 Not at all，再邀请她坐下。'],[
    ['不介意，请她坐','Not at all! Have a seat, Mia.','plans'],['去拿另一把椅子',"Of course she can. I'll grab another chair.",'plans'],
  ]);
turn('plans','Mia',"Thanks! A friend of mine's doing a photo walk later. Are you two up for it?",'谢谢！我有个朋友待会儿要出去边走边拍。你们俩想去吗？',
  ["Do you feel like taking some photos together this afternoon?",'今天下午想一起去拍点照片吗？'],
  ['up for it','有兴趣参加吗','up for 在问意愿。it 指前面说的摄影散步。'],[
    ['很想去，问几点出发',"I'd love to! What time are we heading out?",'when'],['没有相机，手机可以吗',"I only have my phone. Is that okay?",'phone'],
  ]);
finish('when','Mia',"At four. Let's meet Sam by the fountain.",'四点。我们去喷泉边找 Sam。','四点，喷泉边碰头。');
finish('phone','Mia',"Absolutely! Sam shoots on his phone, too. Fountain at four?",'当然！Sam 也用手机拍。四点喷泉边见？','手机就够了，四点见。');
turn('photo','Sam',"Hi, I'm Sam! Before we head out, could you get a shot of us with the fountain in the background?",'嗨，我是 Sam！走之前能给我们拍张照吗？把喷泉也拍进去。',
  ['Could you take our picture in front of the fountain?','能给我们在喷泉前拍张照吗？'],
  ['get a shot of us','给我们拍张照','shot 在这里是一张照片。with 后面是他对取景的要求。'],[
    ['请大家往左一步',"Sure. Could you all take a step to the left?",'frame'],['请大家靠近一点',"Sure. Could you move a little closer together?",'frame'],
  ]);
turn('frame','Sam',"Looks great! Could you take one more, just in case? I think I blinked.",'很棒！保险起见能再拍一张吗？我好像眨眼了。',
  ['I might have closed my eyes. Can we try again?','我可能闭眼了。能再来一次吗？'],
  ['just in case','以防万一','这里不是嫌弃第一张，只是想多留一张备用。'],[
    ['再来一张，倒数三秒','Of course! Three, two, one!','snap'],['换成横着拍',"Sure. I'll take this one sideways.",'wide'],
  ]);
finish('snap','Sam',"Perfect. Everyone's eyes are open this time!",'完美。这回大家都睁着眼！','你给大家拍了一张合照。');
finish('wide','Sam',"Nice! Now you can see the whole fountain.",'不错！现在能看见整个喷泉了。','整座喷泉都入镜了。');
turn('park','Sam',"We could cut through the park to save ten minutes. Unless you'd rather take the scenic route?",'可以从公园穿过去省十分钟。还是你更想走风景好的那条路？',
  ['Would you prefer the shortcut or the longer walk by the water?','想抄近路，还是沿着水边多走一段？'],
  ['cut through the park','穿过公园抄近路','校门口的 cut through 又出现了。这次还给了你另一条路线。'],[
    ['时间紧，走近路',"We're short on time. Let's cut through the park.",'gateclosed'],['想看风景，沿河走',"Let's take the scenic route. I love the river.",'river'],
  ]);
turn('gateclosed','Sam',"Hang on, that gate's locked. There's another way in just past the bridge.",'等等，那扇门锁了。过了桥就有另一个入口。',
  ["This entrance is closed. Let's try the one on the other side of the bridge.",'这边入口关了，试试桥对面的那个吧。'],
  ['just past the bridge','刚过桥的地方','past 表示经过某个地标，不是停在地标前面。'],[
    ['确认要先过桥','So we cross the bridge first, right?','cross'],['请他带路',"I don't know this part of town. Could you lead the way?",'lead'],
  ]);
turn('river','Sam',"See that bench by the water? We can stop there for a bit if you like.",'看见水边那条长椅了吗？想歇歇的话，我们可以在那里停一会儿。',
  ['Want to sit down by the river for a few minutes?','想在河边坐几分钟吗？'],
  ['for a bit','一小会儿','这里的 bit 表示很短的一段时间。'],[
    ['好，坐一会儿',"Sounds good. Let's take a short break.",'bench'],['想在日落前赶到',"Let's keep going. I don't want to miss the sunset.",'go'],
  ]);
finish('cross','Sam',"Exactly. Then we'll be right by the lookout.",'对，然后就到观景台旁边了。','过了桥，观景台就在眼前。');
finish('lead','Sam',"Sure! Follow me. The lookout's just ahead.",'好！跟我来。前面就是观景台。','Sam 带你找到了入口。');
finish('bench','Sam',"We've got time. The lookout's only five minutes away.",'来得及。去观景台只要五分钟。','你们在河边歇了一会儿。');
finish('go','Sam',"Good call. The light's perfect right now.",'好主意。现在的光线刚刚好。','你们赶上了傍晚的好光线。');
turn('sunset','Mia',"We made it! Hey, are we still on for the photo club meetup next Friday?",'我们赶上了！下周五摄影社的聚会还是照常吗？',
  ['Are we still meeting up with the photo club next Friday?','下周五还和摄影社的大家见面吗？'],
  ['still on for','约定还算数吗','不只可以确认喝咖啡的约定，还可以确认聚会和工作安排。'],[
    ['照常，问她几点方便',"Yeah, we're still on! What time works for you?",'time'],['周五不行，改周末',"I can't make it on Friday. How about the weekend?",'weekend'],
  ]);
turn('time','Mia',"How about half past five? We can grab a bite before the meeting.",'五点半怎么样？我们可以在聚会前吃点东西。',
  ['Do you want to eat together at five thirty?','五点半一起吃点东西吗？'],
  ['grab a bite','随便吃点东西','从 grab a coffee 到 grab a bite，都是很随意的邀请。'],[
    ['好啊，校门口见',"Sounds good. See you at the main gate!",'friday'],['聚会时再碰头',"I'll skip dinner, but I'll see you at the meeting.",'meet'],
  ]);
turn('weekend','Mia',"The club only meets on Fridays, but we could go out for photos on Sunday instead.",'摄影社只在周五聚会，但我们可以改成周日一起出去拍照。',
  ["How about a photo walk on Sunday, just us?",'要不周日我们自己出去拍照？'],
  ['on Sunday instead','改到周日','instead 在句尾提出替代方案。摄影社的时间并没有改变。'],[
    ['周日早上可以',"Sunday morning works for me.",'sunday'],['过两天再确认',"Can I get back to you in a couple of days?",'wait'],
  ]);
finish('friday','Mia',"See you there! I'll send you today's pictures tonight.",'到时候见！今晚我把今天的照片发给你。','下周五，还是那个校门口。');
finish('meet','Mia',"See you at the club, then. Don't forget the pictures!",'那就在摄影社见。别忘了带照片！','下周五，摄影社见。');
finish('sunday','Mia',"Sunday morning it is. I'll bring the coffee!",'那就周日早上。我来带咖啡！','又一次咖啡之约。');
finish('wait','Mia',"Of course! Just drop me a line when you know.",'当然！确定了给我发个消息就好。','你们留了个下次再聊的约定。');
const chapters = [
  ['gate','校门口的相遇','周五 16:30','校园门口','刚下课，一位交换生叫住了你。','听懂问路，回应邀请','campus'],
  ['coffee','第二天的语音','周六 14:40','图书馆','手机亮了，是昨天认识的 Alex。','确认时间与地点','library'],
  ['order','一杯意外的拿铁','周日 15:10','校园咖啡馆','周日下午，你在校园咖啡馆遇到 Alex 和 Mia。','点单和临时换饮品','cafe'],
  ['seat','多一把椅子','周日 15:30','咖啡馆露台','Mia 下班了，Alex 朝她招了招手。','加入聊天，回应邀约','terrace'],
  ['photo','喷泉边的合照','周日 16:00','校园广场','摄影社的 Sam 把手机递给了你。','听懂请求，给出指示','fountain'],
  ['park','日落前的岔路','周日 17:10','滨河公园','夕阳快落下了，Sam 指向了路口。','比较路线，应对变化','park'],
  ['sunset','下次见，上海','周日 17:45','江边观景台','在天色暗下去之前，Mia 还有个问题。','确认约定，提议改期','sunset'],
].map(([id,name,time,place,setup,skill,art])=>({id,name,time,place,setup,skill,art}));
const speaker=id=>encounters[id]?.who || endings[id]?.[4] || 'Alex';
const feedbackTags = ['没听清', '接不上话', '不够自然', '操作不便', '有帮助', '想练的场景'];
const touchpoints = {
  intro:'初次见面', gate:'校门口问路', walk:'同行后的邀请', point:'指路后的邀请',
  meeting:'约好喝咖啡', postponing:'婉拒邀请', message:'收到语音', coffee:'确认时间',
  shortcut:'又一次问路', finish:'故事结束', memories:'回忆',
};
const moments = {open:'开场', listen:'听原话', again:'换个说法', answer:'接话', end:'回音', review:'回顾'};
for(const ch of chapters){
  for(const name of [ch.id,...encounters[ch.id].choices.map(x=>x[2])]){
    if(encounters[name])touchpoints[name] ??= ch.name;
  }
}
Object.assign(touchpoints,{home:'校园开场',travel:'环球旅行',business:'国际职场',campus:'校园生活'});
const release = 'yujian-rc2';
if (typeof module !== 'undefined') module.exports = {encounters, endings, chapters, feedbackTags, release, touchpoints, moments,cast,speaker};
