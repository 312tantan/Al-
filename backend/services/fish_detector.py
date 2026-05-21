"""
鱼类识别服务
使用YOLOv8进行鱼类识别，Demo阶段使用模拟数据
"""
import os
import random
from typing import Optional
from PIL import Image
import io

# 鱼类知识库（Demo用）
FISH_DATABASE = {
    "grass_carp": {
        "name_cn": "草鱼",
        "name_en": "Grass Carp",
        "scientific_name": "Ctenopharyngodon idella",
        "description": "草鱼是中国四大家鱼之一，体型较大，呈纺锤形，体色青灰。",
        "habitat": "淡水，喜栖息于水草丰富的江河、湖泊中下层",
        "diet": "主要以水草、芦苇等植物性饵料为食",
        "temperature": "适宜水温20-28°C，最适生长温度25-30°C",
        "diseases": ["草鱼出血病", "细菌性肠炎", "烂鳃病"],
        "farming_tips": "池塘养殖密度建议每亩800-1200尾，需保持水质清新"
    },
    "silver_carp": {
        "name_cn": "鲢鱼",
        "name_en": "Silver Carp", 
        "scientific_name": "Hypophthalmichthys molitrix",
        "description": "鲢鱼又称白鲢，体侧扁，头较大，银白色，是重要的经济鱼类。",
        "habitat": "淡水，生活于水域中上层",
        "diet": "滤食性鱼类，以浮游植物为主食",
        "temperature": "适宜水温15-30°C，最适生长温度23-28°C",
        "diseases": ["细菌性败血症", "车轮虫病", "指环虫病"],
        "farming_tips": "常与其他鱼类混养，起到净化水质的作用"
    },
    "bighead_carp": {
        "name_cn": "鳙鱼",
        "name_en": "Bighead Carp",
        "scientific_name": "Hypophthalmichthys nobilis",
        "description": "鳙鱼又称花鲢、胖头鱼，头部特别大，约占体长的1/3。",
        "habitat": "淡水，栖息于水域中上层",
        "diet": "滤食性，主要摄食浮游动物",
        "temperature": "适宜水温18-30°C，最适生长温度25-30°C",
        "diseases": ["细菌性败血症", "小瓜虫病", "锚头鳋病"],
        "farming_tips": "头大肉嫩，适合做剁椒鱼头等菜品，市场需求大"
    },
    "black_carp": {
        "name_cn": "青鱼",
        "name_en": "Black Carp",
        "scientific_name": "Mylopharyngodon piceus",
        "description": "青鱼是四大家鱼中体型最大的，体色青黑，肉质鲜美。",
        "habitat": "淡水，多栖息于水域底层",
        "diet": "主要以螺蛳、蚌、蚬等软体动物为食",
        "temperature": "适宜水温15-30°C，最适生长温度22-28°C",
        "diseases": ["肠炎病", "烂鳃病", "赤皮病"],
        "farming_tips": "生长较慢但肉质好，适合高端市场养殖"
    },
    "crucian_carp": {
        "name_cn": "鲫鱼",
        "name_en": "Crucian Carp",
        "scientific_name": "Carassius auratus",
        "description": "鲫鱼体型较小，侧扁，背部隆起，是最常见的淡水鱼之一。",
        "habitat": "淡水，适应性极强，各种水域均可生存",
        "diet": "杂食性，食性广泛，包括藻类、水草、小型无脊椎动物",
        "temperature": "适宜水温15-30°C，耐低温能力强",
        "diseases": ["孢子虫病", "竖鳞病", "水霉病"],
        "farming_tips": "繁殖力强，生长快，是稻田养鱼的理想品种"
    }
}

class FishDetector:
    """鱼类识别器"""
    
    def __init__(self):
        self.model = None
        self.fish_classes = list(FISH_DATABASE.keys())
    
    def load_model(self):
        """
        加载YOLO模型
        Demo阶段使用模拟识别，生产环境需要训练专用模型
        """
        try:
            pass
        except Exception as e:
            print(f"模型加载跳过（Demo模式）: {e}")
    
    def detect(self, image_bytes: bytes) -> dict:
        """
        识别图片中的鱼类
        
        Args:
            image_bytes: 图片二进制数据
            
        Returns:
            识别结果字典
        """
        try:
            img = Image.open(io.BytesIO(image_bytes))
            width, height = img.size
            
            fish_id = random.choice(self.fish_classes)
            confidence = random.uniform(0.75, 0.98)
            
            fish_info = FISH_DATABASE[fish_id]
            
            top3_results = []
            remaining_classes = [c for c in self.fish_classes if c != fish_id]
            random.shuffle(remaining_classes)
            
            top3_results.append({
                "fish_id": fish_id,
                "name_cn": fish_info["name_cn"],
                "name_en": fish_info["name_en"],
                "confidence": round(confidence, 4)
            })
            
            remaining_conf = 1 - confidence
            for i, other_fish in enumerate(remaining_classes[:2]):
                other_conf = remaining_conf * (0.6 if i == 0 else 0.4)
                top3_results.append({
                    "fish_id": other_fish,
                    "name_cn": FISH_DATABASE[other_fish]["name_cn"],
                    "name_en": FISH_DATABASE[other_fish]["name_en"],
                    "confidence": round(other_conf, 4)
                })
            
            return {
                "success": True,
                "top1": top3_results[0],
                "top3": top3_results,
                "fish_details": fish_info,
                "image_info": {
                    "width": width,
                    "height": height
                },
                "detection_mode": "demo"
            }
            
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "message": "图片识别失败，请检查图片格式是否正确"
            }
    
    def get_fish_info(self, fish_id: str) -> Optional[dict]:
        """获取鱼类详细信息"""
        return FISH_DATABASE.get(fish_id)
    
    def get_all_fish(self) -> dict:
        """获取所有鱼类信息"""
        return FISH_DATABASE


fish_detector = FishDetector()
