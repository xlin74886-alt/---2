/**
 * 轴承故障预测模型数据
 * 由 xgboost_model.json, scaler_params.json, model_meta.json 转换而来
 * 解决WebView中无法fetch本地JSON文件的问题
 */

// 模型元信息
window.BEARING_MODEL_META = {
  "num_class": 6,
  "num_features": 21,
  "num_trees": 1200,
  "fault_names": [
    "正常",
    "齿面磨损",
    "齿面点蚀",
    "齿轮断裂",
    "润滑不良",
    "轴承故障"
  ],
  "feature_names": [
    "wind_speed",
    "rpm",
    "active_power",
    "ambient_temp",
    "humidity",
    "gearbox_oil_temp",
    "gearbox_vibration",
    "mesh_vibration",
    "gearbox_bearing_vibration",
    "mesh_sound_freq",
    "gearbox_pressure",
    "filter_pressure_diff",
    "oil_level",
    "bearing_temp",
    "bearing_vibration_displacement",
    "bearing_vibration_velocity",
    "bearing_sound_level",
    "radial_vibration",
    "axial_vibration",
    "efficiency",
    "generator_vibration"
  ]
};

// 标准化参数
window.BEARING_SCALER_PARAMS = {
  "mean": [
    10.014653213751549,
    1566.3642228075025,
    1143.5334485632181,
    20.02040048342784,
    55.060533361775484,
    61.29818896413206,
    2.729888021465187,
    0.9645701826599463,
    1.9969238653136414,
    6.5311091891548525,
    3.427733827382509,
    0.17289324454657481,
    95.71200010360722,
    55.46983971979193,
    31.88224738282895,
    4.094545248616959,
    91.78129156696949,
    2.2379992007857585,
    1.4306238204356942,
    0.932543901926215,
    1.6976407125752444
  ],
  "scale": [
    4.402483090966983,
    245.10693641768057,
    705.7795998920712,
    9.842893693123987,
    14.751444222858131,
    10.17327258632802,
    1.1482336893958867,
    0.2976792746757952,
    0.6534487530244835,
    1.573418979936234,
    0.34897129421556855,
    0.05441420259970902,
    2.517464908770204,
    11.759425133268993,
    6.828058159760819,
    0.9988314535066396,
    5.524860437530511,
    0.6680116820834012,
    0.3742424641372259,
    0.019503694657890595,
    0.37353303563263324
  ],
  "feature_names": [
    "wind_speed",
    "rpm",
    "active_power",
    "ambient_temp",
    "humidity",
    "gearbox_oil_temp",
    "gearbox_vibration",
    "mesh_vibration",
    "gearbox_bearing_vibration",
    "mesh_sound_freq",
    "gearbox_pressure",
    "filter_pressure_diff",
    "oil_level",
    "bearing_temp",
    "bearing_vibration_displacement",
    "bearing_vibration_velocity",
    "bearing_sound_level",
    "radial_vibration",
    "axial_vibration",
    "efficiency",
    "generator_vibration"
  ]
};

console.log('📦 轴承故障模型数据已加载（元信息 + 标准化参数）');
console.log('⏳ XGBoost模型将从 xgboost-model-data.js 加载...');
