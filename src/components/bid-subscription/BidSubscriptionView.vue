<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  ArrowLeft,
  Bell,
  BookPlus,
  ChevronDown,
  ChevronRight,
  Copy,
  History,
  Globe,
  Pause,
  Play,
  Plus,
  Search,
  Send,
  Share2,
  Sparkles,
  Trash2,
  Wrench,
} from 'lucide-vue-next';
import {
  getSubscriptionTaskById,
  getSubscriptionTasks,
  updateSubscriptionTaskStatus,
} from './mockData';
import type {
  ExecutionStatus,
  SubscriptionMode,
  SubscriptionTask,
  TaskExecution,
  TaskExecutionAction,
  TaskStatus,
} from './types';

const props = withDefaults(defineProps<{
  mode?: SubscriptionMode;
  view?: 'list' | 'detail' | 'history';
}>(), {
  mode: 'news',
  view: 'list',
});

type TaskFilter = 'all' | TaskStatus;

const router = useRouter();
const route = useRoute();

const searchKeyword = ref('');
const activeFilter = ref<TaskFilter>('all');
const selectedTaskId = ref('');
const selectedExecutionId = ref('');
const tasks = ref<SubscriptionTask[]>(getSubscriptionTasks());
const chatDraft = ref('');
const isReferencePanelOpen = ref(true);

const taskStatusLabels: Record<TaskStatus, string> = {
  active: '运行中',
  paused: '已暂停',
};

const executionStatusLabels: Record<ExecutionStatus, string> = {
  success: '成功',
  partial: '部分完成',
  failed: '失败',
  running: '执行中',
};

const triggerLabels: Record<TaskExecution['trigger'], string> = {
  scheduled: '定时触发',
  manual: '手动执行',
  published: '发布任务',
};

const actionStatusLabels: Record<TaskExecutionAction['status'], string> = {
  done: '已完成',
  running: '进行中',
  skipped: '已跳过',
};

const formatter = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai',
  month: 'numeric',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

const fullFormatter = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

const refreshTasks = () => {
  tasks.value = getSubscriptionTasks();
};

watch(
  () => route.fullPath,
  () => {
    refreshTasks();
  },
  { immediate: true },
);

const formatDateTime = (value: string) => formatter.format(new Date(value));
const formatFullDateTime = (value: string) => fullFormatter.format(new Date(value));

