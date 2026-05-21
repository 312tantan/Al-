import type { LucideIcon } from 'lucide-react';
import { Cpu, Database, Eye, Bot } from 'lucide-react';

export type EnterpriseCase = {
  id: string;
  title: string;
  company: string;
  description: string;
  ai_technologies: string[];
  value: string;
  learning_point: string;
  color: string;
  scenario: string;
  architecture: string[];
  stakeholders: string[];
  risks: string[];
  classroomTasks: string[];
};

export type AcademicCase = {
  id: string;
  title: string;
  institution: string;
  authors: string;
  publication: string;
  description: string;
  ai_technologies: string[];
  contribution: string;
  learning_point: string;
  methodology: string[];
  results: string[];
  limitations: string[];
  furtherReading: string[];
};

export type PainPoint = { title: string; desc: string };
export type CareerItem = { title: string; salary: string; demand: string };
export type AiOpp = { icon: LucideIcon; title: string; desc: string };

export const enterpriseCases: EnterpriseCase[] = [
  {
    id: 'case_001',
    title: '阿里云ET农业大脑 - 智慧渔场',
    company: '阿里巴巴',
    description:
      '利用AI技术实现鱼塘水质监测、智能投喂、病害预警等功能，帮助养殖户降本增效。通过机器视觉分析鱼群行为，优化投喂策略。',
    ai_technologies: ['计算机视觉', '物联网', '机器学习', '大数据分析'],
    value: '养殖效率提升15%，饲料成本降低10%',
    learning_point: '了解AI如何与传统养殖业结合，思考数据采集在智慧农业中的作用',
    color: 'orange',
    scenario: '规模化淡水鱼塘需要724监测水质与摄食行为，人工巡塘成本高且主观性强。',
    architecture: ['传感器网络采集溶解氧、pH、水温', '边缘网关汇聚与时序存储', '云端模型训练与策略下发', '可视化大屏与告警闭环'],
    stakeholders: ['养殖户', '运维人员', '算法工程师', '政府监管平台（可选对接）'],
    risks: ['传感器漂移导致误判', '隐私与数据权属', '极端天气下的模型泛化'],
    classroomTasks: ['绘制一条「数据—模型—决策」链路图', '列举两类适合边缘计算的推理任务'],
  },
  {
    id: 'case_002',
    title: '海康威视 - 水产养殖智能监控',
    company: '海康威视',
    description:
      '基于视频AI的水产养殖监控系统，实现鱼群行为分析、异常预警、生物量估算等功能。采用水下摄像头结合边缘计算，实时处理视频流。',
    ai_technologies: ['目标检测', '行为识别', '视频分析', '边缘计算'],
    value: '24小时自动监控，减少人工巡塘成本60%',
    learning_point: '研究计算机视觉在水下环境的特殊挑战，如光线、浑浊度影响',
    color: 'blue',
    scenario: '水下可见度受限，传统监控难以稳定跟踪个体与群体异常行为。',
    architecture: ['水下相机阵列', '边缘盒子运行检测与跟踪', '中心端汇聚剪辑与复审', '告警推送至手机端'],
    stakeholders: ['安防集成商', '养殖企业IT', '值班班长'],
    risks: ['反光与悬浮物干扰', '带宽与存储成本', '误报疲劳'],
    classroomTasks: ['总结三条水下成像退化因素', '设计一个简单的「异常帧」人工复核流程'],
  },
  {
    id: 'case_003',
    title: '恒润科技 - AI鱼类分拣系统',
    company: '恒润科技',
    description:
      '利用机器视觉技术实现鱼类自动分拣，按大小、品种、品质进行分级处理。结合机械臂实现全自动化流水线作业。',
    ai_technologies: ['图像分类', '目标检测', '机械臂控制', '实时处理'],
    value: '分拣效率提升5倍，准确率达98%以上',
    learning_point: '探索AI在水产品加工环节的应用，理解实时性要求',
    color: 'green',
    scenario: '加工厂需在高峰期快速分级出货，人眼分拣速度与一致性不足。',
    architecture: ['上游成像与光照标准化', '实时推理服务（低延迟）', 'PLC/机械臂联动', 'MES 追溯编码'],
    stakeholders: ['产线班长', '自动化工程师', '质检'],
    risks: ['油污遮挡镜头', '品类增量时的冷启动', '安全互锁'],
    classroomTasks: ['估算「每秒帧率—延迟预算」对产能的影响', '讨论质检抽检与全检分工'],
  },
  {
    id: 'case_004',
    title: '大疆农业 - 水产养殖无人机巡检',
    company: '大疆创新',
    description:
      '使用无人机搭载多光谱相机进行水面巡检，监测水体藻类分布、温度异常等情况，辅助养殖管理决策。',
    ai_technologies: ['无人机', '遥感影像', '多光谱分析', '空间分析'],
    value: '巡检效率提升10倍，异常发现率提高40%',
    learning_point: '学习遥感技术在水产养殖中的应用，理解多源数据融合',
    color: 'purple',
    scenario: '大面积水面温度与藻类爆发难以靠点位传感器全覆盖。',
    architecture: ['航线规划与影像拼接', '反射率校正', '指数制图（如 NDVI 变体）', '与点位水质数据融合'],
    stakeholders: ['飞手', '遥感分析师', '养殖场管理人员'],
    risks: ['气象空域管制', '镜面反射伪影', '历史影像对齐'],
    classroomTasks: ['比较「点位传感器」与「遥感面扫描」的优缺点', '设想一种融合特征输入给预警模型'],
  },
];

