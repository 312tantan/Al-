import { useState } from 'react';
import Layout from '@/components/Layout';
import { Fish, Thermometer, Utensils, AlertTriangle, Lightbulb, Search } from 'lucide-react';
import clsx from 'clsx';
import { fishPublicImageUrl } from '@/data/fishLocalImages';

interface FishInfo {
  id: string;
  name_cn: string;
  name_en: string;
  scientific_name: string;
  description: string;
  habitat?: string;
  diet?: string;
  temperature?: string;
  diseases?: string[];
  farming_tips?: string;
}

/** 列表缩略图、详情大图、四大家鱼卡片：优先使用 public/fish 下映射的文件名，其次旧版 SVG，最后占位图标 */
function FishCover({ id, alt, className }: { id: string; alt: string; className?: string }) {
  type Phase = 'photo' | 'svg' | 'empty';
  const [phase, setPhase] = useState<Phase>('photo');

  if (phase === 'empty') {
    return (
      <div className={clsx(className, 'flex items-center justify-center bg-gray-100 text-gray-400')} aria-hidden>
        <Fish className="w-10 h-10 opacity-40" />
      </div>
    );
  }

  const src = phase === 'photo' ? fishPublicImageUrl(id) : `/fish/${id}.svg`;

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => {
        setPhase((p) => (p === 'photo' ? 'svg' : 'empty'));
      }}
    />
  );
}

const fishData: FishInfo[] = [
  {
    id: 'grass_carp',
    name_cn: '草鱼',
    name_en: 'Grass Carp',
    scientific_name: 'Ctenopharyngodon idella',
    description: '草鱼是中国四大家鱼之一，体型较大，呈纺锤形，体色青灰。是重要的淡水养殖鱼类。',
    habitat: '淡水，喜栖息于水草丰富的江河、湖泊中下层',
    diet: '主要以水草、芦苇等植物性饵料为食',
    temperature: '适宜水温20-28°C，最适生长温度25-30°C',
    diseases: ['草鱼出血病', '细菌性肠炎', '烂鳃病'],
    farming_tips: '池塘养殖密度建议每亩800-1200尾，需保持水质清新'
  },
  {
    id: 'silver_carp',
    name_cn: '鲢鱼',
    name_en: 'Silver Carp',
    scientific_name: 'Hypophthalmichthys molitrix',
    description: '鲢鱼又称白鲢，体侧扁，头较大，银白色，是重要的经济鱼类。具有净化水质的作用。',
    habitat: '淡水，生活于水域中上层',
    diet: '滤食性鱼类，以浮游植物为主食',
    temperature: '适宜水温15-30°C，最适生长温度23-28°C',
    diseases: ['细菌性败血症', '车轮虫病', '指环虫病'],
    farming_tips: '常与其他鱼类混养，起到净化水质的作用'
  },
  {
    id: 'bighead_carp',
    name_cn: '鳙鱼',
    name_en: 'Bighead Carp',
    scientific_name: 'Hypophthalmichthys nobilis',
    description: '鳙鱼又称花鲢、胖头鱼，头部特别大，约占体长的1/3。肉质鲜美，营养丰富。',
    habitat: '淡水，栖息于水域中上层',
    diet: '滤食性，主要摄食浮游动物',
    temperature: '适宜水温18-30°C，最适生长温度25-30°C',
    diseases: ['细菌性败血症', '小瓜虫病', '锚头鳋病'],
    farming_tips: '头大肉嫩，适合做剁椒鱼头等菜品，市场需求大'
  },
  {
    id: 'black_carp',
    name_cn: '青鱼',
    name_en: 'Black Carp',
    scientific_name: 'Mylopharyngodon piceus',
    description: '青鱼是四大家鱼中体型最大的，体色青黑，肉质鲜美，是高档淡水鱼品种。',
    habitat: '淡水，多栖息于水域底层',
    diet: '主要以螺蛳、蚌、蚬等软体动物为食',
    temperature: '适宜水温15-30°C，最适生长温度22-28°C',
    diseases: ['肠炎病', '烂鳃病', '赤皮病'],
    farming_tips: '生长较慢但肉质好，适合高端市场养殖'
  },
  {
    id: 'crucian_carp',
    name_cn: '鲫鱼',
    name_en: 'Crucian Carp',
    scientific_name: 'Carassius auratus',
    description: '鲫鱼体型较小，侧扁，背部隆起，是最常见的淡水鱼之一。适应性极强。',
    habitat: '淡水，适应性极强，各种水域均可生存',
    diet: '杂食性，食性广泛，包括藻类、水草、小型无脊椎动物',
    temperature: '适宜水温15-30°C，耐低温能力强',
    diseases: ['孢子虫病', '竖鳞病', '水霉病'],
    farming_tips: '繁殖力强，生长快，是稻田养鱼的理想品种'
  }
];

