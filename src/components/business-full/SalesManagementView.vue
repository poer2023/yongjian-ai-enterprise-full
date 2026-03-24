<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue';
import {
  ArrowLeft,
  Bot,
  Briefcase,
  ChartColumn,
  CircleAlert,
  Database,
  GripVertical,
  LayoutDashboard,
  ListTodo,
  Send,
  Settings2,
  Sparkles,
  Target,
  Users,
} from 'lucide-vue-next';
import { useRoute, useRouter } from 'vue-router';

type TaskStatus = '推进中' | '待跟进' | '高风险' | '已完成';
type PerspectiveMode = 'manager' | 'member';
type MessageRole = 'system' | 'user' | 'assistant';
type ResizeTarget = 'left' | 'right';
type CenterTabKey = 'summary' | 'stage' | 'customer' | 'members';

interface SalesTask {
  id: string;
  title: string;
  account: string;
  stage: string;
  owner: string;
  status: TaskStatus;
  dueAt: string;
  nextAction: string;
  summary: string;
  tags: string[];
}

interface TeamMetric {
  label: string;
  value: string;
  trend: string;
}

interface BoardItem {
  title: string;
  detail: string;
  tone: 'neutral' | 'warning' | 'success';
}

interface TeamBoard {
  automations: BoardItem[];
  materials: BoardItem[];
  insights: BoardItem[];
}

interface TeamWorkspace {
  id: string;
  tenantName: string;
  teamName: string;
  roleLabel: string;
  syncTime: string;
  memberCount: number;
  summary: string;
  questions: string[];
  tasks: SalesTask[];
  metrics: TeamMetric[];
  board: TeamBoard;
}

interface ChatMessage {
  id: string;
  role: MessageRole;
  author: string;
  text: string;
  timestamp: string;
}