export const academicAchievements: AcademicCase[] = [
  {
    id: 'academic_001',
    title: '基于深度学习的鱼类识别研究',
    institution: '中国海洋大学',
    authors: '张某某等',
    publication: '《水产学报》2024',
    description:
      '提出了一种改进的ResNet网络用于鱼类图像识别，通过迁移学习和数据增强技术，在公开数据集上达到95%以上准确率。',
    ai_technologies: ['CNN', 'ResNet', '迁移学习', '数据增强'],
    contribution: '为鱼类自动识别提供了高效的深度学习解决方案',
    learning_point: '学习深度学习在图像分类任务中的应用，理解模型优化方法',
    methodology: ['基于 ImageNet 预训练的骨干网络微调', '几何与颜色增强缓解场景偏移', '分层学习率与早停策略'],
    results: ['Top-1 准确率显著提升（论文报告）', '消融实验验证增强策略贡献'],
    limitations: ['野外复杂背景泛化仍有限', '类别长尾问题未完全解决'],
    furtherReading: ['ResNet 原论文', '迁移学习最佳实践综述'],
  },
  {
    id: 'academic_002',
    title: '水产养殖病害智能诊断系统',
    institution: '浙江大学',
    authors: '李某某等',
    publication: '《农业工程学报》2023',
    description:
      '构建了包含20种常见鱼病的图像数据集，开发了基于YOLOv5的病害检测系统，实现病害的早期识别和定位。',
    ai_technologies: ['YOLO', '目标检测', '数据集构建', '多类别分类'],
    contribution: '填补了国内鱼类病害图像数据集的空白',
    learning_point: '了解数据集构建的重要性，学习目标检测算法的应用',
    methodology: ['多方采集与专家标注', '小目标增强与锚框设计', '临床试用—迭代标注闭环'],
    results: ['mAP 与召回率满足早期筛查场景', '与传统目测对比缩短发现时间'],
    limitations: ['早期症状与应激反应易混淆', '部署端算力差异大'],
    furtherReading: ['YOLOv5 文档', '农业病害检测数据集构建指南'],
  },
  {
    id: 'academic_003',
    title: '基于多模态的水产养殖知识图谱',
    institution: '华中农业大学',
    authors: '王某某等',
    publication: '《计算机应用》2024',
    description:
      '整合文本、图像、传感器数据，构建水产养殖领域知识图谱，支持智能问答和养殖决策支持。',
    ai_technologies: ['知识图谱', 'NLP', '多模态融合', '图神经网络'],
    contribution: '为水产养殖智能决策提供知识支撑',
    learning_point: '理解知识图谱在专业领域的应用价值',
    methodology: ['本体设计与实体对齐', '关系抽取与质量控制', '图谱嵌入与检索增强生成结合试验'],
    results: ['问答可信度高于纯生成基线（论文结论）', '可解释路径辅助教师复核'],
    limitations: ['知识更新滞后', '多源冲突消解成本高'],
    furtherReading: ['RDF/OWL 入门', 'GraphRAG 相关综述'],
  },
  {
    id: 'academic_004',
    title: '基于强化学习的智能投喂策略',
    institution: '上海海洋大学',
    authors: '陈某某等',
    publication: '《Aquaculture》2024',
    description:
      '利用强化学习算法优化投喂策略，根据水温、溶氧、鱼群行为等实时调整投喂量和投喂时间。',
    ai_technologies: ['强化学习', '时序预测', '多目标优化', '仿真环境'],
    contribution: '实现精准投喂，降低饲料浪费30%',
    learning_point: '了解强化学习在农业自动化中的应用',
    methodology: ['养殖过程马尔可夫建模', '仿真器预训练 + 安全约束的策略微调', '与人工策略对照试验'],
    results: ['饲料系数下降，水质波动减小（论文指标）', '策略可解释性通过约束层增强'],
    limitations: ['仿真—现实迁移误差', '奖励函数设计争议'],
    furtherReading: ['强化学习入门（Sutton）', '安全强化学习综述'],
  },
];

