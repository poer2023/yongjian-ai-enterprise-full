<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import {
  ArrowLeft,
  Bell,
  Calendar,
  Check,
  Clock,
  Plus,
  Sparkles,
  Zap,
} from 'lucide-vue-next';
import { addSubscriptionTask, taskTemplates } from './bid-subscription/mockData';
import type { SubscriptionTask, SubscriptionMode, TaskTemplate } from './bid-subscription/types';

const props = withDefaults(defineProps<{
  mode?: SubscriptionMode;
}>(), {
  mode: 'news',
});

const router = useRouter();
const prompt = ref(taskTemplates[0]?.prompt ?? '');

const candidateTags = [
  'AI Agent',
  '企业服务',
  '招投标',
  '标讯',
  '知识库',
  '竞品',
  '政策',
  '融资',
  '大模型',
  '政企数字化',
  '飞书',
];

const inferCadence = (value: string) => {
  if (value.includes('工作日')) {
    return { cadenceLabel: '工作日 18:00', sendWindow: '18:00 - 18:15', nextRunAt: '2026-03-24T18:00:00' };
  }

  const weeklyMatch = value.match(/每周([一二三四五六日天])/);
  if (weeklyMatch) {
    return { cadenceLabel: `每周${weeklyMatch[1]} 09:00`, sendWindow: '09:00 - 09:20', nextRunAt: '2026-03-30T09:00:00' };
  }

  if (value.includes('下午') || value.includes('晚')) {
    return { cadenceLabel: '每天 18:00', sendWindow: '18:00 - 18:10', nextRunAt: '2026-03-24T18:00:00' };
  }

  if (value.includes('早上') || value.includes('晨')) {
    return { cadenceLabel: '每天 08:00', sendWindow: '08:00 - 08:10', nextRunAt: '2026-03-24T08:00:00' };
  }

  return { cadenceLabel: '每天 09:00', sendWindow: '09:00 - 09:10', nextRunAt: '2026-03-24T09:00:00' };
};

const inferChannels = (value: string) => {
  const channels = ['站内收件箱'];
  if (value.includes('知识库')) channels.push('知识库');
  if (value.includes('飞书')) channels.push('飞书');
  if (value.includes('邮件') || value.includes('邮箱')) channels.push('邮件');
  return channels;
};

const inferTags = (value: string) => {
  const tags = candidateTags.filter((tag) => value.includes(tag));
  return tags.length ? tags : ['资讯订阅', '个人助手'];
};

const inferTitle = (value: string) => {
  const cleaned = value
    .replace(/^(帮我|请|给我|替我|新增|创建|安排)/, '')
    .trim();
  const firstPart = cleaned.split(/[，。；]/)[0]?.trim() ?? '';
  return (firstPart || '个人资讯定时任务').slice(0, 18);
};

const preview = computed(() => {
  const content = prompt.value.trim();
  const cadence = inferCadence(content);
  const tags = inferTags(content);
  const deliveryChannels = inferChannels(content);

  return {
    title: inferTitle(content),
    tags,
    deliveryChannels,
    cadenceLabel: cadence.cadenceLabel,
    sendWindow: cadence.sendWindow,
    nextRunAt: cadence.nextRunAt,
  };
});