const teams: TeamWorkspace[] = [
  {
    id: 'east-direct',
    tenantName: '华东大区',
    teamName: '华东直营销售团队',
    roleLabel: '销售负责人',
    syncTime: '今天 11:20',
    memberCount: 4,
    summary: '当前需要把重点客户推进、报价节奏和回款风险放在同一个工作台里统一判断。',
    questions: ['总结本周最需要负责人介入的客户', '给我一版周会复盘提纲', '把高风险商机拆成行动项'],
    tasks: [
      {
        id: 'east-1',
        title: '嘉诚集团年度框架续签',
        account: '嘉诚集团',
        stage: '方案澄清',
        owner: '林嘉豪',
        status: '推进中',
        dueAt: '今天 17:00',
        nextAction: '整理折扣边界并安排负责人参与最终方案会',
        summary: '客户已确认采购范围，但对付款节点和实施排期仍有分歧，需要在本周锁定商务口径。',
        tags: ['高潜客户', '报价中', '负责人介入'],
      },
      {
        id: 'east-2',
        title: '云岚制造回款预警',
        account: '云岚制造',
        stage: '回款跟催',
        owner: '周宁',
        status: '高风险',
        dueAt: '明天 10:30',
        nextAction: '补齐验收材料并同步财务确认发票重开时间',
        summary: '客户财务要求补发一版验收清单，否则本月 180 万回款可能顺延到下月。',
        tags: ['回款风险', '财务协同'],
      },
      {
        id: 'east-3',
        title: '盛禾连锁试点扩区',
        account: '盛禾连锁',
        stage: '试点复盘',
        owner: '许岚',
        status: '待跟进',
        dueAt: '今天 15:00',
        nextAction: '补充试点 ROI 数据，推动客户进入第二批门店扩区评估',
        summary: '试点反馈积极，但客户要求看到一版标准化 ROI 模型后再决定是否扩区。',
        tags: ['试点转化', '数据证明'],
      },
      {
        id: 'east-4',
        title: '本周团队周会纪要',
        account: '团队内部',
        stage: '已归档',
        owner: '程果',
        status: '已完成',
        dueAt: '已完成',
        nextAction: '沉淀成标准模板，供下周复用',
        summary: '上周周会纪要和负责人决策点已经整理，可直接作为本次复盘和提问上下文。',
        tags: ['沉淀模板', '已完成'],
      },
    ],
    metrics: [
      { label: '本月目标达成', value: '72%', trend: '+8% 环比' },
      { label: '重点商机金额', value: '￥1,280 万', trend: '4 个项目在推进' },
      { label: '回款风险金额', value: '￥180 万', trend: '1 个项目需本周处理' },
      { label: '负责人待决策', value: '3 项', trend: '较昨日减少 1 项' },
    ],
    board: {
      automations: [
        { title: '周会前自动汇总', detail: '周五 16:30 自动整理本周推进、风险和负责人待决策事项。', tone: 'success' },
        { title: '报价审批提醒', detail: '检测到折扣超边界时自动推送给负责人和商务支持。', tone: 'neutral' },
        { title: '回款异常预警', detail: '逾期 7 天以上商机会进入高风险区并生成补救建议。', tone: 'warning' },
      ],
      materials: [
        { title: '报价策略包', detail: '最新版本 2026Q1，可直接引用折扣边界和审批条件。', tone: 'neutral' },
        { title: '行业案例素材', detail: '制造业、连锁零售两个行业案例已更新到可发送状态。', tone: 'success' },
        { title: '验收资料清单', detail: '云岚制造项目缺 2 份附件，建议直接从这里补齐。', tone: 'warning' },
      ],
      insights: [
        { title: '负责人建议', detail: '本周优先盯住嘉诚续签和云岚回款，其他商机按模板推进即可。', tone: 'warning' },
        { title: '团队节奏判断', detail: '新增线索不是短板，真正卡点在报价边界和跨部门资料流转。', tone: 'neutral' },
        { title: '可复用动作', detail: '把盛禾试点 ROI 结构沉淀后，可复制到其他试点转正商机。', tone: 'success' },
      ],
    },
  },
  {
    id: 'ka-core',
    tenantName: '战略客户中心',
    teamName: 'KA 大客户团队',
    roleLabel: '经营分析',
    syncTime: '今天 09:40',
    memberCount: 4,
    summary: '当前更适合以账户制工作台来管理多线程大客户推进，而不是单次表单输入。',
    questions: ['生成 KA 客户经营复盘', '列出本周高层拜访准备项', '总结客户经营风险'],
    tasks: [
      {
        id: 'ka-1',
        title: '恒曜集团集团化采购推进',
        account: '恒曜集团',
        stage: '高层拜访',
        owner: '王言',
        status: '推进中',
        dueAt: '今天 18:30',
        nextAction: '把试点结果与集团化框架采购收益整合成一页决策摘要',
        summary: '客户方 CIO 已接受技术方案，但 CFO 仍要求看到更清晰的 ROI 与年度采购节奏。',
        tags: ['集团采购', '高层拜访'],
      },
      {
        id: 'ka-2',
        title: '泰岳能源招投联动',
        account: '泰岳能源',
        stage: '商机评估',
        owner: '陈朔',
        status: '待跟进',
        dueAt: '明天 14:00',
        nextAction: '协调售前和交付确认实施资源，再决定是否升级投标优先级',
        summary: '客户有多个业务部门同时提需求，当前需要判断是集中拿单还是分阶段推进。',
        tags: ['资源评估', '方案联动'],
      },
      {
        id: 'ka-3',
        title: '曜石科技续费流失风险',
        account: '曜石科技',
        stage: '续费保卫',
        owner: '赵可',
        status: '高风险',
        dueAt: '今天 16:00',
        nextAction: '准备降配续费和增购替代两版策略，避免直接丢单',
        summary: '客户使用深度下降，采购经理倾向削减预算，需要先拿到使用价值证明再谈续费。',
        tags: ['续费风险', '使用率下降'],
      },
    ],
    metrics: [
      { label: 'KA 覆盖账户', value: '18 家', trend: '本周新增 1 家' },
      { label: '大客户 pipeline', value: '￥3,460 万', trend: '其中 2 个集团化项目' },
      { label: '高层拜访待准备', value: '2 场', trend: '48 小时内' },
      { label: '续费风险账户', value: '1 家', trend: '需今天给策略' },
    ],
    board: {
      automations: [
        { title: '拜访战报生成', detail: '会议结束后自动整理纪要、客户顾虑和下步动作。', tone: 'success' },
        { title: '账户画像刷新', detail: '每日同步项目、关系人和历史报价记录。', tone: 'neutral' },
        { title: '续费流失预警', detail: '使用率连续下降时自动进入高风险队列。', tone: 'warning' },
      ],
      materials: [
        { title: '高层汇报 deck', detail: '适合集团化采购推进的 8 页模板。', tone: 'neutral' },
        { title: '续费价值证明', detail: '可直接调取近 90 天关键功能使用情况。', tone: 'success' },
        { title: '行业策略简报', detail: '能源行业竞品报价变化需要重点关注。', tone: 'warning' },
      ],
      insights: [
        { title: '经营建议', detail: 'KA 团队更需要“账户经营板”，右侧看板应保持对高层拜访和续费风险的持续曝光。', tone: 'warning' },
        { title: '资料优先级', detail: '先看决策摘要，其次是 ROI 证明，再看完整方案。', tone: 'neutral' },
        { title: '可复用输出', detail: '高层拜访准备单和纪要可以沉淀为长期模板。', tone: 'success' },
      ],
    },
  },
  {
    id: 'channel-growth',
    tenantName: '渠道事业部',
    teamName: '渠道增长团队',
    roleLabel: '业务负责人',
    syncTime: '昨天 18:15',
    memberCount: 4,
    summary: '渠道团队的核心不在对话量，而在渠道伙伴状态、联合推进动作和转化节点的连续跟踪。',
    questions: ['输出渠道周报摘要', '梳理本周渠道伙伴分层动作', '哪些伙伴需要总部支持'],
    tasks: [
      {
        id: 'channel-1',
        title: '南区总代季度启动',
        account: '南区总代',
        stage: '联合计划',
        owner: '罗意',
        status: '推进中',
        dueAt: '本周三 11:00',
        nextAction: '确认联合活动名额和市场预算，再推进渠道承诺签字',
        summary: '总代愿意配合季度活动，但希望总部先给到联合营销资源和客户名单支持。',
        tags: ['渠道赋能', '联合活动'],
      },
      {
        id: 'channel-2',
        title: '华中伙伴流失预警',
        account: '华中伙伴',
        stage: '关系修复',
        owner: '杜清',
        status: '高风险',
        dueAt: '今天 19:00',
        nextAction: '梳理过去 3 个月支持记录并准备负责人回访提纲',
        summary: '该伙伴连续两个月无新增报备，且明确表达对支持响应速度不满。',
        tags: ['伙伴流失', '负责人回访'],
      },
      {
        id: 'channel-3',
        title: '新伙伴 onboarding',
        account: '北方新伙伴',
        stage: '培训准备',
        owner: '宋斐',
        status: '待跟进',
        dueAt: '明天 09:00',
        nextAction: '整理 onboarding 材料包并安排第一轮产品培训',
        summary: '合作已签约，但渠道团队尚未完成培训、素材和销售流程交接。',
        tags: ['新伙伴', '培训启动'],
      },
    ],
    metrics: [
      { label: '活跃渠道伙伴', value: '26 家', trend: '本周新增 2 家' },
      { label: '联合 pipeline', value: '￥860 万', trend: '同比提升 12%' },
      { label: '伙伴流失风险', value: '2 家', trend: '需本周回访' },
      { label: '待完成赋能', value: '5 项', trend: '其中 2 项今天到期' },
    ],
    board: {
      automations: [
        { title: '渠道周报汇总', detail: '自动归纳伙伴报备、活动进展和总部支持请求。', tone: 'success' },
        { title: '伙伴健康分刷新', detail: '结合报备量、活动参与和跟进频次生成健康分。', tone: 'neutral' },
        { title: '流失预警广播', detail: '连续两周无跟进的伙伴自动进入右侧风险栏。', tone: 'warning' },
      ],
      materials: [
        { title: 'Onboarding 材料包', detail: '含产品介绍、案例、报价体系和伙伴分工说明。', tone: 'success' },
        { title: '联合活动模板', detail: '可直接复制到各区域伙伴的季度活动计划。', tone: 'neutral' },
        { title: '回访提纲', detail: '适用于高风险伙伴的负责人介入场景。', tone: 'warning' },
      ],
      insights: [
        { title: '经营判断', detail: '渠道团队的工作台应该持续暴露伙伴健康度，而不是等汇报后再看。', tone: 'warning' },
        { title: '协同短板', detail: '市场资源分配和培训节奏是当前转化瓶颈。', tone: 'neutral' },
        { title: '建议动作', detail: '把 onboarding、活动推进、风险回访做成三条固定泳道。', tone: 'success' },
      ],
    },
  },
];

