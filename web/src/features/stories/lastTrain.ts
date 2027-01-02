import type { EndingContext, Story } from './types'

// 插画统一放在 web/public/stories/last-train/ 下
const art = (name: string) => `/stories/last-train/${name}.jpg`

// 《三点零七分的末班车》—— 第一部剧情短篇，悬疑/解谜/多结局。
// 线索：clue_map（多出来的第十三站）、clue_time（停在三点零七的时间）、clue_recorder（录音笔）
// 判定顺序：隐藏 → 真相 → 温情 → 逃离 → 循环
const story: Story = {
  id: 'last-train',
  title: '三点零七分的末班车',
  subtitle: '一条只有十三站的线路，一列没有终点的车',
  emoji: '🚇',
  intro:
    '凌晨三点零七分，你在末班车上。车厢牌上写着「7」，线路图上有十三个圆点，而你在第七节。别回头，别答应报站的人。',
  cover: art('cover'),
  tags: [
    { id: 'curious', label: '好奇', emoji: '🔎', desc: '你忍不住想看清楚每一处不对劲的地方' },
    { id: 'caution', label: '谨慎', emoji: '🛡️', desc: '你优先保住自己，再谈别的' },
    { id: 'wit', label: '机智', emoji: '🧠', desc: '你把线索拼在一起，用脑子找出口' },
    { id: 'empathy', label: '共情', emoji: '💗', desc: '你会为陌生人停下来' },
  ],
  clues: [
    { id: 'clue_map', label: '多出来的第十三站「回」' },
    { id: 'clue_time', label: '停在三点零七的时间' },
    { id: 'clue_recorder', label: '那支还在录音的录音笔' },
  ],
  start: 'platform',
  nodes: {
    platform: {
      id: 'platform',
      image: art('platform'),
      motion: 'flicker',
      title: '站台 · 三点零七',
      text: [
        '凌晨三点零七分，最后一班地铁才慢吞吞地进站。',
        '站台上除了你，只有一个穿灰色制服的老人，举着一块牌子。牌子正面写着「请勿越线」，背面朝你，什么也看不见。',
        '车头灯把隧道照得像一条发白的走廊。广播里说：本次列车，终点站——回。',
      ],
      choices: [
        { id: 'rush', label: '别多想，抢在门关之前上车', tag: 'caution', next: 'board' },
        { id: 'check', label: '先看清站牌和告示栏', tag: 'curious', next: 'platform_look' },
        { id: 'ask', label: '问那位老人：这真的是末班车吗？', tag: 'empathy', next: 'oldman' },
      ],
    },

    platform_look: {
      id: 'platform_look',
      image: art('platform_look'),
      motion: 'drift',
      title: '告示栏',
      text: [
        '站牌上写着「本线 12 站」。你数了两遍指示图，圆点却有 13 个。',
        '最后一个圆点被人用圆珠笔反复涂黑，旁边的站名几乎看不出来了，只剩一个笔画——「回」。',
        '告示栏里还贴着一张苍蝇大的手写纸：「三点零七，请勿在第七节车厢下车。」墨迹还没干透，纸角在风口抖。',
      ],
      choices: [
        { id: 'photo', label: '把那张线路图拍进手机里', tag: 'wit', flag: 'clue_map', next: 'board' },
        { id: 'read', label: '凑近再读一遍那张手写的纸', tag: 'curious', next: 'notice' },
      ],
    },

    notice: {
      id: 'notice',
      image: art('notice'),
      motion: 'drift',
      title: '手写的纸',
      text: [
        '字迹在发抖，像是写着写着，有人从背后推了一把。',
        '「第七节车厢……别再坐回去了。」',
        '背面还有一行更小的字，用的是同一支笔：「我数到第十三次了。」',
      ],
      choices: [
        { id: 'pocket', label: '把纸折好放进口袋，上车', tag: 'caution', flag: 'clue_time', next: 'board' },
        { id: 'to_oldman', label: '拿这张纸去问那个老人', tag: 'empathy', next: 'oldman' },
      ],
    },

    oldman: {
      id: 'oldman',
      image: art('oldman'),
      motion: 'drift',
      title: '举牌子的老人',
      text: [
        '老人没有抬头。你把牌子转过来，才发现上面写的不是「请勿越线」，而是「请勿回头」。',
        '「末班车？」他笑了一下，露出一口不齐的牙，「是最后一班，不是末班。」',
        '他递给你一枚旧车票，边缘磨得发白，日期是三十年前的今天。',
      ],
      choices: [
        { id: 'thank', label: '道谢，把车票收下', tag: 'empathy', next: 'board' },
        { id: 'press', label: '追问：最后一班和末班有什么不同？', tag: 'curious', next: 'oldman_more' },
        { id: 'leave', label: '不多说了，直接上车', tag: 'caution', next: 'board' },
      ],
    },

    oldman_more: {
      id: 'oldman_more',
      image: art('oldman_more'),
      motion: 'flicker',
      title: '最后一班',
      text: [
        '「末班车会到站，最后一班会一直开。」老人把牌子翻了个面，背面写着四个数字：3:07。',
        '「你要是听见有人把站名报到第七节，别答应。答应了，你就得替他们坐下去。」',
        '说完他把牌子挂回车钩上，转身往隧道深处走，脚步声两三下就没了。',
      ],
      choices: [
        { id: 'record', label: '把这句话记进手机备忘录', tag: 'wit', flag: 'clue_time', next: 'board' },
        { id: 'why', label: '追上两步问：答应了会怎么样？', tag: 'empathy', next: 'oldman_why' },
      ],
    },

    oldman_why: {
      id: 'oldman_why',
      image: art('oldman_why'),
      motion: 'drift',
      title: '没有出口的终点',
      text: [
        '老人终于停下来回头。他的眼睛很干净，干净得像没见过什么坏事。',
        '「答应了，就有人陪你坐到终点。可终点那站，没有出口。」',
        '「也别怕。」他补了一句，「怕的人反而下不去。」',
      ],
      choices: [{ id: 'go', label: '点点头，上车', tag: 'caution', next: 'board' }],
    },

    board: {
      id: 'board',
      image: art('board'),
      motion: 'flicker',
      title: '第七节车厢',
      text: [
        '车门在你身后合上，声音像咬合。',
        '车厢是旧的：绿色人造革座椅，灯管有一支在闪。你想看清这是第几节，车厢牌上却没有数字，只有一个手写的「7」。',
        '车开了。窗外没有广告牌，只有一段接一段的黑。',
      ],
      choices: [
        { id: 'sit', label: '先找个位子坐下，别多事', tag: 'caution', next: 'seat' },
        { id: 'walk', label: '沿着过道往车厢深处走', tag: 'curious', next: 'aisle' },
        { id: 'map', label: '去看墙上挂的线路图', tag: 'wit', next: 'notice_map' },
      ],
    },

    notice_map: {
      id: 'notice_map',
      image: art('notice_map'),
      motion: 'drift',
      title: '线路图',
      text: [
        '塑料膜下的纸被擦得很薄，底下还压着一层更旧的图：十三站。',
        '第十三站的名字被人反复描过，墨迹几乎磨穿。你在地铁公司做过三年站务，从没见过这一站。',
        '身后有人很轻地吸了一口气，像是不小心漏出来的。',
      ],
      choices: [
        { id: 'photo', label: '不动声色，用手机拍下来', tag: 'wit', flag: 'clue_map', next: 'aisle' },
        { id: 'ask', label: '转头问：这条线到底几站？', tag: 'empathy', next: 'conductor' },
      ],
    },

    seat: {
      id: 'seat',
      image: art('seat'),
      motion: 'flicker',
      title: '对面的乘客',
      text: [
        '你挑了个靠门的位置。斜对面坐着一个人，把脸埋在报纸里。',
        '报纸的日期是十年前的今天，头版是一条地铁失事的旧闻，配图的车头和你脚下这列车一模一样。',
        '他一直没翻页。',
      ],
      choices: [
        { id: 'hello', label: '轻声打个招呼', tag: 'empathy', next: 'passenger' },
        { id: 'window', label: '不打扰他，先看窗外', tag: 'curious', next: 'window' },
        { id: 'go', label: '坐不住，起身往深处走', tag: 'caution', next: 'aisle' },
      ],
    },

    window: {
      id: 'window',
      image: art('window'),
      motion: 'ripple',
      title: '窗外的水',
      text: [
        '窗外不是隧道壁，是一片很黑的水。',
        '水面上浮着一块又一块站牌，被车灯扫过去时亮一下：一、二、三……你数到第十二块时，车正好进了弯道。',
        '第十三块站牌从窗边掠过去，上面只有一个字：「回」。',
      ],
      choices: [
        { id: 'remember', label: '把第十三块站牌的样子记牢', tag: 'wit', flag: 'clue_map', next: 'tunnel' },
        { id: 'look_away', label: '别再看窗外，回车厢里', tag: 'caution', next: 'aisle' },
      ],
    },

    passenger: {
      id: 'passenger',
      image: art('passenger'),
      motion: 'drift',
      title: '报纸后面的人',
      text: [
        '报纸放下来一半。他的脸在灯下始终对不上焦，像一张被水泡过的照片。',
        '「你也是数到第十三次吗？」他问。',
        '没等你回答，他又低下头，「别理我，我早就答应过了。」',
      ],
      choices: [
        { id: 'admit', label: '承认：我还没数到十三次', tag: 'empathy', next: 'passenger_more' },
        { id: 'ask_back', label: '反问他：答应了会怎么样？', tag: 'wit', next: 'passenger_more' },
        { id: 'leave', label: '不接话，起身走开', tag: 'caution', next: 'aisle' },
      ],
    },

    passenger_more: {
      id: 'passenger_more',
      image: art('passenger_more'),
      motion: 'pulse',
      title: '掉在地上的东西',
      text: [
        '他的手在抖，报纸松开，一支录音笔滚到过道中间，指示灯还亮着，一红一红。',
        '「上一趟有人留下的。」他说，「你听完就明白了。别外放。」',
        '他把脸重新埋回报纸里，这次埋得很深。',
      ],
      choices: [
        { id: 'pick', label: '帮他捡起来，戴上耳机听', tag: 'curious', next: 'recorder' },
        { id: 'leave', label: '让它躺在那儿，自己走开', tag: 'caution', next: 'aisle' },
      ],
    },

    aisle: {
      id: 'aisle',
      image: art('aisle'),
      motion: 'drift',
      title: '过道',
      text: [
        '过道比看起来长。头顶的灯一盏一盏往后退，你走了很久，车厢牌上的「7」还挂在原处。',
        '地上有一支录音笔，指示灯一红一红地亮。',
        '车厢尽头站着一位穿深蓝制服的乘务员，正一张一张检查车票。',
      ],
      choices: [
        { id: 'recorder', label: '捡起录音笔', tag: 'curious', next: 'recorder' },
        { id: 'conductor', label: '过去找乘务员', tag: 'empathy', next: 'conductor' },
        { id: 'deeper', label: '谁也不打扰，继续往里走', tag: 'caution', next: 'tunnel' },
      ],
    },

    recorder: {
      id: 'recorder',
      image: art('recorder'),
      motion: 'pulse',
      title: '录音笔',
      text: [
        '录音笔是老式的，外壳上刻着一个小小的「7」。',
        '你按下播放，先是一段十几秒的空白，然后是报站声——报的是一个你从没听过的站名。',
      ],
      choices: [
        { id: 'listen', label: '戴上耳机，继续往下听', tag: 'curious', next: 'listen' },
        { id: 'hand_in', label: '关掉，拿去交给乘务员', tag: 'empathy', next: 'conductor' },
        { id: 'drop', label: '放回地上，装作没看见', tag: 'caution', next: 'tunnel' },
      ],
    },

    listen: {
      id: 'listen',
      image: art('listen'),
      motion: 'flicker',
      title: '录音 · 第一段',
      text: [
        '耳机里是同一个人的声音，很平静，在数数。',
        '「一、二、三……」数到七的时候停了一下，像被什么掐住了。然后他说：「别开门。」',
        '接着是关门声、脚步声，还有一个男人在很远的地方喊：三点零七。',
      ],
      choices: [
        { id: 'more', label: '继续听，还剩最后十几秒', tag: 'wit', flag: 'clue_recorder', next: 'listen_more' },
        { id: 'stop', label: '掐掉，去问乘务员', tag: 'caution', flag: 'clue_recorder', next: 'conductor' },
      ],
    },

    listen_more: {
      id: 'listen_more',
      image: art('listen_more'),
      motion: 'pulse',
      title: '录音 · 第二段',
      text: [
        '最后十几秒里，报站声响了两次。第二次念到第七节时，背景里有人轻声跟着数：十一、十二、十三。',
        '然后是一句几乎是气声的话：「下一站，回。别在第七节下车。」',
        '录音到这里断了，时间码停在 03:07。',
      ],
      choices: [
        { id: 'conductor', label: '把录音笔带给乘务员听', tag: 'empathy', flag: 'clue_time', next: 'conductor' },
        { id: 'keep', label: '收进兜里，自己去车厢尽头看看', tag: 'caution', flag: 'clue_time', next: 'tunnel' },
      ],
    },

    conductor: {
      id: 'conductor',
      image: art('conductor'),
      motion: 'drift',
      title: '乘务员',
      text: [
        '她抬起头。胸牌上的名字被磨掉了，只剩一道浅浅的划痕。',
        '「这趟车没有终点站。」她说得很轻，像在说一件早就定好的事。',
        '「你不用怕我。我只是负责让该下的人下，不该下的人留在车上。」',
      ],
      choices: [
        { id: 'seven', label: '问她：第七节车厢是什么？', tag: 'curious', next: 'conductor_seven' },
        { id: 'how', label: '问：那我要怎么才能下车？', tag: 'wit', next: 'conductor_seven' },
        { id: 'thanks', label: '道谢，不再多问', tag: 'empathy', next: 'tunnel' },
      ],
    },

    conductor_seven: {
      id: 'conductor_seven',
      image: art('conductor_seven'),
      motion: 'drift',
      title: '三十年前的那一趟',
      text: [
        '她的手停在半空的那张车票上。',
        '「三十年前这趟车在隧道里出事，七号车厢没救出来。」她说，「从那以后，每到三点零七，它就会自己开一班。」',
        '「每开一趟，就多一节车厢。你数的第十三个站，是它自己加的。」',
        '她把车票还给你，「灯灭的时候抓住扶手，别跟着念站名。想下去的人，是听不见报站的。」',
      ],
      choices: [
        { id: 'memorize', label: '把这句话记牢，退回车厢', tag: 'wit', flag: 'clue_time', next: 'tunnel' },
        { id: 'invite', label: '问她：你要不要一起下去？', tag: 'empathy', next: 'tunnel' },
      ],
    },

    tunnel: {
      id: 'tunnel',
      image: art('tunnel'),
      motion: 'flicker',
      title: '隧道 · 停电',
      text: [
        '车进隧道的那一秒，所有灯同时灭了。',
        '没有急刹，没有广播，只有轮子碾过铁轨的、均匀的呼吸声。',
        '黑暗里有人开始报站，声音又近又远：「下一站……」',
      ],
      choices: [
        { id: 'walk', label: '摸着座椅，往车厢尽头挪', tag: 'curious', next: 'dark_walk' },
        { id: 'hold', label: '抓紧扶手，原地不动', tag: 'caution', next: 'dark_wait' },
        { id: 'call', label: '喊一声：有人吗？', tag: 'empathy', next: 'dark_call' },
      ],
    },

    dark_walk: {
      id: 'dark_walk',
      image: art('dark_walk'),
      motion: 'drift',
      title: '门缝里的光',
      text: [
        '你摸到一扇门，门缝里漏出一条细细的光。',
        '光里有人在念站名，念到第七节时停住了，像在等谁回答。',
        '门把手是凉的，凉得不像这节车厢里的东西。',
      ],
      choices: [
        { id: 'push', label: '轻轻推开它', tag: 'wit', next: 'last_car_door' },
        { id: 'back', label: '收回手，退回黑暗里', tag: 'caution', next: 'dark_wait' },
      ],
    },

    dark_wait: {
      id: 'dark_wait',
      image: art('dark_wait'),
      motion: 'flicker',
      title: '灯再亮起来时',
      text: [
        '灯亮了。车厢里所有乘客都站了起来，面朝你，一动不动。',
        '他们的脸都很干净，干净得像没见过什么坏事。没有人说话，但你能听见很多人在同一口气里呼吸。',
        '车尾的方向有人在轻轻地敲玻璃，三下，停一下，再三下。',
      ],
      choices: [
        { id: 'kid', label: '低声问：你们要去哪儿？', tag: 'curious', next: 'kid' },
        { id: 'join', label: '不问了，和他们一起站着', tag: 'empathy', next: 'kid' },
        { id: 'wall', label: '贴着车厢壁挪向车尾', tag: 'caution', next: 'last_car_door' },
      ],
    },

    dark_call: {
      id: 'dark_call',
      image: art('dark_call'),
      motion: 'pulse',
      title: '有人在应你',
      text: [
        '黑暗里有人应了一声，是个孩子的声音，很小，就在不远的地方。',
        '「我在这儿。」她说，「我找不到我妈妈了。」',
        '报站声又响起来，把她的后半句盖住了。',
      ],
      choices: [
        { id: 'toward', label: '顺着声音走过去', tag: 'empathy', next: 'kid' },
        { id: 'ignore', label: '不出声，等灯亮', tag: 'caution', next: 'dark_wait' },
      ],
    },

    kid: {
      id: 'kid',
      image: art('kid'),
      motion: 'drift',
      title: '抱着玩偶的孩子',
      text: [
        '她抱着一个洗褪色的兔子玩偶，鞋跟一下一下磕着地板。',
        '「妈妈说她在终点等我。」她说，「可是我一直没到终点。」',
        '「叔叔，你陪我等一会儿好不好？只要一小会儿。」',
      ],
      choices: [
        { id: 'sit', label: '蹲下来，陪她坐一会儿', tag: 'empathy', next: 'kid_sit' },
        { id: 'ask', label: '问她：你妈妈长什么样子？', tag: 'curious', next: 'kid_talk' },
        { id: 'leave', label: '告诉她你要先去找出口', tag: 'caution', next: 'last_car_door' },
      ],
    },

    kid_sit: {
      id: 'kid_sit',
      image: art('kid_sit'),
      motion: 'drift',
      title: '一小会儿',
      text: [
        '你在地板上坐下来，她靠着你的胳膊，慢慢地不打磕了。',
        '「如果广播叫你，你别答应哦。」她打了个呵欠，「答应了就要一直坐下去。」',
        '窗外的黑开始变浅，像清晨还没到的时候。',
      ],
      choices: [
        { id: 'promise', label: '答应她，坐到终点', tag: 'empathy', next: 'final' },
        { id: 'check', label: '让她先坐着，你去看看最后一节', tag: 'curious', next: 'last_car_door' },
      ],
    },

    kid_talk: {
      id: 'kid_talk',
      image: art('kid_talk'),
      motion: 'drift',
      title: '妈妈的样子',
      text: [
        '「妈妈穿蓝色的衣服。」她想了想，「她说，如果有人在第七节叫你，别答应；如果第十三站有人上车，就跟着他。」',
        '「可是一直没有人上车。」',
        '她把玩偶往你怀里塞了一下，「你帮我抱着它，我去看看前面。」',
      ],
      choices: [
        { id: 'car', label: '抱着玩偶，带她往车厢尽头走', tag: 'empathy', next: 'last_car_door' },
        { id: 'stay', label: '拉住她：别乱走，等广播', tag: 'caution', next: 'final' },
      ],
    },

    last_car_door: {
      id: 'last_car_door',
      image: art('last_car_door'),
      motion: 'pulse',
      title: '车厢尽头的门',
      text: [
        '门上的玻璃蒙着一层白雾。雾里面有人在敲三下，停一下，再三下。',
        '门边贴着一块褪色的牌子：「第七节」。',
        '你回头，客室里的灯像一条很长的、正在收起来的带子。',
      ],
      choices: [
        { id: 'open', label: '推开门', tag: 'wit', next: 'last_car' },
        { id: 'back', label: '不推了，从另一头下车', tag: 'caution', next: 'final' },
      ],
    },

    last_car: {
      id: 'last_car',
      image: art('last_car'),
      motion: 'drift',
      title: '最后一节',
      text: [
        '门后是另一节车厢。座位全是空的，只有最后一排坐着一个人，穿着和你一样的外套。',
        '他抬起头。他的脸你太熟悉了——那是你自己的脸，只是老了很多，眼睛里没有一点光。',
        '「你终于走到这儿了。」他说，「别坐我这个位置。去最后一节。」',
        '他往车窗的方向抬了抬下巴：窗外有光，光的尽头是一段站台。',
      ],
      choices: [
        { id: 'sit', label: '在他旁边坐下', tag: 'empathy', next: 'final' },
        { id: 'forward', label: '照他说的，往最后一节走', tag: 'curious', next: 'final' },
        { id: 'close', label: '退出去，把门关上', tag: 'caution', next: 'final' },
      ],
    },

    final: {
      id: 'final',
      image: art('final'),
      motion: 'drift',
      title: '终点站，请选择方向',
      text: [
        '广播终于响了，是一个很温柔的女声：',
        '「本次列车终点站——回。到站的乘客，请选择你的方向。」',
        '车慢下来。窗外的光一段一段退开，你听见自己的心跳压过了轮轨声。',
      ],
      choices: [
        { id: 'car', label: '沿着敲击声，走向最后一节车厢', final: 'car' },
        { id: 'door', label: '推开身边的门，走进隧道', final: 'door' },
        { id: 'stay', label: '留在原地，陪孩子坐到终点', final: 'stay' },
        { id: 'brake', label: '拉下紧急制动阀，从轨道边走出去', final: 'brake' },
        { id: 'wait', label: '什么也不做，等下一班', final: 'wait' },
      ],
    },
  },

  endings: [
    {
      id: 'secret',
      image: art('secret'),
      motion: 'pulse',
      no: '结局 ??',
      title: '第七节车厢',
      emoji: '🕯️',
      tone: '隐藏',
      summary: '你把三样东西拼在了一起，然后走过了所有不该走的那扇门。',
      lines: [
        '你把线路图、停在三点零七的表、录音笔里的最后一句放在一起，忽然就懂了：这列车不是在循环，它在等人把话听完。',
        '门在你面前自己开了。里面不是空车厢，是三十年前那个夜里没走完的七号车厢——十四个人，都还坐在原来的位置上。',
        '「下一站，回。」你说。这一次，没有人跟着念。',
        '灯一节一节地亮起来，像有人在很长很长的走廊里，替你把灯都开好了。',
        '你在清晨的第一班车里醒来，手里握着一枚磨白的旧车票。日期是今天。',
        '站台上的老人收起牌子，对你点了点头。牌子正面写着：请勿回头。',
      ],
    },
    {
      id: 'truth',
      image: art('truth'),
      motion: 'drift',
      no: '结局 01',
      title: '站台尽头',
      emoji: '🌫️',
      tone: '真相',
      summary: '你看穿了这列车的把戏，代价是记住了所有人。',
      lines: [
        '你推开门，走进隧道。脚下是碎石，身后是那列不肯到站的车。',
        '隧道尽头真的有一个站台，站牌上只有一个字：回。',
        '站台上站着十四个人，穿着三十年前的衣服，手里都握着一张票。他们不看你，只是安静地排队。',
        '你明白了：这车不是载人回去，是载人回来——回到他们没能走完的那一站。',
        '你从他们身边走过去，一直走到站台尽头，那里有一道向上的台阶，台阶上有风。',
        '你走出去的时候回头看了一眼。列车还停在那儿，车厢牌上的「7」被人擦掉了。',
        '第二天，你在旧报纸上看到了那场事故的名单。第十四个名字，被墨水盖住了。',
      ],
    },
    {
      id: 'warm',
      image: art('warm'),
      motion: 'drift',
      no: '结局 02',
      title: '陪你到终点',
      emoji: '🧸',
      tone: '温情',
      summary: '你没找到出口，但你让一个孩子不再一个人等。',
      lines: [
        '你留了下来。孩子把头靠在你胳膊上，很快就睡着了，玩偶掉在两个人中间。',
        '车一直开。窗外的黑慢慢变淡，像有人拿湿布一遍一遍地擦。',
        '「叔叔，」她迷迷糊糊地问，「终点有出口吗？」',
        '「有。」你说，「你妈妈就在出口那儿等你。」',
        '广播又响了一次，念到第七节的时候停住了。这一次，车厢里没有一个人应。',
        '车停下的时候，门开了一条缝，外面是白的，看不清是站台还是天亮。',
        '孩子牵着你的手走了出去。你没能跟着走——但你没有遗憾，你在她的记忆里，一直是那个愿意坐下来的人。',
      ],
    },
    {
      id: 'escape',
      image: art('escape'),
      motion: 'drift',
      no: '结局 03',
      title: '安全的站台',
      emoji: '🚪',
      tone: '逃离',
      summary: '你活着下了车，只是从此再没坐过末班地铁。',
      lines: [
        '你拉下制动阀。整列车像被人从背后拽了一把，尖叫着停在隧道中间。',
        '你从轨道边走出去，走了大概四十分钟，看见了一段亮着灯的站台。',
        '值班员问你怎么从隧道里出来，你说车坏了。他看了看表：三点零七。',
        '你回到家，把外套挂好，把那枚旧车票扔进了垃圾桶。',
        '之后很多年，你都坐十点半那班车回家。你从不看车厢牌，也从不数站。',
        '只是每逢下雨的深夜，你还是会听见有人在很远的地方报站，报到第七节，停下来，等一个人回答。',
        '你从来没答过。这一次也没有。',
      ],
    },
    {
      id: 'loop',
      image: art('loop'),
      motion: 'flicker',
      no: '结局 04',
      title: '又是三点零七',
      emoji: '🔁',
      tone: '循环',
      summary: '你没弄明白，于是车替你决定：再来一次。',
      lines: [
        '你什么也没做。车慢下来，又稳稳地滑进站台。',
        '广播说：「本次列车终点站——回。请勿在第七节车厢下车。」',
        '站台上有一个穿灰色制服的老人，举着一块牌子，正面对着你——「请勿越线」。',
        '你走下台阶，忽然觉得这一幕很熟悉。你低头看表：三点零七。',
        '你想起来了：你已经数到第十二次。',
        '身后的车门合上，声音像咬合。对面站台又来了一列车，车头灯把隧道照成一条发白的走廊。',
        '你听见自己在心里说：这次别答应。',
      ],
    },
  ],

  judge(ctx: EndingContext) {
    const { tags, flags, finalChoice } = ctx
    const hasAllClues = ['clue_map', 'clue_time', 'clue_recorder'].every((f) => flags.includes(f))

    // 隐藏结局：三条线索齐全 + 机智与共情都足够强 + 走向最后一节
    if (finalChoice === 'car' && hasAllClues && tags.wit >= 3 && tags.empathy >= 3) return 'secret'

    switch (finalChoice) {
      case 'door':
        return tags.curious >= 3 || tags.wit >= 3 ? 'truth' : 'loop'
      case 'stay':
        return tags.empathy >= 3 ? 'warm' : 'loop'
      case 'brake':
        return tags.caution >= 3 ? 'escape' : 'loop'
      default:
        return 'loop'
    }
  },
}

export default story
