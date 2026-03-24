import type { SubscriptionTask, TaskExecution, TaskExecutionAction, TaskTemplate } from './types';

const createAction = (
  id: string,
  title: string,
  detail: string,
  tool: string,
  status: TaskExecutionAction['status'],
  timestamp: string,
  durationMinutes: number,
  artifact?: string,
): TaskExecutionAction => ({
  id,
  title,
  detail,
  tool,
  status,
  timestamp,
  durationMinutes,
  artifact,
});

const createExecution = (
  id: string,
  label: string,
  status: TaskExecution['status'],
  trigger: TaskExecution['trigger'],
  startedAt: string,
  finishedAt: string,
  durationMinutes: number,
  summary: string,
  output: string,
  actions: TaskExecutionAction[],
): TaskExecution => ({
  id,
  label,
  status,
  trigger,
  startedAt,
  finishedAt,
  durationMinutes,
  summary,
  output,
  actions,
});

export const taskTemplates: TaskTemplate[] = [
  {
    id: 'template-1',
    label: '早报订阅',
    prompt: '每天早上 8 点帮我汇总 AI Agent、企业服务和招投标方向的新资讯，保留 5 条最值得读的内容并同步到知识库。',
    hint: '适合固定晨读和知识沉淀。',
  },
  {
    id: 'template-2',
    label: '竞品晚报',
    prompt: '工作日晚上 6 点追踪 4 家竞品的产品更新、官网公告和融资消息，生成一份晚报发给我。',
    hint: '适合持续观察竞争对手动作。',
  },
  {
    id: 'template-3',
    label: '区域标讯',
    prompt: '每周一上午 9 点整理华东地区大模型、知识库和政企数字化相关标讯，输出机会评级和跟进建议。',
    hint: '适合按区域看招投标机会。',
  },
  {
    id: 'template-4',
    label: '政策雷达',
    prompt: '每周五下午 4 点总结本周和 AI 办公、数据治理相关的政策变化，按影响程度排序后发到飞书。',
    hint: '适合做周度复盘。',
  },
];