const buildTask = (): SubscriptionTask => {
  const now = '2026-03-23T10:00:00';

  return {
    id: `task-${Date.now()}`,
    title: preview.value.title,
    prompt: prompt.value.trim(),
    status: 'active',
    summary: `围绕“${preview.value.tags.slice(0, 2).join(' / ')}”持续追踪，按固定节奏自动推送结果。`,
    goal: '把自然语言描述直接变成一个可重复执行的订阅任务。',
    tags: preview.value.tags,
    deliveryChannels: preview.value.deliveryChannels,
    nextRunAt: preview.value.nextRunAt,
    createdAt: now,
    lastUpdatedAt: now,
    schedule: {
      naturalLanguage: prompt.value.trim(),
      cadenceLabel: preview.value.cadenceLabel,
      sendWindow: preview.value.sendWindow,
      timezone: 'Asia/Shanghai (UTC+8)',
    },
    executions: [
      {
        id: `run-${Date.now()}`,
        label: '任务发布',
        status: 'success',
        trigger: 'published',
        startedAt: now,
        finishedAt: '2026-03-23T10:02:00',
        durationMinutes: 2,
        summary: `已完成「${preview.value.title}」的解析和发布。`,
        output: `自然语言已转成固定调度规则，首次执行时间为 ${preview.value.nextRunAt}。`,
        actions: [
          {
            id: `action-${Date.now()}-1`,
            title: '解析自然语言',
            detail: '识别关注主题、调度周期和投递渠道。',
            tool: '任务解析器',
            status: 'done',
            timestamp: now,
            durationMinutes: 1,
          },
          {
            id: `action-${Date.now()}-2`,
            title: '写入调度器',
            detail: '生成任务并加入调度队列。',
            tool: '调度器',
            status: 'done',
            timestamp: '2026-03-23T10:01:00',
            durationMinutes: 1,
            artifact: '任务已启用',
          },
        ],
      },
    ],
  };
};

const selectTemplate = (template: TaskTemplate) => {
  prompt.value = template.prompt;
};

const goBack = () => {
  router.push({ name: 'bid-subscription' });
};

const publishTask = () => {
  if (!prompt.value.trim()) return;
  const task = buildTask();
  addSubscriptionTask(task);
  router.push({ name: 'bid-subscription-detail', params: { taskId: task.id } });
};
</script>

<template>
  <div class="subscription-create-page">
    <div class="create-shell">
      <header class="create-header">
        <div class="header-left">
          <button class="back-button" @click="goBack">
            <ArrowLeft :size="16" />
            <span>返回任务列表</span>
          </button>

          <div>
            <div class="page-eyebrow">
              <Bell :size="14" />
              <span>{{ props.mode === 'news' ? '资讯订阅' : '订阅任务' }}</span>
            </div>
            <h1 class="page-title">新建定时任务</h1>
            <p class="page-intro">一句自然语言描述，就能生成固定节奏的订阅任务，并在统一的结果页查看执行过程与参考来源。</p>
          </div>
        </div>

        <button class="publish-button" :disabled="!prompt.trim()" @click="publishTask">
          <Zap :size="16" />
          <span>发布任务</span>
        </button>
      </header>

      <section class="create-layout">
        <article class="editor-card">
          <div class="card-head">
            <div>
              <h2>自然语言描述</h2>
              <p>写清楚主题、频率、输出形式和投递方式。</p>
            </div>
          </div>

          <textarea
            v-model="prompt"
            class="prompt-input"
            placeholder="例如：每周一上午 9 点整理华东地区 AI Agent、知识库和政企数字化相关标讯，输出机会评级和跟进建议。"
          />

          <div class="template-list">
            <button
              v-for="template in taskTemplates"
              :key="template.id"
              class="template-button"
              @click="selectTemplate(template)"
            >
              <Plus :size="14" />
              <span>{{ template.label }}</span>
              <small>{{ template.hint }}</small>
            </button>
          </div>
        </article>

        <div class="preview-stack">
          <article class="preview-card">
            <div class="card-head">
              <h2>发布预览</h2>
              <span class="ready-badge">
                <Check :size="13" />
                可发布
              </span>
            </div>

            <div class="preview-block">
              <span class="block-label">任务名称</span>
              <strong>{{ preview.title }}</strong>
            </div>

            <div class="preview-grid">
              <div class="preview-item">
                <span class="block-label">执行频率</span>
                <p>{{ preview.cadenceLabel }}</p>
              </div>
              <div class="preview-item">
                <span class="block-label">投递窗口</span>
                <p>{{ preview.sendWindow }}</p>
              </div>
              <div class="preview-item">
                <span class="block-label">首次执行</span>
                <p>{{ preview.nextRunAt }}</p>
              </div>
              <div class="preview-item">
                <span class="block-label">投递渠道</span>
                <p>{{ preview.deliveryChannels.join(' / ') }}</p>
              </div>
            </div>

            <div class="tag-list">
              <span v-for="tag in preview.tags" :key="tag" class="tag-item">{{ tag }}</span>
            </div>
          </article>

          <article class="preview-card helper-card">
            <div class="card-head">
              <h2>发布后</h2>
            </div>
            <div class="hint-list">
              <div class="hint-item">
                <Calendar :size="14" />
                <span>任务会进入统一的历史记录页，按批次查看每次触发结果。</span>
              </div>
              <div class="hint-item">
                <Clock :size="14" />
                <span>详情页会展示任务规则、投递方式、最新结果和动作拆解。</span>
              </div>
            </div>
          </article>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.subscription-create-page {
  flex: 1;
  height: 100%;
  overflow-y: auto;
  padding: 28px 32px 40px;
  background:
    radial-gradient(circle at top left, rgba(59, 130, 246, 0.1), transparent 20%),
    linear-gradient(180deg, #f6f8fb 0%, #eef3f8 100%);
}

.create-shell {
  width: 100%;
  max-width: 1240px;
  margin: 0 auto;
}

.create-header,
.editor-card,
.preview-card {
  border: 1px solid rgba(148, 163, 184, 0.18);
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 18px 42px rgba(15, 23, 42, 0.06);
}

.create-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 18px;
  margin-bottom: 18px;
}