const route = useRoute();
const router = useRouter();
const fallbackTeam = teams[0] as TeamWorkspace;
const getPrimaryTask = (team: TeamWorkspace): SalesTask => team.tasks[0] as SalesTask;
const memberNameMap: Record<string, string> = {
  'east-direct': '林嘉豪',
  'ka-core': '王言',
  'channel-growth': '罗意',
};

const currentTeamId = ref(fallbackTeam.id);
const activeTaskId = ref(getPrimaryTask(fallbackTeam).id);
const perspective = ref<PerspectiveMode>('manager');
const activeCenterTab = ref<CenterTabKey>('summary');
const composerText = ref('');
const customMessages = ref<ChatMessage[]>([]);
const feedbackMessage = ref('当前页面全部为 Demo 交互，团队、任务、问答和右侧能力面板均为 Mock。');

const panelContainer = ref<HTMLElement | null>(null);
const leftPanelWidth = ref(320);
const rightPanelWidth = ref(360);

const dragState = {
  target: null as ResizeTarget | null,
  startX: 0,
  startLeftWidth: 0,
  startRightWidth: 0,
  containerWidth: 0,
};

const currentTeam = computed<TeamWorkspace>(() => {
  return teams.find((team) => team.id === currentTeamId.value) ?? fallbackTeam;
});

const currentMemberName = computed(() => {
  return memberNameMap[currentTeam.value.id] ?? currentTeam.value.tasks[0]?.owner ?? '当前成员';
});

const myTasks = computed(() => {
  const ownedTasks = currentTeam.value.tasks.filter((task) => task.owner === currentMemberName.value);
  return ownedTasks.length > 0 ? ownedTasks : currentTeam.value.tasks.slice(0, Math.min(2, currentTeam.value.tasks.length));
});

const activeTaskOptions = computed(() => {
  return perspective.value === 'manager' ? currentTeam.value.tasks : myTasks.value;
});

const selectedTask = computed<SalesTask>(() => {
  return activeTaskOptions.value.find((task) => task.id === activeTaskId.value) ?? activeTaskOptions.value[0] ?? getPrimaryTask(currentTeam.value);
});

const sourceList = computed(() => {
  if (!selectedTask.value) return [];
  return [
    `${currentTeam.value.teamName} / 任务清单 / 最新同步`,
    `${selectedTask.value.account} / 跟进纪要 / 最近 7 天`,
    `${selectedTask.value.account} / 企业素材库 / 可引用资料`,
  ];
});

const stageBoard = computed(() => {
  return [
    { label: '商务谈判', value: currentTeam.value.tasks.filter((task) => task.stage.includes('方案') || task.stage.includes('商务')).length },
    { label: '签约推进', value: currentTeam.value.tasks.filter((task) => task.tags.includes('报价中') || task.tags.includes('集团采购')).length },
    { label: '交付准备', value: currentTeam.value.tasks.filter((task) => task.stage.includes('试点') || task.stage.includes('培训')).length },
    { label: '追款风险', value: currentTeam.value.tasks.filter((task) => task.stage.includes('回款') || task.status === '高风险').length },
  ];
});

const customerRelationCards = computed(() => {
  return [
    {
      title: '客户关系管理',
      detail: `${selectedTask.value.account} 当前主要由 ${selectedTask.value.owner} 负责推进，建议继续围绕「${selectedTask.value.stage}」组织沟通。`,
      tone: 'neutral' as const,
    },
    {
      title: '客户特征',
      detail: `当前客户更关注 ${selectedTask.value.tags.join('、')}，适合带着结构化材料和案例切入。`,
      tone: 'success' as const,
    },
    {
      title: '切入点',
      detail: `下一轮推进建议聚焦：${selectedTask.value.nextAction}`,
      tone: selectedTask.value.status === '高风险' ? 'warning' as const : 'neutral' as const,
    },
  ];
});

const memberDraftPreview = computed(() => {
  return {
    progress: `已推进 ${selectedTask.value.account} 至「${selectedTask.value.stage}」阶段，当前主要进展为：${selectedTask.value.summary}`,
    blocker: selectedTask.value.status === '高风险' ? `需要支持：${selectedTask.value.nextAction}` : '当前暂无必须升级的问题，按既定路径继续推进即可。',
    nextStep: `下步动作：${selectedTask.value.nextAction}`,
  };
});

const visibleQuestionList = computed(() => {
  if (perspective.value === 'manager') {
    return currentTeam.value.questions;
  }

  return [
    '帮我整理当前任务汇报',
    '提炼这项任务的风险和需要支持',
    '生成发给负责人的简版更新',
  ];
});

const rightPanelTitle = computed(() => {
  return perspective.value === 'manager' ? 'AI 管理助手' : 'AI 汇报助手';
});