export const subscriptionTasks: SubscriptionTask[] = [
  {
    id: 'task-agent-morning',
    title: 'AI Agent 晨间情报',
    prompt: '每天早上 8 点帮我汇总 AI Agent、企业服务和招投标方向的新资讯，保留 5 条最值得读的内容并同步到知识库。',
    status: 'active',
    summary: '像私人研究助理一样，每天早上给我一页高密度情报卡片。',
    goal: '把泛资讯筛成可直接浏览的晨读结果，并保留知识库入口。',
    tags: ['AI Agent', '企业服务', '招投标', '知识库'],
    deliveryChannels: ['站内收件箱', '知识库'],
    nextRunAt: '2026-03-24T08:00:00',
    createdAt: '2026-03-16T10:20:00',
    lastUpdatedAt: '2026-03-23T08:32:00',
    schedule: {
      naturalLanguage: '每天早上 8 点帮我汇总 AI Agent、企业服务和招投标方向的新资讯，保留 5 条最值得读的内容并同步到知识库。',
      cadenceLabel: '每天 08:00',
      sendWindow: '08:00 - 08:10',
      timezone: 'Asia/Shanghai (UTC+8)',
    },
    executions: [
      createExecution(
        'run-agent-0323',
        '3 月 23 日晨报',
        'success',
        'scheduled',
        '2026-03-23T08:00:00',
        '2026-03-23T08:07:00',
        7,
        '已完成 18 个来源的抓取与去重，产出 5 条重点资讯和 2 条可跟进标讯。',
        '生成晨报卡片 1 份，新增知识库条目 3 条。',
        [
          createAction('run-agent-0323-action-1', '抓取资讯源', '抓取企业服务媒体、厂商官网和标讯来源共 18 个站点。', '多源抓取器', 'done', '2026-03-23T08:01:00', 2),
          createAction('run-agent-0323-action-2', '聚类与去重', '按主题、公司和发布时间合并重复资讯，过滤相同快讯。', '内容聚类器', 'done', '2026-03-23T08:03:00', 1),
          createAction('run-agent-0323-action-3', '生成晨报摘要', '输出 5 条重点和 2 条行动建议，保留来源链接。', '摘要代理', 'done', '2026-03-23T08:05:00', 2, '晨报卡片 / 7 条'),
          createAction('run-agent-0323-action-4', '同步知识库', '将 3 条高价值内容写入个人知识库，并挂上主题标签。', '知识库同步器', 'done', '2026-03-23T08:06:00', 2, '知识库新增 / 3 条'),
        ],
      ),
      createExecution(
        'run-agent-0322',
        '3 月 22 日晨报',
        'partial',
        'scheduled',
        '2026-03-22T08:00:00',
        '2026-03-22T08:09:00',
        9,
        '晨报已发送，但知识库同步阶段因标签冲突仅写入 1 条记录。',
        '生成晨报卡片 1 份，知识库部分同步。',
        [
          createAction('run-agent-0322-action-1', '抓取资讯源', '抓取 16 个固定来源和 2 个临时来源。', '多源抓取器', 'done', '2026-03-22T08:01:00', 2),
          createAction('run-agent-0322-action-2', '生成主题摘要', '完成摘要与优先级排序。', '摘要代理', 'done', '2026-03-22T08:05:00', 3),
          createAction('run-agent-0322-action-3', '同步知识库', '检测到同名标签冲突，自动降级为部分同步。', '知识库同步器', 'skipped', '2026-03-22T08:08:00', 1, '已同步 / 1 条'),
        ],
      ),
      createExecution(
        'run-agent-publish',
        '任务发布',
        'success',
        'published',
        '2026-03-16T10:20:00',
        '2026-03-16T10:22:00',
        2,
        '自然语言描述已解析完成，已生成日更调度规则与投递渠道。',
        '任务进入调度器，首个执行时间已排定。',
        [
          createAction('run-agent-publish-action-1', '解析自然语言', '从一句话中识别主题、频率和输出要求。', '任务解析器', 'done', '2026-03-16T10:20:00', 1),
          createAction('run-agent-publish-action-2', '生成调度规则', '生成每天 08:00 的固定调度窗口。', '调度器', 'done', '2026-03-16T10:21:00', 1),
        ],
      ),
    ],
  },
  {
    id: 'task-east-bid',
    title: '华东标讯机会跟踪',
    prompt: '每周一上午 9 点整理华东地区大模型、知识库和政企数字化相关标讯，输出机会评级和跟进建议。',
    status: 'active',
    summary: '按地域和主题过滤标讯，每周给我一份适合直接跟进的机会清单。',
    goal: '把“区域 + 主题 + 机会评级”固定成可重复执行的周任务。',
    tags: ['华东', '标讯', '大模型', '政企数字化'],
    deliveryChannels: ['站内收件箱'],
    nextRunAt: '2026-03-30T09:00:00',
    createdAt: '2026-03-10T14:00:00',
    lastUpdatedAt: '2026-03-23T09:11:00',
    schedule: {
      naturalLanguage: '每周一上午 9 点整理华东地区大模型、知识库和政企数字化相关标讯，输出机会评级和跟进建议。',
      cadenceLabel: '每周一 09:00',
      sendWindow: '09:00 - 09:20',
      timezone: 'Asia/Shanghai (UTC+8)',
    },
    executions: [
      createExecution(
        'run-east-0323',
        '3 月 23 日周报',
        'running',
        'scheduled',
        '2026-03-23T09:00:00',
        '2026-03-23T09:11:00',
        11,
        '已完成地区筛选与初步评级，正在补充跟进建议与联系人信息。',
        '已抓取 14 条候选标讯，当前保留 6 条高优先级机会。',
        [
          createAction('run-east-0323-action-1', '拉取招采源', '按华东地区筛选政采网、招标网和园区门户。', '标讯抓取器', 'done', '2026-03-23T09:02:00', 3),
          createAction('run-east-0323-action-2', '语义匹配主题', '识别与大模型、知识库、政企数字化相关的条目。', '主题匹配器', 'done', '2026-03-23T09:06:00', 2),
          createAction('run-east-0323-action-3', '机会评级', '根据预算、周期和匹配度打分，形成高优先级列表。', '机会评分器', 'running', '2026-03-23T09:09:00', 4, '已保留 / 6 条'),
        ],
      ),
      createExecution(
        'run-east-0317',
        '3 月 17 日周报',
        'success',
        'manual',
        '2026-03-17T11:00:00',
        '2026-03-17T11:14:00',
        14,
        '手动补跑成功，生成 4 条高意向标讯并附带跟进话术建议。',
        '输出周报 1 份，机会评级卡片 4 张。',
        [
          createAction('run-east-0317-action-1', '补跑任务', '按上一周的同一检索条件重新执行。', '调度器', 'done', '2026-03-17T11:00:00', 1),
          createAction('run-east-0317-action-2', '抓取与筛选', '完成地域、关键词和预算过滤。', '标讯抓取器', 'done', '2026-03-17T11:05:00', 5),
          createAction('run-east-0317-action-3', '生成跟进建议', '基于行业与预算输出跟进角度。', '建议生成器', 'done', '2026-03-17T11:10:00', 4, '建议 / 4 条'),
        ],
      ),
    ],
  },
  {
    id: 'task-competitor-evening',
    title: '竞品动作晚报',
    prompt: '工作日晚上 6 点追踪 4 家竞品的产品更新、官网公告和融资消息，生成一份晚报发给我。',
    status: 'paused',
    summary: '把竞品监控做成晚报，不必每天手动搜官网和媒体。',
    goal: '观察竞品近期动作，识别需要同步进销售策略和产品判断的信号。',
    tags: ['竞品', '融资', '产品动态'],
    deliveryChannels: ['站内收件箱', '飞书'],
    nextRunAt: '2026-03-24T18:00:00',
    createdAt: '2026-03-04T16:45:00',
    lastUpdatedAt: '2026-03-21T19:10:00',
    schedule: {
      naturalLanguage: '工作日晚上 6 点追踪 4 家竞品的产品更新、官网公告和融资消息，生成一份晚报发给我。',
      cadenceLabel: '工作日 18:00',
      sendWindow: '18:00 - 18:15',
      timezone: 'Asia/Shanghai (UTC+8)',
    },
    executions: [
      createExecution(
        'run-competitor-0321',
        '3 月 21 日晚报',
        'failed',
        'scheduled',
        '2026-03-21T18:00:00',
        '2026-03-21T18:06:00',
        6,
        '竞品官网抓取失败，晚报未能成功投递，任务随后被手动暂停。',
        '无可用结果，等待恢复后重试。',
        [
          createAction('run-competitor-0321-action-1', '抓取竞品官网', '其中 2 个站点触发反爬限制，抓取提前终止。', '官网抓取器', 'skipped', '2026-03-21T18:02:00', 2),
          createAction('run-competitor-0321-action-2', '生成晚报', '由于原始数据不足，摘要阶段未启动。', '摘要代理', 'skipped', '2026-03-21T18:05:00', 1),
        ],
      ),
      createExecution(
        'run-competitor-publish',
        '任务发布',
        'success',
        'published',
        '2026-03-04T16:45:00',
        '2026-03-04T16:47:00',
        2,
        '已根据自然语言要求生成工作日晚间调度，并配置飞书投递。',
        '任务已发布，等待首个工作日执行。',
        [
          createAction('run-competitor-publish-action-1', '解析自然语言', '识别“工作日”“竞品”“晚报”三类关键约束。', '任务解析器', 'done', '2026-03-04T16:45:00', 1),
          createAction('run-competitor-publish-action-2', '配置投递渠道', '打开站内收件箱和飞书双通道。', '投递配置器', 'done', '2026-03-04T16:46:00', 1),
        ],
      ),
    ],
  },
];

