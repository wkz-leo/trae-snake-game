# 🐍 贪吃蛇 Rogue 玩法扩展计划

## 核心设计目标

1. **爽快刷刷刷**：高频击杀、快速成长、即时反馈的打击感
2. **Build 养成**：多种路线选择、装备搭配、技能组合

---

## 一、Rogue 模式核心机制

### 1.1 地图系统
- **随机生成地图**：每局游戏随机生成障碍物分布
- **房间/关卡制**：每吃 5 个食物通关一个房间
- **商店房间**：每 3 个房间出现商店，可购买道具/装备
- **精英怪**：每 5 个房间出现，击败后必掉装备
- **BOSS 房间**：每 10 个房间出现，击败后大幅奖励

### 1.2 刷怪机制
- **普通怪**：静止障碍物，碰到即死
- **移动怪**：按固定路线移动的障碍物
- **追逐怪**：会向蛇头方向移动的障碍物
- **分裂食物**：特殊食物，吃后会分裂成多个小食物

### 1.3 成长系统
- **经验值**：吃食物获得经验
- **升级**：每升一级选择一项强化
- **装备栏**：蛇头、蛇身、蛇尾各一个装备槽

---

## 二、Build 养成系统

### 2.1 属性系统
| 属性 | 说明 |
|------|------|
| 生命值 (HP) | 蛇被撞几次会死 |
| 攻击力 (ATK) | 每次撞到障碍物造成伤害 |
| 防御力 (DEF) | 减少受到的伤害 |
| 移动速度 (SPD) | 影响蛇的移动速度 |
| 经验倍率 (EXP) | 加成获取的经验 |
| 金币倍率 (GOLD) | 加成获取的金币 |

### 2.2 装备系统
| 装备槽 | 可装备类型 |
|--------|------------|
| 蛇头 | 护盾、荆棘、穿透、吸附 |
| 蛇身 | 护甲、灼烧、冰冻、连锁 |
| 蛇尾 | 加速、隐身、诱惑、分裂 |

### 2.3 技能系统（主动技能）
| 技能 | 效果 | 冷却 |
|------|------|------|
| 闪现 | 瞬间移动到指定方向 | 10秒 |
| 护盾 | 3秒内无敌 | 15秒 |
| 地雷 | 在当前位置放置地雷 | 20秒 |
| 治愈 | 回复50%最大HP | 30秒 |
| 狂暴 | 5秒内攻击力翻倍 | 25秒 |

### 2.4 强化选择（升级时）
每升一级从 3 个随机强化中选择 1 个：
- **属性强化**：+10% 属性
- **技能解锁**：获得/升级技能
- **装备强化**：提升装备效果
- **特殊能力**：穿透、反弹、分裂等

---

## 三、数据结构设计

### 3.1 前端类型定义
```typescript
// game.ts 新增
interface RogueState extends GameState {
  room: number;
  score: number;
  exp: number;
  expToNextLevel: number;
  level: number;
  gold: number;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  speed: number;
  expMultiplier: number;
  goldMultiplier: number;
  equipment: EquipmentSlots;
  skills: ActiveSkill[];
  abilities: PassiveAbility[];
  currentMap: MapCell[][];
  entities: Entity[];
}

interface EquipmentSlots {
  head: Equipment | null;
  body: Equipment | null;
  tail: Equipment | null;
}

interface Equipment {
  id: string;
  name: string;
  slot: 'head' | 'body' | 'tail';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  stats: Partial<Stats>;
  specialEffect: string;
  level: number;
}

interface ActiveSkill {
  id: string;
  name: string;
  level: number;
  cooldown: number;
  currentCooldown: number;
  effect: (state: RogueState) => RogueState;
}

interface PassiveAbility {
  id: string;
  name: string;
  description: string;
  effect: (state: RogueState) => RogueState;
}

interface Entity {
  id: string;
  type: 'obstacle' | 'monster' | 'elite' | 'boss' | 'shop';
  position: Point;
  movement?: Point;
  hp?: number;
  reward?: { exp: number; gold: number; equipment?: Equipment };
}

interface MapCell {
  type: 'empty' | 'wall' | 'obstacle' | 'food' | 'entity';
}
```

### 3.2 装备效果定义
```typescript
// 蛇头装备效果
const headEquipments = {
  shield: {
    name: '护盾',
    effect: '受到伤害时，抵消1次',
    stats: { maxHp: 10 }
  },
  thorns: {
    name: '荆棘',
    effect: '反弹受到伤害的50%给障碍物',
    stats: { atk: 5 }
  }
};

// 蛇身装备效果
const bodyEquipments = {
  armor: {
    name: '护甲',
    effect: '减少10%受到的伤害',
    stats: { def: 5 }
  },
  burning: {
    name: '灼烧',
    effect: '接触障碍物时造成持续伤害',
    stats: { atk: 3 }
  }
};

// 蛇尾装备效果
const tailEquipments = {
  speed: {
    name: '加速',
    effect: '移动速度+15%',
    stats: { speed: 0.15 }
  },
  split: {
    name: '分裂',
    effect: '有20%几率额外生成一个食物',
    stats: { expMultiplier: 0.1 }
  }
};
```

