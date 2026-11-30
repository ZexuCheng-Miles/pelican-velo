/* ============================================================
   Pelican Vélo — 赛季数据
   虚构的「千礁海岸」骑行联赛：8 条路线 / 6 支车队 / 12 位车手 / 8 站赛历
   ============================================================ */
window.PCV = {

  season: {
    year: 2026,
    label: '2026 赛季',
    updated: '2026.10.18',
    rounds: 8
  },

  /* ---------- 难度分级 ---------- */
  levels: {
    rookie: {
      key: 'rookie',
      label: '初级',
      en: 'SOCIAL',
      color: '#3F7E7A',
      pace: '18–22 km/h',
      dist: '30–50 km',
      climb: '爬升 < 300 m',
      note: '不落下一人，每 8 km 集合一次。',
      long: '用来认识彼此。有收尾车、有咖啡、有足够的时间聊天。'
    },
    sport: {
      key: 'sport',
      label: '进阶',
      en: 'SPORT',
      color: '#B0802C',
      pace: '24–28 km/h',
      dist: '60–90 km',
      climb: '爬升 300–1000 m',
      note: '编队轮转，两个固定补给点。',
      long: '用来认识自己。开始要求编队、轮转和一点点爬坡。'
    },
    elite: {
      key: 'elite',
      label: '高手',
      en: 'ELITE',
      color: '#C0392B',
      pace: '30+ km/h',
      dist: '120 km+',
      climb: '爬升 1500 m+',
      note: '有报名门槛，有关门时间。',
      long: '用来认识极限。骑完一条，才算真正入队。'
    }
  },

  /* ---------- 路线 ---------- */
  routes: [
    {
      id: 'lighthouse',
      no: '01',
      name: '白灯塔环线',
      en: 'Lighthouse Loop',
      level: 'rookie',
      distance: 32,
      climb: 180,
      time: '1 小时 45 分',
      pace: '18–22',
      surface: '柏油 90%',
      start: '白灯塔停车场',
      season: '全年',
      blurb: '沿旧海堤绕灯塔一圈，没有机动车，也没有像样的爬坡。第一次跟团的人，都从这里开始。',
      profile: [6, 9, 8, 13, 21, 28, 22, 16, 24, 19, 12, 7],
      waypoints: [
        { km: 0, name: '白灯塔停车场' },
        { km: 7, name: '旧海堤闸口' },
        { km: 15, name: '风车平台' },
        { km: 24, name: '盐仓咖啡（补给）' },
        { km: 32, name: '白灯塔' }
      ],
      support: '收尾车 1 台 · 每 8 km 集合一次',
      cutoff: '无关门时间',
      gear: '任何车型 · 头盔必戴',
      fit: '第一次跟团 · 亲子 · 恢复骑',
      tags: ['无机动车', '咖啡补给']
    },
    {
      id: 'salt',
      no: '02',
      name: '盐田风车线',
      en: 'Salt & Windmills',
      level: 'rookie',
      distance: 46,
      climb: 260,
      time: '2 小时 30 分',
      pace: '20–24',
      surface: '柏油 85%',
      start: '盐田镇广场',
      season: '3–11 月',
      blurb: '穿过盐田和风车群，路面平得像一张纸。唯一的敌人是侧风，和盐仓门口那杯咖啡。',
      profile: [9, 13, 11, 18, 15, 22, 27, 21, 14, 19, 13, 8],
      waypoints: [
        { km: 0, name: '盐田镇广场' },
        { km: 10, name: '老盐仓' },
        { km: 21, name: '风车 7 号' },
        { km: 33, name: '海堤折返点' },
        { km: 46, name: '盐田镇' }
      ],
      support: '补给车 1 台 · 两个补给点',
      cutoff: '3 小时',
      gear: '公路车 / 混合路面车',
      fit: '有一点基础 · 想看风景',
      tags: ['平路', '侧风路段']
    },
    {
      id: 'harbor',
      no: '03',
      name: '渔港早班车',
      en: 'Harbor Express',
      level: 'sport',
      distance: 68,
      climb: 540,
      time: '3 小时',
      pace: '24–28',
      surface: '柏油 95%',
      start: '渔港码头',
      season: '4–10 月',
      blurb: '清晨六点出发，赶在渔市收摊前吃到鱼三明治；回程逆风，编队的人要轮流顶。',
      profile: [12, 18, 26, 35, 28, 22, 37, 45, 38, 27, 17, 10],
      waypoints: [
        { km: 0, name: '渔港码头' },
        { km: 15, name: '跨海堤道' },
        { km: 29, name: '渔市早点（补给）' },
        { km: 41, name: '北岬' },
        { km: 55, name: '旧公路' },
        { km: 68, name: '渔港码头' }
      ],
      support: '补给车 1 台 · 定点 2 处',
      cutoff: '4 小时',
      gear: '公路车 · 建议 28c',
      fit: '能连续骑 2 小时',
      tags: ['清晨出发', '编队轮转']
    },
    {
      id: 'cliff',
      no: '04',
      name: '断崖三连坡',
      en: 'Cliff Switchbacks',
      level: 'sport',
      distance: 84,
      climb: 980,
      time: '4 小时',
      pace: '22–26',
      surface: '柏油 100%',
      start: '南岬停车场',
      season: '3–6 月 / 9–11 月',
      blurb: '三段短陡坡，最陡 14%。爬上去只要四分钟，下来时请记得捏刹车。',
      profile: [8, 26, 41, 19, 33, 53, 34, 21, 47, 59, 31, 14],
      waypoints: [
        { km: 0, name: '南岬停车场' },
        { km: 18, name: '第一坡' },
        { km: 35, name: '断崖观景台（补给）' },
        { km: 53, name: '第二坡' },
        { km: 69, name: '第三坡' },
        { km: 84, name: '南岬' }
      ],
      support: '山顶补给 2 处 · 无收尾车',
      cutoff: '5 小时',
      gear: '公路车 · 建议压缩盘',
      fit: '想练爬坡 · 不怕流汗',
      tags: ['短陡坡', '海景']
    },
    {
      id: 'mangrove',
      no: '05',
      name: '红树林穿越',
      en: 'Mangrove Crossing',
      level: 'sport',
      distance: 62,
      climb: 320,
      time: '3 小时 30 分',
      pace: '18–22',
      surface: '碎石 45%',
      start: '红树林入口',
      season: '5–9 月（看潮汐）',
      blurb: '路线随潮汐改道，木板栈道只在高潮前后两小时开放。碎石占四成，建议 32c 以上轮胎。',
      profile: [6, 8, 11, 9, 13, 10, 15, 11, 8, 12, 9, 6],
      waypoints: [
        { km: 0, name: '红树林入口' },
        { km: 14, name: '木栈道' },
        { km: 30, name: '潮汐观测站（补给）' },
        { km: 46, name: '旧码头' },
        { km: 62, name: '红树林入口' }
      ],
      support: '领骑 + 收尾 · 2 处涉水路段',
      cutoff: '4 小时',
      gear: 'Gravel / 山地 · 32c 以上',
      fit: '想换换口味 · 不介意脏',
      tags: ['碎石路', '潮汐窗口']
    },
    {
      id: 'grand',
      no: '06',
      name: '千礁湖大环线',
      en: 'Thousand Reefs Grand Loop',
      level: 'elite',
      distance: 152,
      climb: 2100,
      time: '6 小时 30 分',
      pace: '28–32',
      surface: '柏油 92%',
      start: '千礁湖游客中心',
      season: '4–10 月',
      blurb: '环湖八岛，152 公里，两个补给点和一个关门时间。骑完这一条，才算真正入队。',
      profile: [10, 24, 39, 53, 45, 61, 73, 59, 47, 65, 51, 35, 22, 12],
      waypoints: [
        { km: 0, name: '游客中心' },
        { km: 34, name: '一号码头' },
        { km: 62, name: '湖心堤' },
        { km: 88, name: '北岛补给（关门点）' },
        { km: 117, name: '八岛桥' },
        { km: 152, name: '游客中心' }
      ],
      support: '补给车 2 台 · 机械师随队',
      cutoff: '7 小时 30 分 · 88 km 处关门',
      gear: '公路车 · 两壶起步',
      fit: '有 100 km 以上经验',
      tags: ['环湖', '关门时间']
    },
    {
      id: 'night',
      no: '07',
      name: '夜航灯塔 200',
      en: 'Night Beacon 200',
      level: 'elite',
      distance: 204,
      climb: 1600,
      time: '8 小时 30 分',
      pace: '24–28',
      surface: '柏油 96%',
      start: '白灯塔广场',
      season: '6–9 月',
      blurb: '晚上八点出发，沿灯塔链骑到天亮。强制反光装备，中途有两次热汤补给。',
      profile: [8, 15, 21, 17, 27, 23, 35, 29, 21, 31, 25, 19, 13, 8],
      waypoints: [
        { km: 0, name: '白灯塔（20:00 发车）' },
        { km: 43, name: '二号灯塔' },
        { km: 87, name: '渔港夜宵（热汤）' },
        { km: 129, name: '三号灯塔' },
        { km: 171, name: '北堤（热汤）' },
        { km: 204, name: '白灯塔' }
      ],
      support: '收尾车 + 随队医疗 · 热汤 2 次',
      cutoff: '10 小时 · 天亮关门',
      gear: '前后灯 ≥ 200 流明 · 反光背心',
      fit: '想骑一次通宵',
      tags: ['夜骑', '强制装备']
    },
    {
      id: 'tt',
      no: '08',
      name: '群岛计时赛',
      en: 'Archipelago TT',
      level: 'elite',
      distance: 28,
      climb: 90,
      time: '40 分钟',
      pace: '38–42',
      surface: '柏油 100%',
      start: '群岛海堤发车台',
      season: '9 月常规 / 12 月总决赛',
      blurb: '纯平路个人计时，28 公里。9 月是常规计时赛，12 月 6 日是年度收官战；每两分钟发一位，没风的时候容易破队史纪录。',
      profile: [4, 6, 5, 7, 6, 8, 6, 5, 7, 6, 5, 4],
      waypoints: [
        { km: 0, name: '发车台' },
        { km: 7, name: '一号桥' },
        { km: 14, name: '折返点' },
        { km: 21, name: '二号桥' },
        { km: 28, name: '终点' }
      ],
      support: '起点 / 折返 / 终点 三个计时点',
      cutoff: '50 分钟',
      gear: '计时车或公路车 + 休息把',
      fit: '想挑战自己 · 需提交过往成绩',
      tags: ['个人计时', '平路']
    }
  ],

  /* ---------- 车队 ---------- */
  teams: [
    {
      id: 'scarlet',
      name: '赤喙',
      en: 'SCARLET BEAK',
      base: '灯塔镇',
      founded: 2019,
      bike: 'Vélo Rosso',
      color: '#C0392B',
      captain: '阿鹕',
      roster: ['阿鹕', '小满'],
      strength: ['冲刺火车', '终点战术'],
      blurb: '联赛元老，冲刺火车的教科书。红色车架一出场，观众就知道终点前会发生什么。',
      points: 161,
      wins: 2,
      podiums: 5,
      art: {
        body: '#F8F2E5', bodyShade: '#E7DAC1', wing: '#E7D7B9',
        frame: '#C0392B', frameDeep: '#8E2A1F',
        scarf: '#E9B44C', helmet: '#E9B44C',
        halo: '#F2D2C8', bgTop: '#FBF1E7', bgBottom: '#F1DBCE'
      }
    },
    {
      id: 'silver',
      name: '银潮',
      en: 'SILVER TIDE',
      base: '盐田港',
      founded: 2020,
      bike: 'Argento SL',
      color: '#7C8C90',
      captain: '老汤',
      roster: ['老汤', '白露'],
      strength: ['耐力巡航', '稳定轮转'],
      blurb: '工程师车队，把每一次轮转都算到秒。他们不常赢，但很少掉队。',
      points: 149,
      wins: 2,
      podiums: 5,
      art: {
        body: '#EDE9DE', bodyShade: '#D9D2C2', wing: '#DCD5C3',
        frame: '#7C8C90', frameDeep: '#556367',
        scarf: '#2F6E6A', helmet: null, bag: true,
        halo: '#CFE0DD', bgTop: '#F6F2E8', bgBottom: '#E3E6DE'
      }
    },
    {
      id: 'bluefin',
      name: '蓝鳍',
      en: 'BLUE FIN',
      base: '渔港',
      founded: 2021,
      bike: 'Marlin Aero',
      color: '#1F4E79',
      captain: '小嘴',
      roster: ['小嘴', '阿灰'],
      strength: ['平路冲刺', '空气动力学'],
      blurb: '空气动力学信徒，平路像鱼雷。队内口号：先冲出去，再想怎么回来。',
      points: 141,
      wins: 1,
      podiums: 4,
      art: {
        body: '#F4EFE2', bodyShade: '#E2D8C2', wing: '#E0D4BD',
        frame: '#1F4E79', frameDeep: '#143553',
        scarf: '#E4674F', helmet: '#1F4E79',
        halo: '#CBDCEA', bgTop: '#F5F1E6', bgBottom: '#DCE6EE'
      }
    },
    {
      id: 'orange',
      name: '橙帆',
      en: 'ORANGE SAIL',
      base: '南岬',
      founded: 2022,
      bike: 'Papaya R',
      color: '#E8792B',
      captain: '阿橙',
      roster: ['阿橙', '小盐'],
      strength: ['年轻敢冲', '最后弯道'],
      blurb: '最年轻的车队，平均年龄 24 岁。敢在最后一个弯道赌一把。',
      points: 114,
      wins: 0,
      podiums: 3,
      art: {
        body: '#FBF4DF', bodyShade: '#EDDFC0', wing: '#EBDCBC',
        frame: '#E8792B', frameDeep: '#B45518',
        scarf: '#22312F', helmet: '#E8792B',
        halo: '#F6DCC2', bgTop: '#FBF3E3', bgBottom: '#EFDEC8'
      }
    },
    {
      id: 'owl',
      name: '雪鸮',
      en: 'SNOWY OWL',
      base: '夜航站',
      founded: 2023,
      bike: 'Owl TT',
      color: '#6C8EBF',
      captain: '夜鹭',
      roster: ['夜鹭', '小夜'],
      strength: ['夜骑', '个人计时'],
      blurb: '夜骑与计时赛专家，车灯比对手亮两档。主场在月亮升起之后。',
      points: 107,
      wins: 1,
      podiums: 2,
      art: {
        body: '#F1F4F4', bodyShade: '#DCE4E5', wing: '#D7E0E2',
        frame: '#6C8EBF', frameDeep: '#47648C',
        scarf: '#C2557A', helmet: '#6C8EBF', lamp: true,
        halo: '#D3DDEA', bgTop: '#F5F3EA', bgBottom: '#DDE3EE'
      }
    },
    {
      id: 'tundra',
      name: '苔原',
      en: 'TUNDRA',
      base: '北堤',
      founded: 2019,
      bike: 'Moss GT',
      color: '#2F5D46',
      captain: '苔丝',
      roster: ['苔丝', '北北'],
      strength: ['爬坡', '长距离'],
      blurb: '爬坡专家，来自北堤的冷风。他们在坡上不说话，因为要留着力气。',
      points: 99,
      wins: 1,
      podiums: 2,
      art: {
        body: '#EDE9DC', bodyShade: '#D8D2BE', wing: '#D6CFB9',
        frame: '#2F5D46', frameDeep: '#1D3C2D',
        scarf: '#C9A227', helmet: '#2F5D46',
        halo: '#D3E0D0', bgTop: '#F6F2E6', bgBottom: '#DFE6D8'
      }
    }
  ],

  /* ---------- 车手积分 ---------- */
  riders: [
    {
      name: '阿鹕', team: 'scarlet', points: 104, wins: 2, podiums: 3, trend: [15, 30, 45, 60, 75, 90, 104],
      role: '领骑 / 冲刺', number: '01', hometown: '灯塔镇',
      best: 'R6 千礁湖 · 最后 40 km 单飞',
      habit: '赛前吃一条腌鱼',
      bio: '车队的定海神针。冲刺前会先深吸一口气，然后把整支队伍扛在肩上。'
    },
    {
      name: '小嘴', team: 'bluefin', points: 96, wins: 1, podiums: 4, trend: [12, 24, 40, 56, 72, 84, 96],
      role: '冲刺手', number: '07', hometown: '渔港',
      best: 'R3 渔港绕圈 · 终点前 200 m 反超',
      habit: '把车把缠成红色',
      bio: '嘴巴最小，胆子最大。刹车片是全队磨损最慢的——因为他几乎不用。'
    },
    {
      name: '老汤', team: 'silver', points: 88, wins: 2, podiums: 3, trend: [10, 26, 38, 50, 66, 78, 88],
      role: '耐力 / 队长', number: '12', hometown: '盐田港',
      best: 'R5 红树林 · 单骑 60 km 追回主集团',
      habit: '口袋里永远有一块姜糖',
      bio: '退役渔船领航员，擅长在逆风里把节奏压成一条直线。'
    },
    {
      name: '夜鹭', team: 'owl', points: 79, wins: 1, podiums: 2, trend: [8, 16, 24, 32, 48, 64, 79],
      role: '夜骑 / 计时', number: '21', hometown: '夜航站',
      best: 'R7 夜航 200 · 全程领骑 120 km',
      habit: '车灯比人多带两块电池',
      bio: '只在月亮升起后出门。白天几乎见不到他，除非有计时赛。'
    },
    {
      name: '阿橙', team: 'orange', points: 74, wins: 0, podiums: 3, trend: [6, 18, 30, 42, 54, 66, 74],
      role: '全能 / 队长', number: '33', hometown: '南岬',
      best: 'R4 断崖 · 第三坡发起进攻',
      habit: '听同一首歌热身',
      bio: '22 岁，车队里最年轻的一只。相信最后一个弯道能解决一切。'
    },
    {
      name: '苔丝', team: 'tundra', points: 66, wins: 1, podiums: 2, trend: [5, 15, 25, 40, 50, 58, 66],
      role: '爬坡手 / 队长', number: '44', hometown: '北堤',
      best: 'R4 断崖爬坡赛 · 冠军',
      habit: '爬坡前摸一下车架',
      bio: '爬坡时不说话，因为要把力气留在腿上；下坡时才聊天。'
    },
    {
      name: '白露', team: 'silver', points: 61, wins: 0, podiums: 2, trend: [4, 12, 24, 32, 44, 52, 61],
      role: '副将', number: '08', hometown: '盐田港',
      best: 'R2 盐田绕圈 · 带冲 5 km',
      habit: '把号码牌别得特别正',
      bio: '银潮的副将，轮转像钟表。她的工作是让队长少吹一点风。'
    },
    {
      name: '小满', team: 'scarlet', points: 57, wins: 0, podiums: 2, trend: [3, 11, 19, 31, 39, 47, 57],
      role: '带冲', number: '05', hometown: '灯塔镇',
      best: 'R1 白灯塔 · 最后 2 km 领骑',
      habit: '赛后一定要吃两个饭团',
      bio: '赤喙的带冲手。冲线前 300 米会主动退开——然后比谁都大声地喊。'
    },
    {
      name: '阿灰', team: 'bluefin', points: 45, wins: 0, podiums: 0, trend: [2, 8, 16, 24, 30, 38, 45],
      role: '平路工兵', number: '17', hometown: '渔港',
      best: 'R6 千礁湖 · 顶风 30 km',
      habit: '训练时只喝白水',
      bio: '蓝鳍的平路工兵，最大的本事是让队友看起来毫不费力。'
    },
    {
      name: '小盐', team: 'orange', points: 40, wins: 0, podiums: 0, trend: [1, 7, 13, 21, 27, 33, 40],
      role: '新秀', number: '29', hometown: '盐田镇',
      best: 'R2 盐田 · 新人首秀，第 6 名',
      habit: '每次都带两支备用内胎',
      bio: '橙帆的新秀，去年还在骑通勤车。今年已经能在主集团里站稳。'
    },
    {
      name: '北北', team: 'tundra', points: 33, wins: 0, podiums: 0, trend: [0, 6, 12, 18, 24, 28, 33],
      role: '爬坡副将', number: '47', hometown: '北堤',
      best: 'R7 夜航 · 首次完赛 200 km',
      habit: '把补给按公里数排好',
      bio: '苔原的爬坡副将，体重最轻，风一吹就换挡。'
    },
    {
      name: '小夜', team: 'owl', points: 28, wins: 0, podiums: 0, trend: [0, 4, 10, 14, 20, 24, 28],
      role: '夜航领骑', number: '23', hometown: '夜航站',
      best: 'R7 夜航 · 收尾 180 km',
      habit: '只戴同一副手套',
      bio: '雪鸮的夜航领骑，负责在黑暗里把队伍带回终点。'
    }
  ],

  /* ---------- 赛历 ---------- */
  calendar: [
    {
      round: 1, date: '2026-03-15', time: '06:40', name: '白灯塔揭幕战', route: 'lighthouse',
      winner: '阿鹕', team: 'scarlet',
      report: '揭幕战在无风的白灯塔环线结束。最后 2 公里，小满把阿鹕带到终点前 300 米，阿鹕冲刺拿下赛季首胜。',
      results: [
        { pos: 1, rider: '阿鹕', team: 'scarlet', time: '1:18:42', gap: '—' },
        { pos: 2, rider: '小嘴', team: 'bluefin', time: '1:18:48', gap: '+0:06' },
        { pos: 3, rider: '老汤', team: 'silver', time: '1:18:56', gap: '+0:14' },
        { pos: 4, rider: '小满', team: 'scarlet', time: '1:19:13', gap: '+0:31' },
        { pos: 5, rider: '阿橙', team: 'orange', time: '1:19:30', gap: '+0:48' }
      ]
    },
    {
      round: 2, date: '2026-04-12', time: '06:40', name: '盐田绕圈赛', route: 'salt',
      winner: '老汤', team: 'silver',
      report: '侧风把主集团撕成三截。老汤在最后 10 公里单飞，把第二场胜利带回盐田港。',
      results: [
        { pos: 1, rider: '老汤', team: 'silver', time: '1:46:20', gap: '—' },
        { pos: 2, rider: '阿鹕', team: 'scarlet', time: '1:46:24', gap: '+0:04' },
        { pos: 3, rider: '白露', team: 'silver', time: '1:46:31', gap: '+0:11' },
        { pos: 4, rider: '小嘴', team: 'bluefin', time: '1:46:39', gap: '+0:19' },
        { pos: 5, rider: '阿橙', team: 'orange', time: '1:46:55', gap: '+0:35' }
      ]
    },
    {
      round: 3, date: '2026-05-17', time: '07:00', name: '渔港绕圈赛', route: 'harbor',
      winner: '小嘴', team: 'bluefin',
      report: '蓝鳍的冲刺火车第一次完整跑通。小嘴在终点前 200 米从阿鹕身边抽头，赢下半只车轮。',
      results: [
        { pos: 1, rider: '小嘴', team: 'bluefin', time: '2:28:10', gap: '—' },
        { pos: 2, rider: '阿鹕', team: 'scarlet', time: '2:28:12', gap: '+0:02' },
        { pos: 3, rider: '阿橙', team: 'orange', time: '2:28:18', gap: '+0:08' },
        { pos: 4, rider: '老汤', team: 'silver', time: '2:28:25', gap: '+0:15' },
        { pos: 5, rider: '小满', team: 'scarlet', time: '2:28:50', gap: '+0:40' }
      ]
    },
    {
      round: 4, date: '2026-06-14', time: '07:00', name: '断崖爬坡赛', route: 'cliff',
      winner: '苔丝', team: 'tundra',
      report: '第三坡，苔丝站起来摇车，没人跟得住。她以 3 小时 12 分登顶，把苔原送进积分榜前五。',
      results: [
        { pos: 1, rider: '苔丝', team: 'tundra', time: '3:12:15', gap: '—' },
        { pos: 2, rider: '阿鹕', team: 'scarlet', time: '3:13:07', gap: '+0:52' },
        { pos: 3, rider: '北北', team: 'tundra', time: '3:13:35', gap: '+1:20' },
        { pos: 4, rider: '老汤', team: 'silver', time: '3:14:20', gap: '+2:05' },
        { pos: 5, rider: '阿橙', team: 'orange', time: '3:15:33', gap: '+3:18' }
      ]
    },
    {
      round: 5, date: '2026-07-12', time: '06:30', name: '红树林穿越', route: 'mangrove',
      winner: '老汤', team: 'silver',
      report: '碎石、潮汐和两次涉水，把比赛变成生存战。老汤从 60 公里外单骑追回主集团，再赢一场。',
      results: [
        { pos: 1, rider: '老汤', team: 'silver', time: '2:36:50', gap: '—' },
        { pos: 2, rider: '阿鹕', team: 'scarlet', time: '2:37:08', gap: '+0:18' },
        { pos: 3, rider: '小嘴', team: 'bluefin', time: '2:37:34', gap: '+0:44' },
        { pos: 4, rider: '白露', team: 'silver', time: '2:37:52', gap: '+1:02' },
        { pos: 5, rider: '苔丝', team: 'tundra', time: '2:39:20', gap: '+2:30' }
      ]
    },
    {
      round: 6, date: '2026-09-13', time: '06:00', name: '千礁湖大环线', route: 'grand',
      winner: '阿鹕', team: 'scarlet',
      report: '152 公里的环湖赛，阿鹕在最后 40 公里单飞。赤喙把车队积分重新拉回第一。',
      results: [
        { pos: 1, rider: '阿鹕', team: 'scarlet', time: '5:42:30', gap: '—' },
        { pos: 2, rider: '老汤', team: 'silver', time: '5:43:42', gap: '+1:12' },
        { pos: 3, rider: '小嘴', team: 'bluefin', time: '5:46:10', gap: '+3:40' },
        { pos: 4, rider: '阿橙', team: 'orange', time: '5:48:45', gap: '+6:15' },
        { pos: 5, rider: '夜鹭', team: 'owl', time: '5:50:32', gap: '+8:02' }
      ]
    },
    {
      round: 7, date: '2026-10-18', time: '20:00', name: '夜航 200', route: 'night',
      winner: '夜鹭', team: 'owl',
      report: '雪鸮的主场。夜鹭全程领骑 120 公里，在日出前 6 分钟锁定胜局。',
      results: [
        { pos: 1, rider: '夜鹭', team: 'owl', time: '8:12:45', gap: '—' },
        { pos: 2, rider: '老汤', team: 'silver', time: '8:13:21', gap: '+0:36' },
        { pos: 3, rider: '阿鹕', team: 'scarlet', time: '8:13:50', gap: '+1:05' },
        { pos: 4, rider: '北北', team: 'tundra', time: '8:17:05', gap: '+4:20' },
        { pos: 5, rider: '小夜', team: 'owl', time: '8:19:35', gap: '+6:50' }
      ]
    },
    {
      round: 8, date: '2026-12-06', time: '09:00', name: '鹈鹕杯 · 群岛计时', route: 'tt',
      winner: null, team: null,
      report: '赛季最后一站。28 公里纯平路个人计时，赤喙领先银潮 12 分，冠军还没写完。',
      results: null
    }
  ],

  /* ---------- 赛场笔记 ---------- */
  journal: [
    {
      tag: '前瞻', date: '2026-11-30', title: '28 公里，12 分的差距',
      excerpt: '赤喙领先银潮 12 分，收官战的冠军还没写完。群岛计时没有爬坡，也没有借口。',
      href: '/race?round=8', read: '3 分钟'
    },
    {
      tag: '比赛', date: '2026-10-18', title: '夜鹭在日出前赢下夜航 200',
      excerpt: '雪鸮的主场。夜鹭全程领骑 120 公里，在日出前 6 分钟锁定胜局，老汤和阿鹕只能争第二。',
      href: '/race?round=7', read: '4 分钟'
    },
    {
      tag: '车队', date: '2026-10-20', title: '赤喙的 12 分，够不够守到终点？',
      excerpt: '银潮把差距咬到 12 分。收官战，赤喙只要盯住一个人，但那个人最近状态很好。',
      href: '/teams', read: '5 分钟'
    },
    {
      tag: '比赛', date: '2026-09-13', title: '阿鹕在千礁湖单飞 40 公里',
      excerpt: '152 公里的环湖赛，阿鹕在最后 40 公里单飞。赤喙把车队积分重新拉回第一。',
      href: '/race?round=6', read: '3 分钟'
    },
    {
      tag: '路线', date: '2026-08-02', title: '一条路线为什么要看潮汐',
      excerpt: '红树林的木板栈道只在高潮前后两小时开放。我们跟了三次潮汐，才把这条线画出来。',
      href: '/routes', read: '6 分钟'
    },
    {
      tag: '比赛', date: '2026-06-14', title: '苔丝和第三坡',
      excerpt: '第三坡，苔丝站起来摇车，没人跟得住。她以 3 小时 12 分登顶，把苔原送进积分榜前五。',
      href: '/race?round=4', read: '3 分钟'
    },
    {
      tag: '车队', date: '2026-07-20', title: '银潮的秒表',
      excerpt: '工程师车队把每一次轮转都算到秒。他们不常赢，但很少掉队，这也是他们还在争冠的原因。',
      href: '/teams', read: '4 分钟'
    },
    {
      tag: '路线', date: '2026-03-01', title: '白灯塔的第一堂课',
      excerpt: '没有机动车，也没有像样的爬坡。第一次跟团的人，都从这里开始。',
      href: '/routes', read: '3 分钟'
    },
    {
      tag: '人物', date: '2026-05-30', title: '小满的 300 米',
      excerpt: '冲线前 300 米，她会主动退开，然后比谁都大声地喊。赤喙的冲刺火车，最后一节是她。',
      href: '/rider?name=%E5%B0%8F%E6%BB%A1', read: '3 分钟'
    }
  ]
};
