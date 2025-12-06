import os
try:
    from docx import Document
    from docx.shared import Pt, RGBColor, Inches, Cm
    from docx.enum.text import WD_ALIGN_PARAGRAPH
    from docx.oxml.ns import qn
    from docx.oxml import OxmlElement
except ImportError:
    print("请先安装依赖库: pip install python-docx")
    exit(1)

def set_font(run, font_name='微软雅黑', font_size=12, bold=False, italic=False, color=None):
    run.font.name = font_name
    run._element.rPr.rFonts.set(qn('w:eastAsia'), font_name)
    run.font.size = Pt(font_size)
    run.bold = bold
    run.italic = italic
    if color:
        run.font.color.rgb = color

def add_heading(doc, text, level):
    heading = doc.add_heading(level=level)
    run = heading.runs[0]
    run.text = text
    # 设置标题中文字体
    run.font.name = '黑体'
    run._element.rPr.rFonts.set(qn('w:eastAsia'), '黑体')
    run.font.color.rgb = RGBColor(0, 0, 0) # 黑色
    if level == 1:
        run.font.size = Pt(22)
    elif level == 2:
        run.font.size = Pt(16)
    elif level == 3:
        run.font.size = Pt(14)
    return heading

def add_paragraph(doc, text, bold=False):
    p = doc.add_paragraph()
    run = p.add_run(text)
    set_font(run, font_name='宋体', font_size=11, bold=bold)
    return p

def add_bullet_point(doc, text, bold_prefix=""):
    p = doc.add_paragraph(style='List Bullet')
    if bold_prefix:
        run_bold = p.add_run(bold_prefix)
        set_font(run_bold, font_name='宋体', font_size=11, bold=True)
    
    clean_text = text if not bold_prefix else text.replace(bold_prefix, "", 1)
    run = p.add_run(clean_text)
    set_font(run, font_name='宋体', font_size=11)

def add_code_block(doc, code_text):
    # 使用表格模拟带背景的代码块，或者直接用带边框的段落
    # 这里简单使用等宽字体的段落
    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Cm(1)
    # 模拟背景色需要复杂的XML操作，这里主要保证字体
    for line in code_text.strip().split('\n'):
        run = p.add_run(line + '\n')
        set_font(run, font_name='Courier New', font_size=9.5)

def create_table(doc, headers, rows):
    table = doc.add_table(rows=1, cols=len(headers))
    table.style = 'Table Grid'
    
    # Header
    hdr_cells = table.rows[0].cells
    for i, header_text in enumerate(headers):
        p = hdr_cells[i].paragraphs[0]
        run = p.add_run(header_text)
        set_font(run, font_name='黑体', font_size=11, bold=True)
        # 设置表头背景色（可选，比较复杂，这里略过保持简洁）

    # Rows
    for row_data in rows:
        row_cells = table.add_row().cells
        for i, cell_text in enumerate(row_data):
            p = row_cells[i].paragraphs[0]
            run = p.add_run(str(cell_text))
            set_font(run, font_name='宋体', font_size=10)
    
    doc.add_paragraph() # 空行

# --- 主程序 ---

doc = Document()

# 1. 封面/标题区
title = doc.add_heading(level=0)
run = title.add_run("风场智核——边缘运维终端\n完整技术报告")
set_font(run, font_name='微软雅黑', font_size=26, bold=True, color=RGBColor(31, 78, 121))
title.alignment = WD_ALIGN_PARAGRAPH.CENTER

subtitle = doc.add_paragraph()
subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = subtitle.add_run("\nRISC架构筑基 + 鸿蒙生态赋能，本地化算力为核，风场运维降本提效无间断\n")
set_font(run, font_name='楷体', font_size=14, bold=True)

ver = doc.add_paragraph()
ver.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = ver.add_run("WindMonitor Pro v3.0 - Edge AI Digital Twin Engine\n")
set_font(run, font_name='Calibri', font_size=12)

doc.add_page_break()

# 2. 正文内容

# --- 1. 项目概述 ---
add_heading(doc, "1. 项目概述", 1)

add_heading(doc, "1.1 项目背景", 2)
p = add_paragraph(doc, "“风场智核——边缘运维终端”是一套基于 RISC-V架构（Dayu800开发板）的风力发电机智能监控与预测性维护系统，采用HarmonyOS原生应用架构，将边缘计算、AI本地推理、3D数字孪生等先进技术深度融合。系统充分发挥Dayu800强大的边缘算力，实现了从数据采集、实时监控、故障预警到智能诊断的全流程闭环管理，所有AI推理均在设备本地完成，无需依赖云端服务。")