const rightPanelPlaceholder = computed(() => {
  return perspective.value === 'manager'
    ? '例如：请基于当前任务和团队汇报，生成负责人周会汇报版本'
    : '例如：把这项任务整理成本周进展、问题和下步动作，便于我直接提交';
});

const centerTabs = computed(() => {
  if (perspective.value === 'manager') {
    return [
      { key: 'summary' as CenterTabKey, label: 'AI 总结整理' },
      { key: 'stage' as CenterTabKey, label: '销售进度看板' },
      { key: 'customer' as CenterTabKey, label: '客户关系管理' },
      { key: 'members' as CenterTabKey, label: '成员汇报概览' },
    ];
  }

  return [
    { key: 'summary' as CenterTabKey, label: '当前任务' },
    { key: 'stage' as CenterTabKey, label: 'AI 整理预览' },
    { key: 'customer' as CenterTabKey, label: '提交说明' },
  ];
});

const conversationSeed = computed<ChatMessage[]>(() => {
  if (!selectedTask.value) return [];

  if (perspective.value === 'member') {
    return [
      {
        id: `${currentTeam.value.id}-${selectedTask.value.id}-member-system`,
        role: 'system',
        author: '汇报上下文',
        text: `当前以成员身份进入「${currentTeam.value.teamName}」，你只能查看自己的任务和自己的汇报内容。当前任务是“${selectedTask.value.title}”。`,
        timestamp: currentTeam.value.syncTime,
      },
      {
        id: `${currentTeam.value.id}-${selectedTask.value.id}-member-assistant`,
        role: 'assistant',
        author: 'AI 汇报助手',
        text: '我会先把零散进展整理成结构化汇报，再生成可以直接提交给负责人的版本。',
        timestamp: '刚刚刷新',
      },
    ];
  }

  return [
    {
      id: `${currentTeam.value.id}-${selectedTask.value.id}-system`,
      role: 'system',
      author: '系统上下文',
      text: `已进入「${currentTeam.value.teamName}」销售工作台。当前选中的任务是“${selectedTask.value.title}”，请基于任务摘要、负责人动作、企业素材和团队经营目标来组织回答。`,
      timestamp: currentTeam.value.syncTime,
    },
    {
      id: `${currentTeam.value.id}-${selectedTask.value.id}-assistant`,
      role: 'assistant',
      author: '销售管理智能体',
      text: `当前建议先处理：${selectedTask.value.nextAction}。如果你要开周会，我会优先输出风险、负责人决策点和下一步动作清单。`,
      timestamp: '刚刚刷新',
    },
  ];
});

const visibleMessages = computed(() => {
  return [...conversationSeed.value, ...customMessages.value];
});

const insightCards = computed(() => {
  if (!selectedTask.value) return currentTeam.value.board.insights;

  const taskInsight: BoardItem = selectedTask.value.status === '高风险'
    ? {
        title: '当前任务判断',
        detail: `“${selectedTask.value.title}”已经进入高风险状态，建议今天内完成 ${selectedTask.value.nextAction}。`,
        tone: 'warning',
      }
    : {
        title: '当前任务判断',
        detail: `“${selectedTask.value.title}”仍有推进窗口，建议围绕 ${selectedTask.value.stage} 继续收敛决策材料。`,
        tone: 'success',
      };

  return [taskInsight, ...currentTeam.value.board.insights];
});

const syncRouteTeam = (teamId: string) => {
  if (route.query.team === teamId) return;
  router.replace({
    name: 'sales-management',
    query: { team: teamId },
  });
};

const selectTask = (taskId: string) => {
  activeTaskId.value = taskId;
  composerText.value = '';
  customMessages.value = [];
  feedbackMessage.value = `已切换到“${selectedTask.value?.title ?? '当前任务'}”，中间对话和右侧能力面板都会跟随任务上下文刷新。`;
};

const setPerspective = (mode: PerspectiveMode) => {
  perspective.value = mode;
  activeCenterTab.value = 'summary';
  feedbackMessage.value =
    mode === 'manager'
      ? '当前为负责人视角，右侧看板更强调风险、经营判断和自动化编排。'
      : '当前为成员视角，只展示自己的待办任务和自己的汇报内容。';
};

const goBackToAgents = () => {
  router.push({ name: 'agents' });
};

const appendAssistantReply = (question: string) => {
  if (!selectedTask.value) return;

  const replyText = perspective.value === 'manager'
    ? `围绕“${selectedTask.value.title}”，当前建议是：1）先完成 ${selectedTask.value.nextAction}；2）把 ${selectedTask.value.stage} 需要的证明材料从功能看板补齐；3）周会上只讨论风险、负责人决策点和本周能否向前推进一格。当前输出为前端 Mock。`
    : `已按成员汇报口径整理“${selectedTask.value.title}”：本周进展围绕 ${selectedTask.value.stage} 展开，风险点是 ${selectedTask.value.summary}，下步动作建议写成“${selectedTask.value.nextAction}”。当前输出为前端 Mock。`;

  customMessages.value.push({
    id: `assistant-${Date.now()}`,
    role: 'assistant',
    author: perspective.value === 'manager' ? '销售管理智能体' : 'AI 汇报助手',
    text: question.includes('周会')
      ? `周会版本建议：先讲 ${selectedTask.value.account} 当前处于“${selectedTask.value.stage}”，再说明风险点“${selectedTask.value.summary}”，最后明确负责人动作“${selectedTask.value.nextAction}”。当前输出为前端 Mock。`
      : replyText,
    timestamp: '刚刚',
  });
};