export default function Knowledge() {
  const [selectedFish, setSelectedFish] = useState<FishInfo | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredFish = fishData.filter(fish => 
    fish.name_cn.includes(searchTerm) || 
    fish.name_en.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">鱼类知识库</h1>
        <p className="text-gray-600 mt-1">学习常见淡水养殖鱼类的特征与养殖要点</p>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="搜索鱼类名称..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field pl-10"
          />
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Fish List */}
        <div className="lg:col-span-1">
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              常见养殖鱼类
              <span className="text-sm font-normal text-gray-500 ml-2">
                ({filteredFish.length}种)
              </span>
            </h2>
            <div className="space-y-2">
              {filteredFish.map((fish) => (
                <button
                  key={fish.id}
                  onClick={() => setSelectedFish(fish)}
                  className={clsx(
                    'w-full text-left p-3 rounded-lg transition-all',
                    selectedFish?.id === fish.id
                      ? 'bg-aqua-100 border-2 border-aqua-500'
                      : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                  )}
                >
                  <div className="flex items-center">
                    <div
                      className={clsx(
                        'w-12 h-12 rounded-lg flex items-center justify-center mr-3 overflow-hidden shrink-0 border bg-white',
                        selectedFish?.id === fish.id ? 'border-aqua-500 ring-2 ring-aqua-300' : 'border-gray-200'
                      )}
                    >
                      <FishCover id={fish.id} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{fish.name_cn}</p>
                      <p className="text-sm text-gray-500">{fish.name_en}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Fish Detail */}
        <div className="lg:col-span-2">
          {selectedFish ? (
            <div className="card">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{selectedFish.name_cn}</h2>
                  <p className="text-lg text-gray-600">{selectedFish.name_en}</p>
                  <p className="text-sm text-gray-500 italic mt-1">{selectedFish.scientific_name}</p>
                </div>
                <div className="w-full sm:w-52 aspect-[5/3] rounded-xl overflow-hidden border border-gray-200 shadow-sm bg-gray-50 shrink-0">
                  <FishCover
                    id={selectedFish.id}
                    alt={`${selectedFish.name_cn}配图`}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <p className="text-gray-700 mb-6">{selectedFish.description}</p>

              <div className="grid md:grid-cols-2 gap-4 mb-6">
                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="flex items-center text-blue-700 mb-2">
                    <Fish className="w-5 h-5 mr-2" />
                    <span className="font-medium">栖息环境</span>
                  </div>
                  <p className="text-sm text-blue-800">{selectedFish.habitat}</p>
                </div>

                <div className="bg-green-50 rounded-lg p-4">
                  <div className="flex items-center text-green-700 mb-2">
                    <Utensils className="w-5 h-5 mr-2" />
                    <span className="font-medium">食性特点</span>
                  </div>
                  <p className="text-sm text-green-800">{selectedFish.diet}</p>
                </div>

                <div className="bg-orange-50 rounded-lg p-4">
                  <div className="flex items-center text-orange-700 mb-2">
                    <Thermometer className="w-5 h-5 mr-2" />
                    <span className="font-medium">适宜水温</span>
                  </div>
                  <p className="text-sm text-orange-800">{selectedFish.temperature}</p>
                </div>

                <div className="bg-red-50 rounded-lg p-4">
                  <div className="flex items-center text-red-700 mb-2">
                    <AlertTriangle className="w-5 h-5 mr-2" />
                    <span className="font-medium">常见疾病</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {selectedFish.diseases?.map((disease) => (
                      <span key={disease} className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded">
                        {disease}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-aqua-50 rounded-lg p-4">
                <div className="flex items-center text-aqua-700 mb-2">
                  <Lightbulb className="w-5 h-5 mr-2" />
                  <span className="font-medium">养殖建议</span>
                </div>
                <p className="text-sm text-aqua-800">{selectedFish.farming_tips}</p>
              </div>

              {/* Learning Questions */}
              <div className="mt-6 pt-6 border-t">
                <h3 className="font-semibold text-gray-900 mb-3">思考题</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-start">
                    <span className="w-5 h-5 bg-purple-100 rounded-full flex items-center justify-center text-purple-700 text-xs mr-2 mt-0.5">1</span>
                    {selectedFish.name_cn}的主要形态特征有哪些？如何与其他鱼类区分？
                  </li>
                  <li className="flex items-start">
                    <span className="w-5 h-5 bg-purple-100 rounded-full flex items-center justify-center text-purple-700 text-xs mr-2 mt-0.5">2</span>
                    为什么{selectedFish.name_cn}适合在这种环境下生存？
                  </li>
                  <li className="flex items-start">
                    <span className="w-5 h-5 bg-purple-100 rounded-full flex items-center justify-center text-purple-700 text-xs mr-2 mt-0.5">3</span>
                    如何利用AI技术提高{selectedFish.name_cn}的养殖效益？
                  </li>
                </ul>
              </div>
            </div>
          ) : (
            <div className="card h-full flex items-center justify-center">
              <div className="text-center">
                <Fish className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">请从左侧选择一种鱼类查看详情</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Four Major Domestic Fish */}
      <div className="mt-8 card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">知识拓展：四大家鱼</h2>
        <p className="text-gray-600 mb-4">
          四大家鱼是指青鱼、草鱼、鲢鱼、鳙鱼，是中国传统淡水养殖的主要品种，
          在中国已有超过1000年的养殖历史。它们各有不同的生态位，可以进行混养，
          充分利用水体空间和饵料资源。
        </p>
        <div className="grid md:grid-cols-4 gap-4">
          {(
            [
              { name: '青鱼', fid: 'black_carp' },
              { name: '草鱼', fid: 'grass_carp' },
              { name: '鲢鱼', fid: 'silver_carp' },
              { name: '鳙鱼', fid: 'bighead_carp' },
            ] as const
          ).map((item, index) => (
            <div key={item.name} className="bg-gray-50 rounded-lg p-3 text-center border border-gray-100">
              <div className="w-full aspect-[5/3] rounded-lg overflow-hidden mb-2 border border-gray-200 bg-white">
                <FishCover id={item.fid} alt={item.name} className="w-full h-full object-cover" />
              </div>
              <div className="w-8 h-8 bg-aqua-100 rounded-full flex items-center justify-center mx-auto mb-1">
                <span className="text-sm font-bold text-aqua-700">{index + 1}</span>
              </div>
              <p className="font-medium text-gray-900">{item.name}</p>
              <p className="text-xs text-gray-500">
                {index === 0 && '底层，肉食性'}
                {index === 1 && '中下层，草食性'}
                {index === 2 && '上层，滤食性'}
                {index === 3 && '中上层，滤食性'}
              </p>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