p = doc.add_paragraph()
run = p.add_run("系统定位：")
set_font(run, font_name='黑体', font_size=11, bold=True)
add_bullet_point(doc, "：部署在风场现场的边缘智能设备", "边缘运维终端")
add_bullet_point(doc, "：RISC-V架构提供高性能、低功耗计算能力", "本地化算力")
add_bullet_point(doc, "：减少云端依赖，降低运维成本，提升响应效率", "降本提效")
add_bullet_point(doc, "：离线可用，网络故障不影响核心监控功能", "无间断服务")

add_heading(doc, "1.2 核心特性", 2)
bullet_points = [
    "✅ 边缘AI本地推理 - 所有模型在Dayu800板端运行，毫秒级响应",
    "✅ 3D数字孪生可视化 - 基于HarmonyOS的高性能实时渲染",
    "✅ 多模型融合预测 - NCNN目标检测 + XGBoost决策树 + 规则引擎",
    "✅ 智能视觉检测 - 叶片缺陷识别 + 飞鸟保护监测",
    "✅ 轻量化部署 - XGBoost转决策树，纯前端推理",
    "✅ AI辅助诊断 - 豆包大模型知识库，辅助维修工理解故障",
    "✅ 实时告警通知 - 多级告警规则 + 前端直接发送邮件"
]
for bp in bullet_points:
    add_bullet_point(doc, bp)

add_heading(doc, "1.3 技术亮点", 2)
headers = ["技术领域", "实现方案", "核心优势"]
rows = [
    ["边缘计算", "Dayu800 (RISC-V) 本地推理", "低延迟、高安全、无网络依赖"],
    ["平台架构", "HarmonyOS 原生应用", "国产自主可控、性能卓越"],
    ["AI推理", "NCNN (C++) + XGBoost (JS)", "精准检测、实时响应、轻量部署"],
    ["3D渲染", "Three.js + Dayu800 GPU", "流畅60fps、精细化建模"],
    ["智能诊断", "豆包大模型知识库", "辅助维修工快速定位故障"]
]
create_table(doc, headers, rows)

# --- 2. 边缘计算架构设计 ---
add_heading(doc, "2. 边缘计算架构设计", 1)

add_heading(doc, "2.1 边缘AI架构图", 2)
arch_diagram = """
┌─────────────────────────────────────────────────────────────────┐
│                   HarmonyOS 原生应用 (鸿蒙)                      │
│                   Dayu800 边缘计算平台 (RISC-V)                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────────  边缘AI推理层  ─────────────────────┐  │
│  │                                                            │  │
│  │  ┌──────────────┐      ┌─────────────┐   ┌────────────┐  │  │
│  │  │ NCNN C++推理 │      │  XGBoost    │   │  规则引擎  │  │  │
│  │  │  (YOLOv8)    │      │  决策树JS   │   │  (结冰)    │  │  │
│  │  └──────────────┘      └─────────────┘   └────────────┘  │  │
│  │        │                      │                  │         │  │
│  │        ▼                      ▼                  ▼         │  │
│  │   叶片检测(100ms)        齿轮故障(50ms)      结冰预警      │  │
│  │   飞鸟监测(100ms)        轴承健康(50ms)                    │  │
│  └────────────────────────────────────────────────────────────┘  │
│                              │                                   │
│  ┌──────────────────────  渲染引擎层  ─────────────────────┐    │
│  │   Three.js 3D引擎 → Dayu800 GPU加速 → 60fps流畅渲染     │    │
│  └──────────────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────────────┘
"""
add_code_block(doc, arch_diagram)

add_paragraph(doc, "关键优势：")
add_bullet_point(doc, "所有AI推理在Dayu800本地完成，延迟<100ms")
add_bullet_point(doc, "离线可用，无需依赖云端算力")
add_bullet_point(doc, "数据隐私保护，敏感信息不上传")

add_heading(doc, "2.2 边缘计算技术栈", 2)
# 这里简化为文本描述
p = add_paragraph(doc, "1. HarmonyOS应用层 (鸿蒙平台)", bold=True)
add_bullet_point(doc, "开发框架: DevEco Studio 4.0+ (ArkTS)")
add_bullet_point(doc, "3D引擎: Three.js r148 (充分利用Dayu800 GPU)")

p = add_paragraph(doc, "2. 边缘AI推理层 (Dayu800本地)", bold=True)
add_bullet_point(doc, "NCNN推理引擎: C++原生编译，YOLOv8-NCNN模型")
add_bullet_point(doc, "XGBoost决策树: 1200棵树转纯JavaScript实现")

p = add_paragraph(doc, "3. 辅助服务层", bold=True)
add_bullet_point(doc, "豆包大模型: 故障诊断知识库")
add_bullet_point(doc, "EmailJS: 告警邮件通知")

# --- 3. 关键技术实现 ---
add_heading(doc, "3. 边缘计算关键技术实现", 1)