const sendMessage = (prefill?: string) => {
  const nextQuestion = (prefill ?? composerText.value).trim();
  if (!nextQuestion) {
    feedbackMessage.value = '请先输入一个问题，或直接点击上方快捷提问。';
    return;
  }

  customMessages.value.push({
    id: `user-${Date.now()}`,
    role: 'user',
    author: perspective.value === 'manager' ? '负责人' : '成员',
    text: nextQuestion,
    timestamp: '刚刚',
  });

  composerText.value = '';
  appendAssistantReply(nextQuestion);
  feedbackMessage.value = `已基于“${selectedTask.value?.title ?? '当前任务'}”生成一轮 Mock 对话。`;
};

const getTaskStatusClass = (status: TaskStatus) => {
  if (status === '高风险') return 'is-warning';
  if (status === '已完成') return 'is-success';
  if (status === '推进中') return 'is-active';
  return 'is-muted';
};

const getBoardToneClass = (tone: BoardItem['tone']) => {
  if (tone === 'warning') return 'is-warning';
  if (tone === 'success') return 'is-success';
  return 'is-neutral';
};

const stopResize = () => {
  dragState.target = null;
  document.removeEventListener('mousemove', onMouseMove);
  document.removeEventListener('mouseup', stopResize);
  document.body.style.cursor = '';
  document.body.style.userSelect = '';
};

const onMouseMove = (event: MouseEvent) => {
  if (!dragState.target || !panelContainer.value) return;

  const minLeft = 280;
  const minRight = 320;
  const minCenter = 420;
  const maxLeft = dragState.containerWidth - rightPanelWidth.value - minCenter;
  const maxRight = dragState.containerWidth - leftPanelWidth.value - minCenter;

  if (dragState.target === 'left') {
    const offset = event.clientX - dragState.startX;
    leftPanelWidth.value = Math.min(Math.max(dragState.startLeftWidth + offset, minLeft), Math.max(minLeft, maxLeft));
    return;
  }

  const offset = dragState.startX - event.clientX;
  rightPanelWidth.value = Math.min(Math.max(dragState.startRightWidth + offset, minRight), Math.max(minRight, maxRight));
};

const startResize = (target: ResizeTarget, event: MouseEvent) => {
  if (!panelContainer.value || window.innerWidth < 1200) return;

  dragState.target = target;
  dragState.startX = event.clientX;
  dragState.startLeftWidth = leftPanelWidth.value;
  dragState.startRightWidth = rightPanelWidth.value;
  dragState.containerWidth = panelContainer.value.clientWidth;

  document.addEventListener('mousemove', onMouseMove);
  document.addEventListener('mouseup', stopResize);
  document.body.style.cursor = 'col-resize';
  document.body.style.userSelect = 'none';
};

watch(
  () => route.query.team,
  (teamQuery) => {
    const nextTeamId = typeof teamQuery === 'string' ? teamQuery : fallbackTeam.id;
    const matchedTeam = teams.find((team) => team.id === nextTeamId) ?? fallbackTeam;
    currentTeamId.value = matchedTeam.id;
  },
  { immediate: true },
);

watch(
  () => currentTeamId.value,
  (teamId) => {
    syncRouteTeam(teamId);
    activeTaskId.value = activeTaskOptions.value[0]?.id ?? '';
    activeCenterTab.value = 'summary';
    customMessages.value = [];
  },
  { immediate: true },
);

watch(
  () => perspective.value,
  () => {
    activeTaskId.value = activeTaskOptions.value[0]?.id ?? getPrimaryTask(currentTeam.value).id;
    activeCenterTab.value = 'summary';
    customMessages.value = [];
  },
);

watch(
  () => activeTaskId.value,
  (taskId) => {
    if (!taskId && activeTaskOptions.value[0]) {
      activeTaskId.value = activeTaskOptions.value[0].id;
    }
  },
  { immediate: true },
);

onUnmounted(() => {
  stopResize();
});
</script>