export const industryData = {
  market_scale:
    '中国水产养殖产量连续30年世界第一，2023年产量超过5000万吨，产值超过1.5万亿元',
  market_detail: [
    '大宗淡水鱼与名特优品类并存，区域产业集群明显。',
    '加工与冷链延伸产业链，数字化诉求逐步从前端养殖延伸到流通。',
    '政策层面鼓励绿色养殖与尾水治理，倒逼精细化管理工具落地。',
  ],
  pain_points: [
    { title: '经验依赖', desc: '传统养殖依赖老师傅经验，缺乏科学管理手段' },
    { title: '病害损失', desc: '病害防治滞后，每年造成数百亿经济损失' },
    { title: '人力成本', desc: '人工成本高，农村劳动力短缺问题突出' },
    { title: '监测盲区', desc: '水质监测不及时，难以实时掌握养殖环境' },
  ] as PainPoint[],
  pain_points_extended: [
    '数据孤岛：设备品牌不一，难以统一分析。',
    '投入产出测算粗糙：饲料与能耗难以按批次归因。',
    '合规记录碎片化：监管抽查成本高。',
  ],
  ai_opportunities: [
    { icon: Eye, title: '智能监测', desc: '实时感知水质、鱼群状态，全天候自动监控' },
    { icon: Cpu, title: '精准投喂', desc: '优化饲料投放时机和剂量，降低成本' },
    { icon: Database, title: '疾病预警', desc: '早期发现病害征兆，减少损失' },
    { icon: Bot, title: '决策支持', desc: '数据驱动的智能养殖管理' },
  ] as AiOpp[],
  ai_extended: [
    '视觉 + 时序模型融合，用于异常早期预警。',
    '大模型辅助生成标准化养殖日志与培训材料。',
    '数字孪生水体的仿真与策略演练（中长期）。',
  ],
  career_prospects: [
    { title: '智慧农业工程师', salary: '15-30万/年', demand: '高需求' },
    { title: '水产数据分析师', salary: '12-25万/年', demand: '中高需求' },
    { title: '农业AI产品经理', salary: '20-40万/年', demand: '高需求' },
    { title: '物联网开发工程师', salary: '15-35万/年', demand: '高需求' },
  ] as CareerItem[],
  career_notes: [
    '复合背景（水产 + 数据科学）更具议价能力。',
    '关注野外部署、边缘运维与安全合规等「最后一公里」能力。',
  ],
  capabilityTips: [
    '掌握Python编程和数据分析基础',
    '学习机器学习与深度学习基础理论',
    '了解计算机视觉在农业中的应用案例',
    '参与实际项目，积累实践经验',
  ],
};
