import { milestones, type MilestoneCategory } from './milestones.ts';

type Labels = { zh: string; en: string };
type Step = Labels & ({ milestone: string } | { post: string; date: string });
interface Story extends Labels {
  id: string;
  icon: MilestoneCategory;
  projects: string[];
  steps: Step[];
}

export const stories: Story[] = [
  {
    id: 'story-go',
    icon: 'family',
    zh: '從 GO online 到桐桐的圍棋島',
    en: 'From GO online to Go Island',
    projects: ['tong-cat-island'],
    steps: [
      { milestone: 'go-online', zh: '在東華帶隊做圍棋遊戲', en: 'Leading a Go game team at NDHU' },
      { post: '/blog/fb-1634544622020089/', date: '2026-11-10', zh: '寫下第一次輸給桐桐的經過', en: 'How I lost to Tongtong (in Chinese)' },
      { milestone: 'go-island', zh: '把父女對弈搬進貓貓島', en: 'Our game makes it to Cat Island' },
    ],
  },
  {
    id: 'story-rq',
    icon: 'rq',
    zh: '從一個計算器到一家公司',
    en: 'From calculator to company',
    projects: ['rq', 'runlevel-calculator', 'race-checkup', 'form-camera', 'race-simulator'],
    steps: [
      { milestone: 'first-calculator', zh: '幫國峰寫第一版跑力計算器', en: 'A calculator for Kuo-Feng' },
      { milestone: 'rq-founded', zh: '和兩位教練創立 RQ', en: 'Starting RQ with two coaches' },
      { milestone: 'runlevel-v2', zh: '第二代即時跑力上線', en: 'Real-time Runlevel, version 2' },
      { milestone: 'race-checkup', zh: '拿兩場成績做賽前大體檢', en: 'Comparing two races' },
      { milestone: 'runlevel-calculator', zh: '跑力 v4 和新版計算器', en: 'Runlevel v4 and a new calculator' },
      { milestone: 'form-camera', zh: '把一步拆成一格一格', en: 'One stride, frame by frame' },
      { milestone: 'race-simulator', zh: '用跑力跑一場虛擬臺北馬', en: 'A virtual Taipei Marathon' },
    ],
  },
  {
    id: 'story-npc',
    icon: 'life',
    zh: '從打怪的玩家到派任務的 NPC',
    en: 'From player to quest giver',
    projects: ['daily-quest'],
    steps: [
      { milestone: 'gamelab', zh: '進 GAMELab 研究遊戲', en: 'Joining GAMELab' },
      { milestone: 'gamer-on-pts', zh: '以電玩高手身分上公視', en: 'Talking games on public TV' },
      { milestone: 'mythic-3600', zh: '跟桐媽拚魔獸 M+ 3,600 分', en: 'Chasing 3,600 with my wife' },
      { milestone: 'daily-quest', zh: '驚嘆號換到我頭上了', en: "Now I'm the NPC" },
    ],
  },
];

// 故事只存成就 id，時間取自同一份里程碑。日誌連結採文章發布日，不重複計分。
export const storySteps = (story: Story) => story.steps.map((step) => {
  if ('post' in step) return { ...step, href: step.post };
  const item = milestones.find((m) => (m.id ?? m.launchOf) === step.milestone);
  if (!item) throw new Error(`${story.id} 找不到成就 ${step.milestone}`);
  return { ...step, date: item.date, href: '#' + step.milestone };
});

export const storyForMilestone = (id: string | undefined) =>
  id && stories.find((s) => s.steps.some((step) => 'milestone' in step && step.milestone === id));