<template>
  <div class="sales-workspace-page">
    <header class="workspace-header">
      <div class="header-main">
        <button type="button" class="back-btn" @click="goBackToAgents">
          <ArrowLeft :size="16" />
        </button>
        <div class="header-icon">
          <Briefcase :size="20" />
        </div>
        <div class="header-meta-row">
          <h1 class="workspace-title">销售管理工作台</h1>
          <div class="perspective-switch header-perspective-switch">
            <button type="button" :class="{ active: perspective === 'manager' }" @click="setPerspective('manager')">负责人</button>
            <button type="button" :class="{ active: perspective === 'member' }" @click="setPerspective('member')">成员</button>
          </div>
        </div>
      </div>

      <div class="header-actions">
        <button type="button" class="header-btn primary-header-btn">
          <Sparkles :size="15" />
          新建周会笔记
        </button>
        <label class="team-select-wrap">
          <Settings2 :size="15" />
          <select v-model="currentTeamId" class="team-select">
            <option v-for="team in teams" :key="team.id" :value="team.id">{{ team.teamName }}</option>
          </select>
        </label>
      </div>
    </header>

    <div ref="panelContainer" class="workspace-shell">
      <aside class="workspace-panel left-panel" :style="{ width: `${leftPanelWidth}px` }">
        <div class="panel-header">
          <div class="panel-title-row">
            <ListTodo :size="18" />
            <h2>{{ perspective === 'manager' ? '任务卡片' : '我的待办' }}</h2>
          </div>
        </div>

        <div class="panel-scroll-body">
          <section class="panel-section compact-gap">
            <div class="member-task-list">
              <button
                v-for="task in activeTaskOptions"
                :key="task.id"
                type="button"
                class="member-task-card"
                :class="{ active: selectedTask.id === task.id }"
                @click="selectTask(task.id)"
              >
                <div class="task-card-top">
                  <span class="status-pill" :class="getTaskStatusClass(task.status)">{{ task.status }}</span>
                  <span class="task-due">{{ task.dueAt }}</span>
                </div>
                <div class="task-title">{{ task.title }}</div>
                <p class="task-summary">{{ perspective === 'manager' ? `${task.account} · ${task.owner} · ${task.stage}` : task.summary }}</p>
              </button>
            </div>
          </section>
        </div>
      </aside>

      <div class="panel-divider" @mousedown="startResize('left', $event)">
        <GripVertical :size="16" />
      </div>

      <section class="workspace-panel center-panel">
        <div class="panel-header">
          <div class="panel-title-row">
            <LayoutDashboard :size="18" />
            <h2>{{ perspective === 'manager' ? '工作台内容' : '任务汇报' }}</h2>
          </div>
        </div>

        <div class="panel-tab-bar">
          <button
            v-for="tab in centerTabs"
            :key="tab.key"
            type="button"
            class="panel-tab-btn"
            :class="{ active: activeCenterTab === tab.key }"
            @click="activeCenterTab = tab.key"
          >
            {{ tab.label }}
          </button>
        </div>

        <div class="panel-scroll-body">
          <template v-if="perspective === 'manager'">
            <section v-if="activeCenterTab === 'summary'" class="right-section">
              <div class="section-title-row">
                <Sparkles :size="16" />
                <h3>AI 总结整理</h3>
              </div>
              <article class="board-card is-success">
                <div class="board-title">{{ selectedTask.title }}</div>
                <p class="board-detail">
                  已围绕当前选中任务整理关键信息。当前最值得负责人优先介入的是 {{ selectedTask.nextAction }}。
                </p>
              </article>
            </section>

            <section v-if="activeCenterTab === 'stage'" class="right-section">
              <div class="section-title-row">
                <ChartColumn :size="16" />
                <h3>销售进度看板</h3>
              </div>
              <div class="metric-grid stage-grid">
                <div v-for="item in stageBoard" :key="item.label" class="metric-card">
                  <span class="metric-label">{{ item.label }}</span>
                  <strong class="metric-value">{{ item.value }}</strong>
                  <span class="metric-trend">当前任务数量</span>
                </div>
              </div>
            </section>

            <section v-if="activeCenterTab === 'customer'" class="right-section">
              <div class="section-title-row">
                <Users :size="16" />
                <h3>客户关系管理</h3>
              </div>
              <div class="board-list">
                <article
                  v-for="item in customerRelationCards"
                  :key="item.title"
                  class="board-card"
                  :class="getBoardToneClass(item.tone)"
                >
                  <div class="board-title">{{ item.title }}</div>
                  <p class="board-detail">{{ item.detail }}</p>
                </article>
              </div>
            </section>

            <section v-if="activeCenterTab === 'members'" class="right-section">
              <div class="section-title-row">
                <CircleAlert :size="16" />
                <h3>成员汇报概览</h3>
              </div>
              <div class="board-list">
                <article
                  v-for="task in currentTeam.tasks"
                  :key="`overview-${task.id}`"
                  class="board-card"
                  :class="getTaskStatusClass(task.status)"
                >
                  <div class="board-title">{{ task.owner }} / {{ task.title }}</div>
                  <p class="board-detail">{{ task.summary }}</p>
                </article>
              </div>
            </section>
          </template>

          <template v-else>
            <section v-if="activeCenterTab === 'summary'" class="right-section">
              <div class="section-title-row">
                <ListTodo :size="16" />
                <h3>当前任务</h3>
              </div>
              <article class="board-card is-neutral">
                <div class="board-title">{{ selectedTask.title }}</div>
                <p class="board-detail">{{ selectedTask.summary }}</p>
              </article>
            </section>

            <section v-if="activeCenterTab === 'stage'" class="right-section">
              <div class="section-title-row">
                <Sparkles :size="16" />
                <h3>AI 整理预览</h3>
              </div>
              <div class="member-preview-grid">
                <article class="board-card is-success">
                  <div class="board-title">本周进展</div>
                  <p class="board-detail">{{ memberDraftPreview.progress }}</p>
                </article>
                <article class="board-card is-warning">
                  <div class="board-title">存在问题 / 需要支持</div>
                  <p class="board-detail">{{ memberDraftPreview.blocker }}</p>
                </article>
                <article class="board-card is-neutral">
                  <div class="board-title">下步动作</div>
                  <p class="board-detail">{{ memberDraftPreview.nextStep }}</p>
                </article>
              </div>
            </section>

            <section v-if="activeCenterTab === 'customer'" class="right-section">
              <div class="section-title-row">
                <Target :size="16" />
                <h3>提交说明</h3>
              </div>
              <article class="board-card is-neutral">
                <div class="board-title">简化输入方式</div>
                <p class="board-detail">成员只需要补充自己的任务进展，AI 会自动整理成本周进展、问题和下步动作。</p>
              </article>
            </section>
          </template>
        </div>
      </section>

      <div class="panel-divider" @mousedown="startResize('right', $event)">
        <GripVertical :size="16" />
      </div>

      <aside class="workspace-panel right-panel" :style="{ width: `${rightPanelWidth}px` }">
        <div class="panel-header">
          <div class="panel-title-row">
            <Bot :size="18" />
            <h2>{{ rightPanelTitle }}</h2>
          </div>
        </div>

        <div class="panel-scroll-body">
          <div class="conversation-context-card">
            <div class="context-header">
              <div>
                <div class="context-kicker">当前任务摘要</div>
                <h3>{{ selectedTask?.title }}</h3>
              </div>
              <span class="status-pill" :class="getTaskStatusClass(selectedTask?.status ?? '待跟进')">
                {{ selectedTask?.status }}
              </span>
            </div>
            <p class="context-summary">{{ selectedTask?.summary }}</p>
            <div class="context-grid">
              <div class="context-cell">
                <span class="field-label">阶段</span>
                <strong>{{ selectedTask?.stage }}</strong>
              </div>
              <div class="context-cell">
                <span class="field-label">负责人动作</span>
                <strong>{{ selectedTask?.nextAction }}</strong>
              </div>
              <div class="context-cell">
                <span class="field-label">{{ perspective === 'manager' ? '建议提问' : '汇报目标' }}</span>
                <strong>{{ perspective === 'manager' ? '让 AI 直接输出周会材料、风险摘要或动作清单' : '让 AI 帮我整理并提交当前任务汇报' }}</strong>
              </div>
            </div>
          </div>

          <div class="question-chip-row">
            <button
              v-for="question in visibleQuestionList"
              :key="question"
              type="button"
              class="question-chip"
              @click="sendMessage(question)"
            >
              {{ question }}
            </button>
          </div>

          <div class="message-thread">
            <article
              v-for="message in visibleMessages"
              :key="message.id"
              class="message-card"
              :class="`is-${message.role}`"
            >
              <div class="message-meta">
                <span>{{ message.author }}</span>
                <span>{{ message.timestamp }}</span>
              </div>
              <p class="message-text">{{ message.text }}</p>
            </article>
          </div>

          <div class="source-card">
            <div class="section-label">当前挂载来源</div>
            <div class="source-list">
              <div v-for="source in sourceList" :key="source" class="source-item">
                <Database :size="14" />
                <span>{{ source }}</span>
              </div>
            </div>
          </div>

          <div class="composer-card">
            <textarea
              v-model="composerText"
              class="composer-input"
              :placeholder="rightPanelPlaceholder"
            ></textarea>
            <button type="button" class="send-btn" @click="sendMessage()">
              <Send :size="16" />
              发送
            </button>
          </div>
        </div>
      </aside>
    </div>

  </div>
