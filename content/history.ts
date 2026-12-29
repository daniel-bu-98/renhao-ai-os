export function careerHistory(english: boolean) {
  const text = (zh: string, en: string) => english ? en : zh;
  const experience = [
    {
      company: text("元戎启行", "DeepRoute.ai"),
      role: text("端到端数据经理", "Data Manager, End-to-End Driving"),
      time: text("2026.09–至今", "Sep 2026–Present"),
      bullets: [
        text("负责一段式端到端与纯视觉模型的数据闭环和训练迭代，结合路测与评估结果制定数据策略。", "Manage training data and iteration cycles for single-stage end-to-end and vision-only driving models, using road tests and evaluations to guide data selection."),
        text("负责山路驾驶专项，围绕过弯安全余量和上坡提速调整训练样本，跟踪不同版本的实车表现。", "Led the mountain driving project, refining training samples for cornering clearance and uphill acceleration and comparing successive models on the road."),
        text("针对城市选道和变道问题，组织长尾场景挖掘、样本清洗与训练集构建。", "Built training sets for urban lane selection and lane changes by mining and reviewing rare driving scenarios."),
      ],
    },
    {
      company: text("博世", "Bosch"),
      role: text("数据标注高级项目经理 / Platform Owner", "Senior Project Manager, Data Annotation / Platform Owner"),
      time: text("2025–2026.08", "2025–Aug 2026"),
      bullets: [
        text("统筹欧洲自动驾驶量产项目的数据交付，协调中、德、印三地团队与 6 家供应商，覆盖 500 多名标注人员、12 条生产线，累计交付 80 万余个数据单元。", "Coordinated teams in China, Germany and India and six suppliers for a European production program. Over 500 annotators across 12 production lines delivered more than 800,000 data units."),
        text("主导国内 Parking Static 数据交付体系建设，打通采集、建图、生产和质检流程，6 个月完成 30 多项需求，交付 40 万余个数据单元。", "Led the Parking Static data pipeline in China, connecting collection, mapping, production and quality control. Delivered over 400,000 units across more than 30 requests in six months."),
      ],
    },
    {
      company: text("理想汽车", "Li Auto"),
      role: text("数据标注项目经理", "Data Annotation Project Manager"),
      time: "2022–2023",
      bullets: [
        text("负责 FSD Map 与 BEV 静态感知训练数据生产，交付 100 万余段城区驾驶片段，支持感知模型迭代和无图 NOA 量产。", "Delivered over one million urban driving clips for FSD Map and BEV static perception, supporting model training and the production rollout of mapless NOA."),
        text("推动标注规范迭代 5 个版本，改进工具和作业流程，人工效率提升约 30%。", "Revised annotation guidelines across five versions and improved tools and workflows, increasing annotation productivity by approximately 30%."),
      ],
    },
    {
      company: text("腾讯地图", "Tencent Maps"),
      role: text("数据运营工程师", "Data Operations Engineer"),
      time: "2020–2022",
      bullets: [
        text("从零搭建室内停车场地图生产流程，3 个月内交付 100 多个停车场的数据，支持 BMW 停车场地图功能量产上线。", "Built an indoor parking map production workflow from scratch. Delivered maps for over 100 parking facilities in three months to support BMW’s parking map launch."),
        text("负责导航地图路网和点要素的数据运营，优化生产方案与作业流程。", "Managed road network and point feature data for navigation maps and improved production workflows."),
      ],
    },
  ];

  const projects = [
    {
      id: "mountain",
      title: text("山路驾驶：过弯安全与上坡效率", "Mountain driving: clearance and pace"),
      summary: text("弯道上，车辆为什么会离护栏太近？", "Why does a vehicle get too close to the guardrail on a bend?"),
      details: [
        [text("判断", "Diagnosis"), text("实车轨迹既受模型输出影响，也受后处理约束。增加山路样本后改善有限，我把排查范围扩展到轨迹处理规则。", "Both model predictions and post-processing affect the path a car follows. When adding mountain road data had limited impact, I also examined trajectory constraints.")],
        [text("调整", "Approach"), text("先围绕弯道安全余量筛选训练轨迹，再针对上坡提速慢的问题，调整不同车速和加速度样本的配比。", "I selected training trajectories with adequate clearance through curves, then rebalanced speed and acceleration samples to address sluggish uphill driving.")],
        [text("验证", "Validation"), text("在可比路段对照多个版本，分别跟踪安全问题和平均车速。后续版本的安全问题平均间隔里程增加，平均车速也有所提升。", "I compared successive versions on comparable road segments. In later tests, the average distance between recorded safety issues increased, as did average speed.")],
      ],
    },
    {
      id: "mining",
      title: text("用 AI 辅助长尾场景挖掘", "AI-assisted scenario mining"),
      summary: text("如何区分命中规则的样本和真正值得模型学习的样本？", "Which matching clips are actually worth training on?"),
      details: [
        [text("分工", "Workflow"), text("我定义场景边界、反例和验收标准，让 AI 辅助分析数据、编写挖掘规则并生成候选片段回放。", "I define the scenario, counterexamples and acceptance criteria. An AI agent helps analyze data, write mining rules and generate replays of candidate clips.")],
        [text("复核", "Review"), text("通过回放检查车辆动作与道路条件，识别误命中，修订规则。我将这套方法整理成中英文材料，向团队和客户演示。", "I review vehicle behavior and road context in the replays, identify false matches and refine the rules. I documented the process in English and Chinese and demonstrated it to colleagues and customers.")],
      ],
    },
  ];

  const education = [
    { time: "2023–2024", name: text("新加坡国立大学", "National University of Singapore"), role: text("应用地理信息系统", "Applied Geographic Information Systems") },
    { time: "2016–2020", name: text("中国地质大学（武汉）", "China University of Geosciences (Wuhan)"), role: text("地球信息科学与技术", "Geoinformation Science and Technology") },
  ];
  const awards = [
    { name: text("业务创新奖", "Business Innovation Award"), organization: text("博世创新与软件开发中心", "Bosch Innovation and Software Development Center"), year: "2026" },
    { name: text("交付质量奖", "Delivery Quality Award"), organization: text("博世智能驾驶与控制事业部", "Bosch Cross-Domain Computing Solutions"), year: "2026" },
    { name: text("客户认可奖", "Customer Recognition Award"), organization: text("博世创新与软件开发中心", "Bosch Innovation and Software Development Center"), year: "2025" },
    { name: "Good+ Contributor", organization: text("腾讯地图", "Tencent Maps"), year: "2022" },
  ];
  return { experience, projects, education, awards };
}
