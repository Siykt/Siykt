// Localized strings are [Chinese, English]. The first clip is also the featured gameplay preview.
// Clip IDs correspond to the MP4s in R2 (films/v1/) and local thumbnails in posters/.
const games = [
  {
    id: 'minute',
    slug: 'thirteenth-minute',
    version: '1.1.1',
    position: '79%',
    mobile: '83%',
    title: ['第十三分钟', 'The Thirteenth Minute'],
    genre: ['潜行解谜', 'Stealth puzzle'],
    theme: ['时间折返', 'Time rewind'],
    hook: [
      '十二分钟，偷走皇宫里的太阳。\n让刚才的自己引开守卫，踩着他的影子跃进宝库。',
      'Twelve minutes to steal the sun. Let your past self draw the guards away, then use their shadow to vault into the treasury.',
    ],
    tip: [
      '起跳后按 C 折返，再按空格踏影。重复一次，试着跳上城墙顶层。',
      'Jump, press C to rewind, then Space to spring off your echo. Repeat to reach the ramparts.',
    ],
    clips: [
      ['minute-vault', 22, '折返踏影，潜入宝库', 'Into the vault on borrowed shadows'],
      ['minute-rewind', 27, '折返与回声回放', 'Rewinds and echo replays'],
    ],
  },
  {
    id: 'rift',
    slug: 'neon-rift',
    version: '1.4.0',
    position: '78%',
    mobile: '83%',
    title: ['霓虹断层', 'Neon Rift'],
    genre: ['策略自走棋', 'Auto battler'],
    theme: ['赛博朋克', 'Cyberpunk'],
    hook: [
      '从雨巷招募第一对搭档，一路打到第十五层。\n集齐九名锋刃，给天穹巨神送上一把轨道巨剑。',
      'Recruit your first duo in a rainy alley and fight up fifteen floors. Field nine Blades to drop an orbital sword on the Sky Titan.',
    ],
    tip: [
      '标题页依次按 T、6、空格，直接演练「空明剑阵」。想打三阶段巨神，选「绝境」。',
      'On the title screen, press T, 6, then Space to test the Blade formation. Pick 绝境 for a three-phase boss fight.',
    ],
    clips: [
      ['rift-apex', 33, '九种满编首击与绝境巨神', 'Nine opening strikes and the Sky Titan'],
      ['rift-route', 33, '招募、布阵与三大城区', 'Recruiting across three districts'],
      ['rift-bonds', 26, '首领预警与羁绊战报', 'Boss warnings and synergy reports'],
      ['rift-attacks', 15, '攻击招式演示', 'Attack showcase'],
    ],
  },
  {
    id: 'mimic',
    slug: 'hungry-mimic',
    version: '1.2.0',
    position: '78%',
    mobile: '86%',
    title: ['宝箱饿了', 'Hungry Mimic'],
    genre: ['地牢伏击', 'Dungeon ambush'],
    theme: ['遗物拼图', 'Relic puzzle'],
    hook: [
      '勇者打倒首领，拖着半条命来开宝箱。\n你在箱子里挑好第一口，等整支小队靠近。',
      'A battered party has beaten the boss and come to claim its reward. You’re the chest. Who gets the first bite?',
    ],
    tip: [
      '用 Q 和 E 切换目标。先吞掉正在支援的后排，下一次近战就能打出双倍伤害。',
      'Switch targets with Q and E. Swallow a supporting enemy to double your next melee hit.',
    ],
    clips: [
      ['mimic-ambush', 39, '选房设伏与遗物连锁', 'Ambush rooms and relic chains'],
      ['mimic-feast', 16, '四人连吞', 'Four adventurers for dinner'],
    ],
  },
  {
    id: 'blade',
    slug: 'before-sheathing',
    version: '1.0.0',
    position: '80%',
    mobile: '89%',
    title: ['回鞘之前', 'Before Sheathing'],
    genre: ['横版动作', 'Action roguelike'],
    theme: ['水墨武侠', 'Wuxia'],
    hook: [
      '把剑钉进廊柱，翻身越过刀阵。\n等敌人与你的剑排成一线，收剑。',
      'Pin your sword to a pillar and roll past your foes. Line them up. Call the blade home.',
    ],
    tip: [
      '去「试剑台」第二场，按 T 看一剑七人，再用空格或鼠标左键亲自试一遍。',
      'In the second training room, press T to see seven foes fall in one recall. Try it with Space or a left click.',
    ],
    clips: [['blade', 28, '一剑归鞘', 'The returning blade']],
  },
  {
    id: 'harbor',
    slug: 'zero-harbor',
    version: '4.1.0',
    position: '75%',
    mobile: '82%',
    title: ['零时港', 'Zero Harbor'],
    genre: ['回合战棋', 'Tactical RPG'],
    theme: ['赛博朋克', 'Cyberpunk'],
    hook: [
      '午夜一到，白桐的记忆就会被清空。\n和九号穿过十二道封锁线，找出另一张票属于谁。',
      'At midnight Bai Tong’s memory will be wiped. Cross twelve blockades with Nine to find out who the second ferry ticket is for.',
    ],
    tip: [
      '第一站走暗巷去红灯诊所。击倒织手，拿到强化共振的稀有义体。',
      'Take the alley to the clinic on your first stop. Defeat the Weaver for a rare implant that boosts resonance.',
    ],
    clips: [
      ['harbor-rain', 41, '雨巷交锋与义体改装', 'Alley combat and implant upgrades'],
      ['harbor-quarters', 31, '四区战术演练', 'Four tactical districts'],
      ['harbor-neon', 35, '港口夜色', 'Night in the harbor'],
      ['harbor-midnight', 31, '最后一分钟（含剧透）', 'The last minute (spoilers)'],
    ],
  },
  {
    id: 'dust',
    slug: 'dustward',
    version: '0.4.0',
    position: '76%',
    mobile: '79%',
    title: ['逐尘路', 'Dustward'],
    genre: ['公路 RPG', 'Road trip RPG'],
    theme: ['末日叙事', 'Post-apocalyptic'],
    hook: [
      '妹妹数到七，就消失在传送环里。\n九十三天后，你在旅店窗外听见她叫你。',
      'Your sister vanished on the count of seven. Ninety-three days later, she calls from outside your window.',
    ],
    tip: [
      '标题页按 V 再按回车，从好邻村出发。按 H 收起界面，自由漫游十五处地点。',
      'Press V then Enter at the title to visit the village. Hide the interface with H and explore all fifteen stops.',
    ],
    clips: [
      ['dust', 30, '离家九十三天', 'Ninety-three days away'],
      ['dust-village', 10, '好邻村漫游', 'A walk through the village'],
      ['dust-stations', 29, '旅途片段（含剧透）', 'On the road (spoilers)'],
    ],
  },
]
