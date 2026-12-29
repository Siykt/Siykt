// Each display string pairs the original Chinese with its English translation.
// Each film has a same-named .mp4 and .jpg under films/ and posters/.
const games = [
  {
    id: 'minute',
    slug: 'thirteenth-minute',
    position: '79%',
    mobile: '83%',
    title: ['第十三分钟', 'The Thirteenth Minute'],
    genre: ['潜行解谜', 'Stealth puzzle'],
    theme: ['时间循环', 'Time loop'],
    hook: [
      '你有十二分钟偷走皇宫里的太阳。\n每次失败，上一次的你都会留下来。',
      'Twelve minutes to steal the sun from the palace.\nEach failed attempt leaves another you behind.',
    ],
    clips: [
      ['minute', 33, '潜入钟表城', 'The palace heist'],
      ['minute-echo', 17, '回声档案', 'The echo archive'],
    ],
  },
  {
    id: 'rift',
    slug: 'neon-rift',
    position: '78%',
    mobile: '83%',
    title: ['霓虹断层', 'Neon Rift'],
    genre: ['策略自走棋', 'Auto battler'],
    theme: ['赛博朋克', 'Cyberpunk'],
    hook: [
      '从雨巷出发，带上两名队员。\n招募、合成、布阵，一路攻上第十五层。',
      'Two recruits. Fifteen floors of neon and rain.\nBuild your squad and take the tower.',
    ],
    clips: [
      ['rift', 31, '从雨港到天穹', 'Climbing the tower'],
      ['rift-attacks', 15, '攻击招式演示', 'Attack showcase'],
    ],
  },
  {
    id: 'mimic',
    slug: 'hungry-mimic',
    position: '78%',
    mobile: '86%',
    title: ['宝箱饿了', 'Hungry Mimic'],
    genre: ['地牢冒险', 'Dungeon adventure'],
    theme: ['背包拼图', 'Inventory puzzle'],
    hook: [
      '把圣剑摆上箱盖，等勇者弯下腰。\n连人带盾，一口吞下。',
      'Set a holy sword on your lid and wait for a hero.\nWhen they lean in, swallow them whole.',
    ],
    clips: [['mimic', 33, '从诱饵到吞龙', 'From bait to dragon']],
  },
  {
    id: 'blade',
    slug: 'before-sheathing',
    position: '80%',
    mobile: '89%',
    title: ['回鞘之前', 'Before Sheathing'],
    genre: ['横版动作', 'Action roguelike'],
    theme: ['水墨武侠', 'Wuxia'],
    hook: [
      '把剑钉进廊柱，翻身越过刀阵。\n等敌人与你的剑排成一线，收剑。',
      'Pin your sword to a pillar and roll past your foes.\nLine them up. Call the blade home.',
    ],
    clips: [['blade', 28, '一剑归鞘', 'The returning blade']],
  },
  {
    id: 'harbor',
    slug: 'zero-harbor',
    position: '75%',
    mobile: '82%',
    title: ['零时港', 'Zero Harbor'],
    genre: ['回合战棋', 'Tactical RPG'],
    theme: ['赛博朋克', 'Cyberpunk'],
    hook: [
      '离记忆清空只剩一分钟。掌心写着一行字。\n「来渡口找我。记得带上两张船票。」',
      'One minute until the memory wipe. A note on your palm.\n“Meet me at the ferry. Bring two tickets.”',
    ],
    clips: [
      ['harbor', 29, '第一段记忆', 'The first memory'],
      ['harbor-districts', 22, '四区巡行', 'Four districts'],
      ['harbor-night', 21, '港口夜色', 'Night in the harbor'],
      ['harbor-clock', 21, '最后一分钟', 'The last minute'],
    ],
  },
  {
    id: 'dust',
    slug: 'dustward',
    position: '76%',
    mobile: '79%',
    title: ['逐尘路', 'Dustward'],
    genre: ['公路 RPG', 'Road trip RPG'],
    theme: ['末日叙事', 'Post-apocalyptic'],
    hook: [
      '妹妹数到七，就消失在传送环里。\n九十三天后，你在旅店窗外听见她叫你。',
      'Your sister vanished on the count of seven.\nNinety-three days later, she calls from outside your window.',
    ],
    clips: [
      ['dust', 30, '离家九十三天', 'Ninety-three days away'],
      ['dust-village', 10, '好邻村漫游', 'A walk through the village'],
      ['dust-stations', 29, '旅途片段（含剧透）', 'On the road (spoilers)'],
    ],
  },
]