const formatDuration = (minutes: number) => {
  if (minutes < 60) return `${minutes} 分钟`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} 小时 ${rest} 分钟` : `${hours} 小时`;
};

const filteredTasks = computed(() => {
  const keyword = searchKeyword.value.trim().toLowerCase();

  return tasks.value.filter((task) => {
    const passFilter = activeFilter.value === 'all' || task.status === activeFilter.value;
    if (!passFilter) return false;
    if (!keyword) return true;

    return [task.title, task.summary, task.prompt, task.tags.join(' ')]
      .join(' ')
      .toLowerCase()
      .includes(keyword);
  });
});

watch(
  filteredTasks,
  (items) => {
    if (!items.some((task) => task.id === selectedTaskId.value)) {
      selectedTaskId.value = items[0]?.id ?? '';
    }
  },
  { immediate: true },
);

const selectedTask = computed(() => {
  if (props.view === 'detail' || props.view === 'history') {
    const taskId = String(route.params.taskId ?? '');
    return getSubscriptionTaskById(taskId);
  }

  return filteredTasks.value.find((task) => task.id === selectedTaskId.value) ?? filteredTasks.value[0] ?? null;
});

watch(
  selectedTask,
  (task) => {
    if (!task) {
      selectedExecutionId.value = '';
      return;
    }

    if (!task.executions.some((item) => item.id === selectedExecutionId.value)) {
      selectedExecutionId.value = task.executions[0]?.id ?? '';
    }
  },
  { immediate: true },
);

const selectedExecution = computed(() => {
  if (!selectedTask.value) return null;
  return selectedTask.value.executions.find((item) => item.id === selectedExecutionId.value) ?? selectedTask.value.executions[0] ?? null;
});

const latestActivityText = computed(() => {
  if (!selectedExecution.value) return '选择一个任务后，可以在这里查看它最近的执行情况。';
  return `${selectedExecution.value.label} · ${triggerLabels[selectedExecution.value.trigger]} · ${formatDateTime(selectedExecution.value.startedAt)}`;
});

const conversationPreview = computed(() => {
  if (!selectedTask.value) {
    return [
      '左侧选一个任务，右侧对话框会自动切换到对应上下文。',
      '你可以在这里让代理总结历史、补充规则，或者判断任务是否需要调整。',
    ];
  }

  return [
    `当前任务：${selectedTask.value.title}`,
    `最近执行：${latestActivityText.value}`,
    `目标：${selectedTask.value.goal}`,
  ];
});

const referenceCount = computed(() => {
  if (!selectedExecution.value) return 0;
  return selectedExecution.value.actions.length;
});

const answerProcessItems = computed(() => {
  if (!selectedTask.value || !selectedExecution.value) return [];

  const primaryAction = selectedExecution.value.actions.find((action) => action.status === 'done') ?? selectedExecution.value.actions[0];

  return [
    {
      id: 'intro',
      kind: 'thought' as const,
      title: '已完成回答',
      detail: `围绕「${selectedTask.value.title}」整理本次执行里最关键的一轮检索和标准结果，保留你真正需要看的内容。`,
      tool: '',
      meta: `${selectedExecution.value.label} · ${executionStatusLabels[selectedExecution.value.status]}`,
    },
    ...(primaryAction ? [{
      id: primaryAction.id,
      kind: 'tool' as const,
      title: primaryAction.title,
      detail: primaryAction.detail,
      tool: '网页搜索',
      meta: `已处理于 ${formatDateTime(primaryAction.timestamp)} · ${formatDuration(primaryAction.durationMinutes)}`,
    }] : []),
  ];
});

const answerSections = computed(() => {
  if (!selectedTask.value || !selectedExecution.value) return [];

  const completedActions = selectedExecution.value.actions.filter((action) => action.status === 'done');
  const actionArtifacts = completedActions
    .map((action) => action.artifact)
    .filter((artifact): artifact is string => Boolean(artifact));

  return [
    {
      id: 'overview',
      title: `${selectedExecution.value.label} 执行总览`,
      paragraphs: [
        `根据当前这次执行结果，${selectedExecution.value.summary}`,
        `标准产出为：${selectedExecution.value.output} 这意味着这条订阅已经形成了可复用的固定输出，而不是只留下动作日志。`,
      ],
      bullets: [
        `触发方式：${triggerLabels[selectedExecution.value.trigger]}`,
        `执行时段：${formatFullDateTime(selectedExecution.value.startedAt)} 至 ${formatFullDateTime(selectedExecution.value.finishedAt)}`,
        `耗时：${formatDuration(selectedExecution.value.durationMinutes)}`,
      ],
    },
    {
      id: 'actions',
      title: '执行动作拆解',
      paragraphs: [
        `这次执行主要经过 ${selectedExecution.value.actions.length} 个动作节点，核心是把抓取、筛选、汇总和写回拆成可追踪步骤。`,
      ],
      bullets: selectedExecution.value.actions.map((action) => `${action.title}：${action.detail}`),
    },
    {
      id: 'deliverables',
      title: '标准结果与后续建议',
      paragraphs: [
        `当前任务目标是「${selectedTask.value.goal}」，从本次结果看，任务已经在向这个目标稳定收敛。`,
        actionArtifacts.length
          ? `可直接复用的结果包括：${actionArtifacts.join('、')}。`
          : '当前动作没有额外制品说明，建议后续继续补充更明确的产出物标记。',
      ],
      bullets: [
        `建议继续保留现有节奏：${selectedTask.value.schedule.cadenceLabel}`,
        `建议关注投递渠道：${selectedTask.value.deliveryChannels.join(' / ')}`,
        `如需优化，可优先围绕 ${selectedTask.value.tags.slice(0, 3).join('、')} 这几个主题进一步收窄范围。`,
      ],
    },
  ];
});

const referenceItems = computed(() => {
  if (!selectedTask.value || !selectedExecution.value) return [];

  return selectedExecution.value.actions.map((action, index) => ({
    id: `${selectedExecution.value?.id}-ref-${index + 1}`,
    category: '网页搜索',
    title: `${index + 1}. ${selectedTask.value?.title} · ${action.title}`,
    summary: `${action.detail} 当前节点状态为「${actionStatusLabels[action.status]}」，发生时间 ${formatDateTime(action.timestamp)}。`,
  }));
});

const toggleTaskStatus = (task: SubscriptionTask) => {
  const nextStatus: TaskStatus = task.status === 'active' ? 'paused' : 'active';
  updateSubscriptionTaskStatus(task.id, nextStatus);
  refreshTasks();
};

const openCreatePage = () => {
  router.push({ name: 'bid-info-form' });
};

const openTaskDetail = () => {
  if (!selectedTask.value) return;
  router.push({ name: 'bid-subscription-detail', params: { taskId: selectedTask.value.id } });
};

const openHistoryPage = () => {
  if (!selectedTask.value) return;
  router.push({ name: 'bid-subscription-history', params: { taskId: selectedTask.value.id } });
};

const toggleReferencePanel = () => {
  isReferencePanelOpen.value = !isReferencePanelOpen.value;
};

const goBackToList = () => {
  router.push({ name: 'bid-subscription' });
};

const getExecutionStatusClass = (status: ExecutionStatus) => `is-${status}`;
const getTaskStatusClass = (status: TaskStatus) => `is-${status}`;
const getActionStatusClass = (status: TaskExecutionAction['status']) => `is-${status}`;
</script>

<template>
  <div class="bid-subscription-view">
    <div class="content-wrapper">
      <template v-if="view === 'list'">
        <section class="workspace-shell">
          <aside class="pane pane-tasks">
            <div class="pane-topbar">
              <div>
                <span class="pane-title">资讯订阅</span>
                <p class="pane-subtitle">{{ filteredTasks.length }} 个任务</p>
              </div>
              <button class="toolbar-button primary small-primary" @click="openCreatePage">
                <Plus :size="14" />
                <span>新建</span>
              </button>
            </div>

            <label class="search-field">
              <Search :size="14" />
              <input v-model="searchKeyword" type="text" placeholder="搜索任务" />
            </label>

            <div class="task-rows">
              <button
                v-for="task in filteredTasks"
                :key="task.id"
                class="task-row"
                :class="{ selected: selectedTask?.id === task.id }"
                @click="selectedTaskId = task.id"
              >
                <div class="row-main">
                  <div class="row-head">
                    <span class="row-title">{{ task.title }}</span>
                    <span class="status-pill" :class="getTaskStatusClass(task.status)">
                      {{ taskStatusLabels[task.status] }}
                    </span>
                  </div>
                  <p class="row-summary">{{ task.summary }}</p>
                  <div class="row-meta">
                    <span>{{ task.schedule.cadenceLabel }}</span>
                    <span>{{ task.executions.length }} 次执行</span>
                  </div>
                </div>

                <button class="row-icon-button" @click.stop="toggleTaskStatus(task)">
                  <component :is="task.status === 'active' ? Pause : Play" :size="14" />
                </button>
              </button>

              <div v-if="!filteredTasks.length" class="pane-empty">
                <Sparkles :size="16" />
                <span>没有匹配任务</span>
              </div>
            </div>
          </aside>

          <main class="pane pane-document">
            <template v-if="selectedTask">
              <div class="document-card">
                <div class="qa-session-bar">
                  <div class="qa-session-title">
                    <div class="qa-session-icon">
                      <Bell :size="16" />
                    </div>
                    <div>
                      <h2>{{ selectedTask.title }}</h2>
                    </div>
                  </div>

                  <div class="session-actions">
                    <button class="toolbar-button ghost small" type="button" @click="openHistoryPage">
                      <History :size="14" />
                      <span>历史记录</span>
                    </button>
                    <button class="toolbar-button ghost small" @click="openTaskDetail">
                      <span>详情</span>
                      <ChevronRight :size="14" />
                    </button>
                  </div>
                </div>

                <div class="document-body qa-layout" :class="{ 'reference-collapsed': !isReferencePanelOpen }">
                  <section class="qa-main">
                    <div class="qa-scroll">
                      <article class="answer-sheet">
                        <div class="answer-time-banner">
                          <span class="answer-time-label">本次执行时间</span>
                          <strong>{{ selectedExecution ? formatFullDateTime(selectedExecution.startedAt) : formatFullDateTime(selectedTask.lastUpdatedAt) }}</strong>
                        </div>

                        <header class="answer-sheet-header">
                          <div class="answer-status">
                            <span>已完成回答</span>
                            <ChevronDown :size="14" />
                          </div>

                          <button class="reference-shortcut" type="button" @click="toggleReferencePanel">
                            <Globe :size="13" />
                            <span>参考来源</span>
                            <ChevronRight :size="13" :class="{ rotated: !isReferencePanelOpen }" />
                          </button>
                        </header>

                        <div class="answer-process-list">
                          <div
                            v-for="item in answerProcessItems"
                            :key="item.id"
                            class="answer-process-item"
                          >
                            <span class="answer-process-dot"></span>
                            <div class="answer-process-content">
                              <div class="answer-process-head">
                                <template v-if="item.kind === 'tool'">
                                  <span class="tool-badge">
                                    <Wrench :size="12" />
                                    {{ item.tool }}
                                  </span>
                                  <span class="tool-query">{{ item.title }}</span>
                                </template>
                                <span v-else class="thought-label">{{ item.title }}</span>
                              </div>
                              <p>{{ item.detail }}</p>
                              <span class="answer-process-meta">{{ item.meta }}</span>
                            </div>
                          </div>
                        </div>

                        <div class="thinking-block">
                          <div class="section-label">深度思考</div>
                          <p v-for="item in conversationPreview" :key="item">{{ item }}</p>
                        </div>

                        <div class="answer-body">
                          <section
                            v-for="section in answerSections"
                            :key="section.id"
                            class="answer-section"
                          >
                            <h3>{{ section.title }}</h3>
                            <p v-for="paragraph in section.paragraphs" :key="paragraph">{{ paragraph }}</p>
                            <ol>
                              <li v-for="bullet in section.bullets" :key="bullet">{{ bullet }}</li>
                            </ol>
                          </section>
                        </div>

                        <footer class="answer-footer">
                          <button class="footer-action" type="button">
                            <Copy :size="14" />
                            <span>复制</span>
                          </button>
                          <button class="footer-action" type="button">
                            <Trash2 :size="14" />
                            <span>删除</span>
                          </button>
                          <button class="footer-action" type="button">
                            <Share2 :size="14" />
                            <span>分享</span>
                          </button>
                          <button class="footer-action" type="button">
                            <BookPlus :size="14" />
                            <span>加入知识库</span>
                          </button>
                        </footer>
                      </article>
                    </div>

                    <div class="chat-panel qa-composer-panel">
                      <div class="chat-composer embedded qa-composer">
                        <textarea
                          v-model="chatDraft"
                          placeholder="想了解什么执行细节、来源判断或调整建议，继续追问即可。"
                        />
                        <button class="send-button" :disabled="!chatDraft.trim()">
                          <Send :size="14" />
                        </button>
                      </div>
                    </div>
                  </section>

                  <aside v-if="isReferencePanelOpen" class="reference-sidebar">
                    <div class="reference-sidebar-header">
                      <div class="reference-sidebar-title">
                        <span>参考来源</span>
                        <em>{{ referenceCount }} 篇</em>
                      </div>
                    </div>

                    <div class="reference-list">
                      <article
                        v-for="item in referenceItems"
                        :key="item.id"
                        class="reference-card"
                      >
                        <div class="reference-card-head">
                          <span class="reference-tag">{{ item.category }}</span>
                        </div>
                        <h4>{{ item.title }}</h4>
                        <p>{{ item.summary }}</p>
                        <button class="reference-button" type="button">
                          <BookPlus :size="13" />
                          <span>加入知识库</span>
                        </button>
                      </article>
                    </div>
                  </aside>
                </div>
              </div>
            </template>
          </main>
        </section>
      </template>

      <template v-else-if="view === 'history' && selectedTask">
        <header class="detail-header">
          <div class="detail-title-group">
            <button class="back-link" @click="goBackToList">
              <ArrowLeft :size="16" />
              <span>返回任务中心</span>
            </button>

            <div>
              <div class="title-badge">
                <History :size="14" />
                <span>历史记录</span>
              </div>
              <h1>{{ selectedTask.title }} 历史记录</h1>
              <p>查看每次触发的执行结果、处理动作和最终产出。</p>
            </div>
          </div>

          <div class="session-actions">
            <button class="toolbar-button ghost small" @click="openTaskDetail">
              <span>任务详情</span>
              <ChevronRight :size="14" />
            </button>
          </div>
        </header>

        <section class="record-shell">
          <div class="record-hero">
            <div class="record-hero-item">
              <span class="summary-key">任务状态</span>
              <p>{{ taskStatusLabels[selectedTask.status] }}</p>
            </div>
            <div class="record-hero-item">
              <span class="summary-key">执行频率</span>
              <p>{{ selectedTask.schedule.cadenceLabel }}</p>
            </div>
            <div class="record-hero-item">
              <span class="summary-key">最近更新时间</span>
              <p>{{ formatFullDateTime(selectedTask.lastUpdatedAt) }}</p>
            </div>
          </div>

          <div class="record-layout">
            <div class="record-panel">
              <div class="pane-topbar">
                <span class="pane-title">全部执行</span>
                <span class="pane-count">{{ selectedTask.executions.length }}</span>
              </div>
              <div class="history-list">
                <button
                  v-for="execution in selectedTask.executions"
                  :key="execution.id"
                  class="history-row"
                  :class="{ selected: selectedExecution?.id === execution.id }"
                  @click="selectedExecutionId = execution.id"
                >
                  <div class="history-row-main">
                    <div class="row-head">
                      <span class="row-title">{{ execution.label }}</span>
                      <span class="run-status" :class="getExecutionStatusClass(execution.status)">
                        {{ executionStatusLabels[execution.status] }}
                      </span>
                    </div>
                    <p class="row-summary">{{ execution.summary }}</p>
                    <div class="row-meta">
                      <span>{{ triggerLabels[execution.trigger] }}</span>
                      <span>{{ formatDateTime(execution.startedAt) }}</span>
                      <span>{{ formatDuration(execution.durationMinutes) }}</span>
                    </div>
                  </div>
                </button>
              </div>
            </div>

            <div v-if="selectedExecution" class="record-panel record-panel-detail">
              <div class="pane-topbar">
                <span class="pane-title">执行结果</span>
                <span class="pane-link">{{ selectedExecution.label }}</span>
              </div>
              <div class="record-detail-block">
                <span class="summary-key">标准结果</span>
                <p>{{ selectedExecution.output }}</p>
              </div>
              <div class="action-feed">
                <div
                  v-for="action in selectedExecution.actions"
                  :key="action.id"
                  class="action-line"
                >
                  <div class="action-line-head">
                    <span>{{ action.title }}</span>
                    <span class="action-status" :class="getActionStatusClass(action.status)">
                      {{ actionStatusLabels[action.status] }}
                    </span>
                  </div>
                  <p>{{ action.detail }}</p>
                  <div class="row-meta">
                    <span>{{ formatDateTime(action.timestamp) }}</span>
                    <span>{{ formatDuration(action.durationMinutes) }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </template>

      <template v-else-if="selectedTask">
        <header class="detail-header">
          <div class="detail-title-group">
            <button class="back-link" @click="goBackToList">
              <ArrowLeft :size="16" />
              <span>返回任务中心</span>
            </button>

            <div>
              <div class="title-badge">
                <Bell :size="14" />
                <span>任务详情</span>
              </div>
              <h1>{{ selectedTask.title }}</h1>
              <p>{{ selectedTask.schedule.naturalLanguage }}</p>
            </div>
          </div>

          <div class="session-actions">
            <button class="toolbar-button ghost small" @click="openHistoryPage">
              <History :size="14" />
              <span>历史记录</span>
            </button>
          </div>
        </header>

        <section class="record-shell">
          <div class="record-hero">
            <div class="record-hero-item">
              <span class="summary-key">任务状态</span>
              <p>{{ taskStatusLabels[selectedTask.status] }}</p>
            </div>
            <div class="record-hero-item">
              <span class="summary-key">执行规则</span>
              <p>{{ selectedTask.schedule.cadenceLabel }} · {{ selectedTask.schedule.sendWindow }}</p>
            </div>
            <div class="record-hero-item">
              <span class="summary-key">投递方式</span>
              <p>{{ selectedTask.deliveryChannels.join(' / ') }}</p>
            </div>
          </div>

          <div class="record-layout detail-record-layout">
            <div class="record-panel">
              <div class="pane-topbar">
                <span class="pane-title">任务说明</span>
                <span class="pane-link">{{ selectedTask.tags.length }} 个主题</span>
              </div>
              <div class="record-detail-block">
                <span class="summary-key">任务目标</span>
                <p>{{ selectedTask.goal }}</p>
              </div>
              <div class="record-detail-block">
                <span class="summary-key">自然语言描述</span>
                <p>{{ selectedTask.prompt }}</p>
              </div>
              <div class="tag-list detail-tag-list">
                <span v-for="tag in selectedTask.tags" :key="tag" class="tag-item">{{ tag }}</span>
              </div>
            </div>

            <div v-if="selectedExecution" class="record-panel record-panel-detail">
              <div class="pane-topbar">
                <span class="pane-title">最新一次执行</span>
                <span class="pane-link">{{ executionStatusLabels[selectedExecution.status] }}</span>
              </div>
              <div class="record-detail-block">
                <span class="summary-key">执行摘要</span>
                <p>{{ selectedExecution.summary }}</p>
              </div>
              <div class="record-detail-block">
                <span class="summary-key">标准结果</span>
                <p>{{ selectedExecution.output }}</p>
              </div>
              <div class="action-feed">
                <div
                  v-for="action in selectedExecution.actions"
                  :key="action.id"
                  class="action-line"
                >
                  <div class="action-line-head">
                    <span>{{ action.title }}</span>
                    <span class="action-status" :class="getActionStatusClass(action.status)">
                      {{ actionStatusLabels[action.status] }}
                    </span>
                  </div>
                  <p>{{ action.detail }}</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </template>
    </div>
  </div>
</template>

<style scoped>
@import './styles.css';
</style>