let taskStore: SubscriptionTask[] = subscriptionTasks.map((task) => ({
  ...task,
  tags: [...task.tags],
  deliveryChannels: [...task.deliveryChannels],
  schedule: { ...task.schedule },
  executions: task.executions.map((execution) => ({
    ...execution,
    actions: execution.actions.map((action) => ({ ...action })),
  })),
}));

const cloneTask = (task: SubscriptionTask): SubscriptionTask => ({
  ...task,
  tags: [...task.tags],
  deliveryChannels: [...task.deliveryChannels],
  schedule: { ...task.schedule },
  executions: task.executions.map((execution) => ({
    ...execution,
    actions: execution.actions.map((action) => ({ ...action })),
  })),
});

export const getSubscriptionTasks = (): SubscriptionTask[] => taskStore.map(cloneTask);

export const getSubscriptionTaskById = (taskId: string): SubscriptionTask | null => {
  const task = taskStore.find((item) => item.id === taskId);
  return task ? cloneTask(task) : null;
};

export const addSubscriptionTask = (task: SubscriptionTask): SubscriptionTask => {
  taskStore = [cloneTask(task), ...taskStore];
  return cloneTask(task);
};

export const updateSubscriptionTaskStatus = (taskId: string, status: SubscriptionTask['status']) => {
  taskStore = taskStore.map((task) => {
    if (task.id !== taskId) {
      return task;
    }

    return {
      ...task,
      status,
      lastUpdatedAt: '2026-03-23T10:05:00',
    };
  });
};
