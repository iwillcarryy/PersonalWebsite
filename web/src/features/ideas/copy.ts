// 想法投递的趣味微文案：按主题给出不同口吻，随机抽取。
export interface CopySet {
  placeholder: string
  submit: string
  categories: string[]
  prompts: string[]
  nameBtn: string
  anonBtn: string
  namePlaceholder: string
  contactPlaceholder: string
  confirm: string
  again: string
  thanksName: string[]
  thanksAnon: string[]
  plane: string
}

const HAND: CopySet = {
  placeholder: '随便写点啥：有趣的、有用的、想吐槽的都行～',
  submit: '投递你的脑洞 ✉️',
  categories: ['有趣点子', '功能建议', '问题反馈', '其他'],
  prompts: [
    '要留个名吗？好让我将来能好好谢谢你 🙌',
    '愿不愿意留下尊姓大名，让作者记着这份好心？',
    '署名一下呗，作者的感谢名单还缺一个你 ✍️',
    '留名 or 匿名都行，脑洞一样珍贵 ✨',
  ],
  nameBtn: '留个大名',
  anonBtn: '匿名飘过',
  namePlaceholder: '比如：爱出主意的橘子',
  contactPlaceholder: '想收到回复就留个邮箱（选填）',
  confirm: '就这样，投递！',
  again: '再写一个',
  thanksName: [
    '记下啦，{name}！这个脑洞作者会认真看的 🫡',
    '{name} 的灵感已签收，作者迟早来谢你 📮',
    '谢谢 {name}！作者说要请你喝虚拟奶茶 🧋',
  ],
  thanksAnon: [
    '匿名也超酷，脑洞已稳稳收好 ✉️',
    '不留名也很帅，这份灵感作者心领了 🙏',
    '神秘访客，你的点子已进入作者的待办宇宙 🌌',
  ],
  plane: '✈️',
}

const MINIMAL: CopySet = {
  placeholder: '写下你的想法、建议或问题…',
  submit: '提交',
  categories: ['点子', '建议', '反馈', '其他'],
  prompts: ['留个名字，好让我谢谢你。', '要署名吗？方便之后回复你。', '匿名也没关系。'],
  nameBtn: '留个名字',
  anonBtn: '匿名',
  namePlaceholder: '你的名字',
  contactPlaceholder: '邮箱（选填，用于回复）',
  confirm: '提交',
  again: '再写一条',
  thanksName: ['谢谢，{name}。你的想法我收到了。', '已收到，{name}，谢谢你的建议。'],
  thanksAnon: ['已收到，谢谢你。', '谢谢你的想法，我会认真读。'],
  plane: '✉️',
}

const TECH: CopySet = {
  placeholder: '> 输入你的 idea，然后投递…',
  submit: '>>> 发送',
  categories: ['IDEA', 'FEATURE', 'BUG', 'OTHER'],
  prompts: ['是否登记代号？', '> 是否留下 handle？[ Y / 匿名 ]', '> 记录你的代号，方便回访'],
  nameBtn: '登记代号',
  anonBtn: '匿名发送',
  namePlaceholder: 'handle',
  contactPlaceholder: 'email (optional)',
  confirm: '>>> 确认发送',
  again: '>> 再来一条',
  thanksName: ['代号已写入 // 感谢你，{name}', 'IDEA_RECEIVED ✓ // {name}', '谢谢 {name}，信号已送达'],
  thanksAnon: ['IDEA_RECEIVED ✓ // 感谢，未知访客', '信号已送达 // 匿名模式', '脑洞已入列 // 未知访客'],
  plane: '🛰️',
}

export function getCopy(theme: string): CopySet {
  if (theme === 'minimal') return MINIMAL
  if (theme === 'tech') return TECH
  return HAND
}

export function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}