</template>

<style scoped>
.sales-workspace-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 18px;
  background:
    radial-gradient(circle at top right, rgba(14, 165, 233, 0.14), transparent 24%),
    linear-gradient(180deg, #f6fbff 0%, #eef4fb 100%);
  color: #0f172a;
  overflow: hidden;
}

.workspace-panel {
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid rgba(148, 163, 184, 0.22);
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.08);
  backdrop-filter: blur(18px);
}

.workspace-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 0 2px;
}

.header-main {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.back-btn {
  width: 36px;
  height: 36px;
  border: 0;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(248, 250, 252, 0.96);
  color: #0f172a;
  cursor: pointer;
  flex-shrink: 0;
  transition: transform 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
}

.header-icon {
  width: 40px;
  height: 40px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #0f172a, #0369a1);
  color: #fff;
  flex-shrink: 0;
}

.header-meta-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  min-width: 0;
}

.workspace-title {
  margin: 0;
  font-size: 22px;
  line-height: 1.1;
  font-weight: 700;
}

.meta-pill,
.status-pill,
.team-badge,
.task-tag,
.filter-chip,
.question-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
}

.meta-pill {
  padding: 6px 10px;
  background: #f1f5f9;
  color: #334155;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.team-select-wrap {
  border-radius: 999px;
  padding: 0 12px;
  background: rgba(248, 250, 252, 0.96);
  color: #0f172a;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 42px;
  border: 1px solid rgba(148, 163, 184, 0.16);
}

.team-select {
  border: 0;
  background: transparent;
  color: #0f172a;
  font-size: 13px;
  font-weight: 600;
  outline: none;
  appearance: none;
  padding-right: 10px;
  cursor: pointer;
}

.header-btn {
  border: 0;
  border-radius: 999px;
  padding: 9px 14px;
  background: rgba(248, 250, 252, 0.96);
  color: #0f172a;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
}

.header-btn:hover,
.back-btn:hover,
.question-chip:hover,
.filter-chip:hover,
.member-task-card:hover,
.send-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 22px rgba(14, 165, 233, 0.12);
}

.primary-header-btn {
  background: #0f172a;
  color: #fff;
}

.header-perspective-switch {
  background: rgba(241, 245, 249, 0.92);
}

.workspace-meta-strip {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: -2px;
}

.workspace-shell {
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: stretch;
  gap: 0;
}

.workspace-panel {
  border-radius: 24px;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.panel-scroll-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
}

.left-panel,
.right-panel {
  flex-shrink: 0;
}

.center-panel {
  flex: 1;
  min-width: 0;
}

.panel-divider {
  width: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #94a3b8;
  cursor: col-resize;
  user-select: none;
}

.panel-divider svg {
  background: rgba(255, 255, 255, 0.82);
  border: 1px solid rgba(148, 163, 184, 0.22);
  border-radius: 999px;
  padding: 4px 0;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 18px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.16);
}

.panel-tab-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 18px 0;
  overflow-x: auto;
  overflow-y: hidden;
  flex-shrink: 0;
}

.panel-tab-btn {
  border: 0;
  border-radius: 999px;
  padding: 8px 12px;
  background: #f8fafc;
  color: #475569;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
}

.panel-tab-btn.active {
  background: #0f172a;
  color: #fff;
}

.panel-title-row,
.section-title-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.panel-title-row h2,
.section-title-row h3,
.context-header h3 {
  margin: 0;
  font-size: 16px;
}

.panel-meta,
.field-label,
.section-label,
.message-meta,
.metric-label,
.metric-trend,
.task-account,
.task-due,
.board-detail,
.team-switch-desc,
.task-summary,
.context-summary {
  color: #64748b;
  font-size: 12px;
  line-height: 1.6;
}

.panel-section,
.right-section {
  padding: 16px 18px;
}

.compact-gap {
  padding-top: 4px;
}

.member-task-list,
.board-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.member-task-card,
.board-card,
.message-card,
.conversation-context-card,
.source-card,
.composer-card,
.studio-banner,
.metric-card,
.summary-card {
  border: 1px solid rgba(148, 163, 184, 0.16);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.95), rgba(248, 250, 252, 0.98));
  border-radius: 18px;
}

.member-task-card,
.member-task-card {
  width: 100%;
  text-align: left;
  cursor: pointer;
  padding: 14px;
  transition: border-color 0.18s ease, background 0.18s ease, transform 0.18s ease;
}

.member-task-card.active {
  border-color: rgba(3, 105, 161, 0.34);
  background: linear-gradient(180deg, rgba(239, 246, 255, 0.96), rgba(255, 255, 255, 0.98));
}