---

## 四、游戏流程

### 4.1 Roguelike 局内流程
```
开始游戏
    ↓
生成第1房间地图
    ↓
┌─────────────────┐
│  移动 + 吃食物  │ ← 循环
│  击杀障碍物     │
│  躲避/战斗      │
└─────────────────┘
    ↓ (吃完房间食物)
┌─────────────────┐
│   房间完成结算  │ → 经验、金币、装备
│   升级选择     │
└─────────────────┘
    ↓
判断房间类型
    ↓
┌────┬────┬────┐
│商店│精英│BOSS│
└────┴────┴────┘
    ↓
生成下一个房间
    ↓ (10房间后)
  通关结算
```

### 4.2 升级选择界面
```
┌─────────────────────────────────────┐
│         升 级！ 当前 Lv.3          │
├─────────────────────────────────────┤
│                                     │
│  ┌─────────┐ ┌─────────┐ ┌───────┐ │
│  │ +15% 攻击 │ │ +10% 生命 │ │ 闪现  │ │
│  │         │ │         │ │ 技能  │ │
│  │  选中   │ │         │ │      │ │
│  └─────────┘ └─────────┘ └───────┘ │
│                                     │
│        选择一项强化继续游戏          │
└─────────────────────────────────────┘
```

---

## 五、UI 界面设计

### 5.1 游戏页面 HUD
```
┌──────────────────────────────────────────────────┐
│ Lv.3  ████████░░ 80/100 EXP    💰 150  🏆 5/10 │
├──────────────────────────────────────────────────┤
│ HP: ████████░░ 80/100     ATK: 15  DEF: 8      │
├──────────────────────────────────────────────────┤
│                                                  │
│              [游戏画布 Canvas]                   │
│                                                  │
├──────────────────────────────────────────────────┤
│ [技能1: 闪现 ⚡ 3s] [技能2: 护盾 🛡 12s]        │
│                                                  │
│ [头部: 护盾] [身体: 灼烧] [尾部: 加速]          │
└──────────────────────────────────────────────────┘
```

### 5.2 商店界面
```
┌─────────────────────────────────────┐
│           商店 - Room 6            │
├─────────────────────────────────────┤
│  💰 你的金币: 150                   │
├─────────────────────────────────────┤
│  [护甲]        100💰  减少伤害     │
│  [灼烧]        120💰  持续伤害     │
│  [闪现技能]    200💰  瞬间移动     │
├─────────────────────────────────────┤
│           [离开商店]                │
└─────────────────────────────────────┘
```

---

## 六、实现步骤

### Phase 1: 核心框架
1. 创建 `RogueState` 类型和 `RogueMode` 类
2. 实现 `GameMode` 接口
3. 创建地图生成器
4. 实现房间/关卡系统

### Phase 2: 实体系统
1. 实现障碍物实体
2. 实现移动怪 AI
3. 实现精英怪/BOSS
4. 实现商店 NPC

### Phase 3: 养成系统
1. 实现属性系统
2. 实现装备系统
3. 实现技能系统
4. 实现升级选择 UI

### Phase 4: 数值平衡
1. 调整初始属性
2. 平衡装备效果
3. 调整敌人强度曲线
4. 添加成长反馈 UI

---

## 七、文件结构
```
client/src/features/game/
├── modes/
│   ├── GameMode.ts          # 游戏模式接口
│   ├── ClassicMode.ts       # 经典模式
│   └── RogueMode.ts         # Rogue 模式
├── entities/
│   ├── Snake.ts            # 蛇实体
│   ├── Food.ts             # 食物实体
│   ├── Obstacle.ts         # 障碍物
│   ├── Monster.ts          # 怪物
│   └── Boss.ts             # BOSS
├── systems/
│   ├── MapGenerator.ts     # 地图生成
│   ├── EquipmentSystem.ts  # 装备系统
│   ├── SkillSystem.ts      # 技能系统
│   └── LevelUpSystem.ts    # 升级系统
└── stores/
    └── rogueStore.ts       # Rogue 状态管理
```

---

## 八、扩展预留

### 8.1 后续可添加内容
- **遗物系统**：局外永久强化
- **成就系统**：挑战目标奖励
- **图鉴系统**：收集装备/怪物资料
- **赛季系统**：周期性重置的挑战

### 8.2 多人模式预留
- `MultiplayerState` 类型
- `Player` 接口
- 实时同步协议

---

## 九、技术要点

1. **性能优化**：房间切换时重置 Canvas，避免内存泄漏
2. **状态管理**：使用 Zustand 管理复杂状态
3. **随机性**：使用 seeded random 保证可复现性
4. **存档系统**：局内自动存档，断线重连

---

**请确认此计划，我将开始实现 Rogue 模式的核心框架。**