.header-left {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.back-button,
.template-button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  width: fit-content;
  padding: 10px 14px;
  border: 1px solid #dbe3f1;
  border-radius: 12px;
  background: #fff;
  color: #334155;
  font-size: 13px;
  font-weight: 600;
}

.page-eyebrow,
.block-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #64748b;
}

.page-eyebrow {
  width: fit-content;
  padding: 6px 10px;
  border-radius: 999px;
  background: #eff6ff;
  color: #2563eb;
  font-weight: 600;
}

.page-title {
  margin-top: 8px;
  font-size: 28px;
  color: #0f172a;
}

.page-intro {
  max-width: 760px;
  margin-top: 8px;
  font-size: 14px;
  line-height: 1.75;
  color: #475569;
}

.publish-button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  border-radius: 14px;
  background: #2563eb;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
}

.publish-button:disabled {
  opacity: 0.45;
}

.create-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(320px, 0.9fr);
  gap: 18px;
}

.preview-stack {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.editor-card,
.preview-card {
  padding: 22px;
  border-radius: 24px;
}

.card-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.card-head h2 {
  font-size: 20px;
  color: #0f172a;
}

.card-head p {
  margin-top: 6px;
  font-size: 13px;
  color: #64748b;
}

.prompt-input {
  width: 100%;
  min-height: 220px;
  resize: vertical;
  padding: 18px 20px;
  border: 1px solid #dbe3f1;
  border-radius: 18px;
  background: #f8fafc;
  font-size: 15px;
  line-height: 1.7;
  color: #111827;
}

.template-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 16px;
}

.template-button {
  justify-content: space-between;
  width: 100%;
}

.template-button small {
  margin-left: auto;
  font-size: 12px;
  color: #94a3b8;
}

.ready-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 999px;
  background: rgba(220, 252, 231, 0.9);
  color: #15803d;
  font-size: 12px;
  font-weight: 700;
}

.preview-block,
.preview-item {
  padding: 16px;
  border: 1px solid #e8edf5;
  border-radius: 18px;
  background: #f8fafc;
}

.preview-block strong {
  display: block;
  margin-top: 10px;
  font-size: 18px;
  color: #0f172a;
}

.preview-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 14px;
}

.preview-item p {
  margin-top: 8px;
  font-size: 14px;
  line-height: 1.6;
  color: #111827;
}

.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 14px;
}

.tag-item {
  padding: 6px 10px;
  border-radius: 999px;
  background: #eff6ff;
  color: #2563eb;
  font-size: 12px;
  font-weight: 600;
}

.hint-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.hint-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 13px;
  line-height: 1.7;
  color: #475569;
}

@media (max-width: 960px) {
  .create-layout,
  .preview-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .subscription-create-page {
    padding: 20px 16px 28px;
  }

  .create-header {
    flex-direction: column;
    align-items: stretch;
  }

  .publish-button {
    justify-content: center;
  }
}
</style>