.task-card-top,
.context-header,
.section-row,
.task-footer,
.message-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.task-title,
.board-title,
.metric-value {
  font-size: 15px;
  line-height: 1.4;
  font-weight: 700;
  color: #0f172a;
}

.summary-grid,
.metric-grid,
.context-grid,
.member-preview-grid {
  display: grid;
  gap: 10px;
}

.summary-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-top: 12px;
}

.summary-card {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.summary-card.warning {
  background: linear-gradient(180deg, rgba(255, 247, 237, 0.96), rgba(255, 255, 255, 0.98));
}

.summary-card strong {
  font-size: 20px;
}

.perspective-switch {
  padding: 3px;
  border-radius: 999px;
  background: #f1f5f9;
  display: inline-flex;
  gap: 4px;
}

.perspective-switch button {
  border: 0;
  background: transparent;
  border-radius: 999px;
  padding: 8px 12px;
  font-size: 12px;
  font-weight: 700;
  color: #475569;
  cursor: pointer;
}

.perspective-switch button.active {
  background: #fff;
  color: #0f172a;
  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.08);
}

.filter-row,
.question-chip-row,
.task-tags,
.footer-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.filter-chip,
.question-chip {
  border: 0;
  padding: 8px 12px;
  background: #f8fafc;
  color: #334155;
  cursor: pointer;
}

.filter-chip.active {
  background: #0f172a;
  color: #fff;
}

.status-pill {
  padding: 6px 10px;
  background: #e2e8f0;
  color: #334155;
}

.status-pill.is-warning {
  background: #fff7ed;
  color: #c2410c;
}

.status-pill.is-success {
  background: #ecfdf5;
  color: #047857;
}

.status-pill.is-active {
  background: #eff6ff;
  color: #0369a1;
}

.status-pill.is-muted {
  background: #f1f5f9;
  color: #64748b;
}

.task-tag {
  padding: 5px 9px;
  background: #eff6ff;
  color: #0369a1;
}

.task-footer {
  align-items: flex-start;
  margin-top: 14px;
}

.task-footer strong,
.context-cell strong {
  display: block;
  margin-top: 6px;
  font-size: 13px;
  line-height: 1.6;
}

.center-panel,
.right-panel {
  padding-bottom: 12px;
}

.conversation-context-card,
.question-chip-row,
.source-card,
.composer-card {
  margin: 16px 18px 0;
}

.conversation-context-card,
.source-card,
.composer-card,
.studio-banner {
  padding: 16px;
}

.context-kicker {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #0369a1;
}

.context-summary {
  margin: 12px 0 0;
  font-size: 13px;
}

.context-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-top: 14px;
}

.context-cell {
  padding: 12px;
  border-radius: 14px;
  background: #f8fafc;
}

.message-thread {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.message-card {
  padding: 14px 16px;
}

.message-card.is-user {
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.96), rgba(30, 41, 59, 0.96));
  color: #fff;
}

.message-card.is-user .message-meta,
.message-card.is-user .message-text {
  color: rgba(255, 255, 255, 0.88);
}

.message-card.is-assistant {
  border-color: rgba(14, 165, 233, 0.18);
}

.message-text {
  margin: 8px 0 0;
  font-size: 14px;
  line-height: 1.7;
}

.source-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
}

.source-item {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #334155;
  font-size: 13px;
}

.composer-card {
  display: flex;
  align-items: flex-end;
  gap: 12px;
}

.composer-input {
  flex: 1;
  min-height: 92px;
  resize: none;
  border: 0;
  outline: none;
  background: transparent;
  color: #0f172a;
  font: inherit;
  line-height: 1.7;
}

.send-btn {
  border: 0;
  border-radius: 14px;
  padding: 12px 16px;
  background: #0f172a;
  color: #fff;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 700;
}

.studio-banner {
  margin: 16px 18px 0;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  color: #166534;
  background: linear-gradient(90deg, rgba(240, 253, 244, 0.96), rgba(224, 242, 254, 0.92));
}

.metric-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.stage-grid,
.member-preview-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.metric-card {
  padding: 14px;
}

.metric-value {
  display: block;
  margin-top: 8px;
  font-size: 22px;
}

.metric-trend {
  display: block;
  margin-top: 6px;
}

.board-card {
  padding: 14px;
}

.board-card.is-warning {
  background: linear-gradient(180deg, rgba(255, 247, 237, 0.98), rgba(255, 255, 255, 0.98));
}

.board-card.is-success {
  background: linear-gradient(180deg, rgba(236, 253, 245, 0.98), rgba(255, 255, 255, 0.98));
}

.board-card.is-neutral {
  background: linear-gradient(180deg, rgba(248, 250, 252, 0.98), rgba(255, 255, 255, 0.98));
}

.board-detail {
  margin: 8px 0 0;
  font-size: 13px;
}

@media (max-width: 1199px) {
  .sales-workspace-page {
    height: auto;
    min-height: 100vh;
    overflow: auto;
  }

  .workspace-shell {
    display: grid;
    grid-template-columns: 1fr;
    gap: 14px;
  }

  .left-panel,
  .right-panel,
  .center-panel {
    width: 100% !important;
  }

  .panel-divider {
    display: none;
  }

  .message-thread {
    max-height: none;
  }
}

@media (max-width: 768px) {
  .workspace-header,
  .composer-card,
  .panel-header,
  .section-row,
  .context-header,
  .task-footer {
    flex-direction: column;
    align-items: flex-start;
  }

  .header-actions,
  .summary-grid,
  .metric-grid,
  .context-grid {
    width: 100%;
    grid-template-columns: 1fr;
  }

  .composer-card {
    align-items: stretch;
  }

  .workspace-header {
    padding: 0;
  }

  .send-btn {
    width: 100%;
    justify-content: center;
  }
}
</style>