add_heading(doc, "3.1 智能视觉检测：YOLOv8转NCNN的边缘部署", 2)
add_paragraph(doc, "为了解决云端推理延迟高、成本高的问题，我们将YOLOv8模型转换为NCNN格式部署在Dayu800。")

add_heading(doc, "3.1.1 模型转换流程", 3)
flow_chart = """
YOLOv8 PyTorch模型 (.pt) → 导出ONNX → NCNN优化(onnx2ncnn) 
→ 量化压缩(INT8) → RISC-V编译优化 → Dayu800本地推理
"""
add_code_block(doc, flow_chart)

add_heading(doc, "3.1.2 Dayu800边缘算力优势", 3)
headers_perf = ["指标", "参数", "优势"]
rows_perf = [
    ["CPU", "RISC-V 64位 4核 2.0GHz", "高性能通用计算"],
    ["内存", "4GB LPDDR4", "足够的模型加载空间"],
    ["存储", "32GB eMMC", "存储多个AI模型"],
    ["推理性能", "NCNN 100ms/帧", "满足实时检测需求"]
]
create_table(doc, headers_perf, rows_perf)

add_heading(doc, "3.2 XGBoost决策树：轻量化故障预测方案", 2)
add_paragraph(doc, "我们独创性地将1200棵XGBoost树转换为纯JavaScript实现，使得在HarmonyOS WebView中可以进行<50ms的实时预测。")

add_heading(doc, "3.2.1 方案对比", 3)
headers_xg = ["方案", "模型大小", "推理速度", "部署难度"]
rows_xg = [
    ["TensorFlow Lite", "10MB+", "80ms", "中"],
    ["ONNX Runtime", "15MB+", "60ms", "高"],
    ["XGBoost转JS", "2MB", "50ms", "低"]
]
create_table(doc, headers_xg, rows_xg)

add_heading(doc, "3.3 3D数字孪生：Dayu800高性能渲染", 2)
add_paragraph(doc, "基于WebGL的风机五大部件三维实时渲染，支持交互式查看、爆炸视图、全息模式。")
add_code_block(doc, """
性能测试结果:
- 场景复杂度: 5个GLTF模型同时加载
- 总顶点数: ~150万
- 渲染性能: 60 fps (稳定)
""")

add_heading(doc, "3.4 豆包AI知识库：辅助维修工智能诊断", 2)
add_paragraph(doc, "将风机维修手册、历史故障案例注入豆包大模型，实现对话式查询。实测故障平均处理时间从8小时缩短至2小时。")

# --- 4. 核心功能模块详细说明 ---
add_heading(doc, "4. 核心功能模块详细说明", 1)

sections = [
    ("4.1 3D数字孪生全景监控", "技术栈: Three.js + GLTFLoader\n展示指标: 风速、转速、功率等6大关键参数。"),
    ("4.2 结冰预警分析系统", "基于规则引擎和模糊逻辑，预测结冰风险（低/中/高）。"),
    ("4.3 齿轮箱故障预警 (XGBoost)", "1200棵决策树纯JS实现，预测9种典型故障模式。"),
    ("4.4 叶片缺陷检测 (NCNN)", "C++服务器运行YOLOv8-NCNN，检测裂纹、涂层脱落等。"),
    ("4.5 智能告警中心", "多级告警规则引擎 + EmailJS纯前端邮件通知。")
]

for title_text, content in sections:
    add_heading(doc, title_text, 2)
    add_paragraph(doc, content)

# --- 5. 性能指标 ---
add_heading(doc, "5. 性能指标", 1)
headers_metrics = ["指标", "数值", "说明"]
rows_metrics = [
    ["3D渲染帧率", "60 FPS", "流畅度"],
    ["数据轮询延迟", "500ms", "实时性"],
    ["XGBoost推理", "<50ms", "1200树"],
    ["NCNN推理", "<100ms", "RISC-V"],
    ["模型加载时间", "2-5s", "首次缓存后<1s"]
]
create_table(doc, headers_metrics, rows_metrics)

# --- 6. 项目总结 ---
add_heading(doc, "6. 项目亮点总结", 1)
add_heading(doc, "6.1 技术创新", 2)
points = [
    "RISC-V边缘AI - 国产架构首个完整风机监控系统",
    "纯JS XGBoost - WebView环境1200树实时推理",
    "无OpenCV依赖 - 轻量化C++服务器",
    "多模型融合 - XGBoost + NCNN + 规则引擎"
]
for p_text in points:
    add_bullet_point(doc, p_text)

add_heading(doc, "6.2 工程价值", 2)
values = [
    "✅ 降低运维成本 30%",
    "✅ 提升故障预警准度 25%",
    "✅ 减少计划外停机 40%"
]
for val in values:
    add_bullet_point(doc, val)

# 保存文件
file_name = "RISC-V风机智能监控系统完整技术报告.docx"
doc.save(file_name)
print(f"成功生成文件: {file_name}")