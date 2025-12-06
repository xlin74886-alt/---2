/**
 * XGBoost 结冰预测模型 - 纯 JavaScript 实现
 * 自动生成，无需任何依赖
 * 
 * 使用方法:
 *   const result = predictIcing(scadaData);
 *   // result.probability: 结冰概率 (0-1)
 *   // result.isIcing: 是否结冰 (true/false)
 */

// 特征列表（输入数据必须包含这些字段）
const FEATURES = [
  "temperature",
  "humidity",
  "wind_speed",
  "wind_direction",
  "power_output",
  "generator_rpm",
  "blade_angle",
  "nacelle_temperature",
  "generator_temperature",
  "gearbox_temperature",
  "main_bearing_temp",
  "converter_temp",
  "hydraulic_oil_temp",
  "phase_current",
  "grid_voltage",
  "power_factor",
  "yaw_error",
  "vibration_x",
  "vibration_y",
  "vibration_z",
  "hour",
  "day_of_week",
  "month",
  "season",
  "temp_humidity_interaction",
  "temp_humidity_ratio",
  "power_efficiency",
  "total_vibration",
  "temp_difference"
];

// Sigmoid 函数
function sigmoid(x) {
    return 1.0 / (1.0 + Math.exp(-x));
}

// 决策树 0
function tree_0(f) {
    if (f[1] < 75.0) {
        return -0.19980161;
    } else {
        if (f[5] < 1218.49) {
            if (f[26] < 1.0658805) {
                return 0.19971392;
            } else {
                if (f[2] < 3.15) {
                    return 0.18472728;
                } else {
                    return -0.15058824;
                }
            }
        } else {
            return -0.19023256;
        }
    }
}

// 决策树 1
function tree_1(f) {
    if (f[1] < 75.0) {
        if (f[1] < 75.0) {
            return -0.18170635;
        } else {
            if (f[5] < 1187.61) {
                return 0.15242578;
            } else {
                return -0.16847341;
            }
        }
    } else {
        if (f[5] < 1218.49) {
            return 0.18125413;
        } else {
            return -0.1632518;
        }
    }
}

// 决策树 2
function tree_2(f) {
    if (f[1] < 75.0) {
        return -0.16810967;
    } else {
        if (f[18] < 2.0) {
            return -0.16371433;
        } else {
            if (f[4] < 835.41) {
                if (f[26] < 1.2312936) {
                    return 0.1682203;
                } else {
                    if (f[1] < 79.48) {
                        return -0.037577555;
                    } else {
                        return 0.14650814;
                    }
                }
            } else {
                return -0.14541186;
            }
        }
    }
}

// 决策树 3
function tree_3(f) {
    if (f[1] < 75.0) {
        if (f[15] < 0.831) {
            return 0.14049903;
        } else {
            if (f[1] < 75.0) {
                return -0.15754785;
            } else {
                if (f[5] < 1170.84) {
                    return 0.079422206;
                } else {
                    return -0.14709574;
                }
            }
        }
    } else {
        if (f[5] < 1236.71) {
            if (f[6] < 1.56) {
                if (f[1] < 80.99) {
                    return 0.022040885;
                } else {
                    return 0.13559763;
                }
            } else {
                return 0.15757297;
            }
        } else {
            return -0.14272195;
        }
    }
}

// 决策树 4
function tree_4(f) {
    if (f[1] < 75.0) {
        return -0.14913397;
    } else {
        if (f[18] < 2.0) {
            return -0.14587545;
        } else {
            if (f[17] < 1.79) {
                return -0.13183257;
            } else {
                if (f[28] < 38.46) {
                    return 0.1491579;
                } else {
                    return -0.026130829;
                }
            }
        }
    }
}

// 决策树 5
function tree_5(f) {
    if (f[1] < 75.0) {
        if (f[15] < 0.844) {
            return 0.12622958;
        } else {
            return -0.14196981;
        }
    } else {
        if (f[5] < 1218.49) {
            if (f[6] < 1.35) {
                return 0.055687036;
            } else {
                return 0.14219745;
            }
        } else {
            return -0.13110127;
        }
    }
}

// 决策树 6
function tree_6(f) {
    if (f[1] < 75.0) {
        return -0.13667588;
    } else {
        if (f[5] < 1218.49) {
            if (f[6] < 1.56) {
                if (f[1] < 78.81) {
                    return -0.13110882;
                } else {
                    return 0.12253594;
                }
            } else {
                return 0.13672833;
            }
        } else {
            return -0.13168731;
        }
    }
}

// 决策树 7
function tree_7(f) {
    if (f[1] < 75.0) {
        if (f[15] < 0.85) {
            return 0.117436446;
        } else {
            if (f[27] < 8.043687) {
                return -0.13158976;
            } else {
                return -0.0307338;
            }
        }
    } else {
        if (f[5] < 1218.49) {
            if (f[6] < 1.35) {
                return 0.054118812;
            } else {
                return 0.13191405;
            }
        } else {
            return -0.11926786;
        }
    }
}

// 决策树 8
function tree_8(f) {
    if (f[1] < 75.0) {
        if (f[15] < 0.844) {
            return 0.11094981;
        } else {
            if (f[16] < -10.87) {
                if (f[6] < 30.8) {
                    return -0.11064134;
                } else {
                    return -0.0026511839;
                }
            } else {
                return -0.12804459;
            }
        }
    } else {
        if (f[5] < 1236.71) {
            return 0.12765498;
        } else {
            return -0.11434151;
        }
    }
}

// 决策树 9
function tree_9(f) {
    if (f[1] < 75.0) {
        if (f[15] < 0.85) {
            return 0.10882374;
        } else {
            if (f[16] < -10.87) {
                if (f[18] < 2.0) {
                    return -0.10769667;
                } else {
                    return -0.0029634212;
                }
            } else {
                return -0.124657094;
            }
        }
    } else {
        if (f[19] < 1.96) {
            return -0.11643533;
        } else {
            if (f[6] < 1.29) {
                return 0.041765735;
            } else {
                if (f[4] < 835.41) {
                    return 0.124588646;
                } else {
                    return 0.055161584;
                }
            }
        }
    }
}

// 决策树 10
function tree_10(f) {
    if (f[1] < 75.0) {
        if (f[15] < 0.85) {
            return 0.10757526;
        } else {
            if (f[1] < 75.0) {
                return -0.12170891;
            } else {
                if (f[2] < 11.76) {
                    return -0.10606249;
                } else {
                    return -0.00036931533;
                }
            }
        }
    } else {
        if (f[5] < 1236.71) {
            if (f[6] < 1.56) {
                if (f[2] < 5.13) {
                    return -0.022193018;
                } else {
                    return 0.10593963;
                }
            } else {
                return 0.12173152;
            }
        } else {
            return -0.10569066;
        }
    }
}

// 决策树 11
function tree_11(f) {
    if (f[1] < 75.0) {
        return -0.11918074;
    } else {
        if (f[5] < 1218.49) {
            if (f[6] < 1.56) {
                if (f[8] < 0.0) {
                    return 0.10695034;
                } else {
                    return -0.06795722;
                }
            } else {
                return 0.119274475;
            }
        } else {
            return -0.11461085;
        }
    }
}

// 决策树 12
function tree_12(f) {
    if (f[1] < 75.0) {
        return -0.116986625;
    } else {
        if (f[5] < 1218.49) {
            if (f[6] < 1.35) {
                return 0.026954947;
            } else {
                return 0.11705748;
            }
        } else {
            return -0.110038854;
        }
    }
}

// 决策树 13
function tree_13(f) {
    if (f[1] < 75.0) {
        return -0.115068674;
    } else {
        if (f[5] < 1218.49) {
            if (f[18] < 2.0) {
                if (f[1] < 77.37) {
                    return -0.040223535;
                } else {
                    return 0.085899815;
                }
            } else {
                if (f[7] < 32.27) {
                    return 0.11530125;
                } else {
                    return 0.042582557;
                }
            }
        } else {
            return -0.10854328;
        }
    }
}

// 决策树 14
function tree_14(f) {
    if (f[1] < 75.0) {
        if (f[15] < 0.831) {
            return 0.09001128;
        } else {
            if (f[16] < -10.87) {
                if (f[5] < 1537.02) {
                    return -0.0118600195;
                } else {
                    return -0.08750812;
                }
            } else {
                return -0.11343565;
            }
        }
    } else {
        if (f[5] < 1236.71) {
            if (f[6] < 1.29) {
                return 0.04106622;
            } else {
                return 0.113413155;
            }
        } else {
            return -0.09082491;
        }
    }
}

// 决策树 15
function tree_15(f) {
    if (f[1] < 75.0) {
        return -0.111913316;
    } else {
        if (f[17] < 1.96) {
            return -0.11799375;
        } else {
            if (f[18] < 2.0) {
                return -0.09541669;
            } else {
                if (f[4] < 835.41) {
                    return 0.112130515;
                } else {
                    return 0.04189505;
                }
            }
        }
    }
}

// 决策树 16
function tree_16(f) {
    if (f[1] < 75.0) {
        return -0.11059355;
    } else {
        if (f[5] < 1218.49) {
            if (f[6] < 1.56) {
                return -0.030524448;
            } else {
                return 0.110839844;
            }
        } else {
            return -0.10114532;
        }
    }
}

// 决策树 17
function tree_17(f) {
    if (f[1] < 75.0) {
        return -0.1094211;
    } else {
        if (f[17] < 1.96) {
            return -0.112307966;
        } else {
            if (f[18] < 2.0) {
                return -0.09661493;
            } else {
                if (f[28] < 32.5) {
                    return 0.10951121;
                } else {
                    return 0.036048;
                }
            }
        }
    }
}

// 决策树 18
function tree_18(f) {
    if (f[1] < 75.0) {
        return -0.10838448;
    } else {
        if (f[5] < 1218.49) {
            if (f[6] < 1.56) {
                return -0.007883789;
            } else {
                return 0.108600475;
            }
        } else {
            return -0.09655252;
        }
    }
}

// 决策树 19
function tree_19(f) {
    if (f[1] < 75.0) {
        return -0.107452504;
    } else {
        if (f[18] < 2.0) {
            return -0.10418695;
        } else {
            if (f[4] < 835.41) {
                if (f[17] < 2.0) {
                    return 0.049609568;
                } else {
                    return 0.10745019;
                }
            } else {
                return -0.030832553;
            }
        }
    }
}

// 决策树 20
function tree_20(f) {
    if (f[1] < 75.0) {
        return -0.106611006;
    } else {
        if (f[5] < 1236.71) {
            if (f[26] < 1.1381336) {
                return 0.106621705;
            } else {
                return -0.01842838;
            }
        } else {
            return -0.09427918;
        }
    }
}

// 决策树 21
function tree_21(f) {
    if (f[1] < 75.0) {
        return -0.105852835;
    } else {
        if (f[17] < 1.96) {
            return -0.11087576;
        } else {
            if (f[26] < 1.1449487) {
                return 0.10539781;
            } else {
                return 0.0062004393;
            }
        }
    }
}

// 决策树 22
function tree_22(f) {
    if (f[1] < 75.0) {
        return -0.10517589;
    } else {
        if (f[5] < 1218.49) {
            if (f[6] < 1.56) {
                if (f[20] < 11.0) {
                    return -0.011842786;
                } else {
                    return 0.031389292;
                }
            } else {
                return 0.10536957;
            }
        } else {
            return -0.092024945;
        }
    }
}

// 决策树 23
function tree_23(f) {
    if (f[1] < 75.0) {
        if (f[1] < 75.0) {
            return -0.104562424;
        } else {
            return -0.0029239617;
        }
    } else {
        if (f[5] < 1201.15) {
            if (f[26] < 1.0658805) {
                return 0.10432104;
            } else {
                return 0.018143548;
            }
        } else {
            return -0.07022273;
        }
    }
}

// 决策树 24
function tree_24(f) {
    if (f[1] < 75.0) {
        return -0.103993535;
    } else {
        if (f[18] < 2.0) {
            return -0.100820854;
        } else {
            if (f[7] < 32.79) {
                return 0.10367532;
            } else {
                return -0.023640968;
            }
        }
    }
}

// 决策树 25
function tree_25(f) {
    if (f[1] < 75.0) {
        if (f[1] < 75.0) {
            return -0.10347705;
        } else {
            return -0.01427898;
        }
    } else {
        if (f[26] < 0.85087454) {
            return 0.10254847;
        } else {
            if (f[9] < 0.0) {
                return 0.08057064;
            } else {
                return -0.098371305;
            }
        }
    }
}

// 决策树 26
function tree_26(f) {
    if (f[1] < 75.0) {
        return -0.10299479;
    } else {
        if (f[5] < 1201.15) {
            if (f[6] < 1.56) {
                return 0.006108904;
            } else {
                return 0.10323032;
            }
        } else {
            return -0.08353456;
        }
    }
}

// 决策树 27
function tree_27(f) {
    if (f[1] < 75.0) {
        return -0.10257198;
    } else {
        if (f[17] < 1.96) {
            return -0.10455295;
        } else {
            if (f[18] < 2.0) {
                return -0.014184746;
            } else {
                if (f[7] < 30.23) {
                    return 0.102634154;
                } else {
                    return 0.043880094;
                }
            }
        }
    }
}

// 决策树 28
function tree_28(f) {
    if (f[1] < 75.0) {
        return -0.102150194;
    } else {
        if (f[17] < 1.93) {
            return -0.103371195;
        } else {
            if (f[26] < 1.1449487) {
                return 0.1020808;
            } else {
                return -0.0038184852;
            }
        }
    }
}

// 决策树 29
function tree_29(f) {
    if (f[1] < 75.0) {
        if (f[1] < 75.0) {
            return -0.10176659;
        } else {
            return -0.027085245;
        }
    } else {
        if (f[26] < 0.7878571) {
            return 0.10101246;
        } else {
            if (f[5] < 859.59) {
                return 0.081515;
            } else {
                return -0.11214346;
            }
        }
    }
}

// 决策树 30
function tree_30(f) {
    if (f[1] < 75.0) {
        if (f[15] < 0.853) {
            return 0.0064319684;
        } else {
            return -0.10155141;
        }
    } else {
        if (f[18] < 2.0) {
            return -0.026315112;
        } else {
            if (f[26] < 1.1449487) {
                return 0.10123625;
            } else {
                return 0.023008555;
            }
        }
    }
}

// 决策树 31
function tree_31(f) {
    if (f[5] < 1201.15) {
        if (f[6] < 1.93) {
            if (f[26] < 0.8685594) {
                return 0.023496086;
            } else {
                return -0.09559973;
            }
        } else {
            return 0.1007115;
        }
    } else {
        return -0.100982;
    }
}

// 决策树 32
function tree_32(f) {
    if (f[1] < 75.0) {
        if (f[1] < 75.0) {
            return -0.10071726;
        } else {
            return -0.0025745712;
        }
    } else {
        if (f[26] < 1.0658805) {
            return 0.09901043;
        } else {
            return -0.022767661;
        }
    }
}

// 决策树 33
function tree_33(f) {
    if (f[1] < 75.0) {
        return -0.10041118;
    } else {
        if (f[5] < 1201.15) {
            if (f[26] < 1.1278515) {
                return 0.10073364;
            } else {
                return 0.0047112475;
            }
        } else {
            return -0.073197454;
        }
    }
}

// 决策树 34
function tree_34(f) {
    if (f[1] < 75.0) {
        return -0.10005671;
    } else {
        if (f[5] < 1201.15) {
            if (f[6] < 2.03) {
                return -0.012471809;
            } else {
                return 0.10042622;
            }
        } else {
            return -0.07612192;
        }
    }
}

// 决策树 35
function tree_35(f) {
    if (f[1] < 75.0) {
        if (f[1] < 75.0) {
            return -0.09978487;
        } else {
            return -0.014208977;
        }
    } else {
        if (f[26] < 0.7878571) {
            return 0.09876532;
        } else {
            return -0.01053189;
        }
    }
}

// 决策树 36
function tree_36(f) {
    if (f[1] < 75.0) {
        if (f[1] < 75.0) {
            return -0.099448636;
        } else {
            return -0.00562565;
        }
    } else {
        if (f[26] < 1.0658805) {
            return 0.09825392;
        } else {
            return 0.0005647141;
        }
    }
}

// 决策树 37
function tree_37(f) {
    if (f[5] < 1201.15) {
        if (f[6] < 1.93) {
            if (f[26] < 1.1149528) {
                return -0.024504317;
            } else {
                return -0.08986675;
            }
        } else {
            return 0.098501705;
        }
    } else {
        return -0.09959141;
    }
}

// 决策树 38
function tree_38(f) {
    if (f[1] < 75.0) {
        if (f[15] < 0.853) {
            return -0.0;
        } else {
            return -0.09899073;
        }
    } else {
        if (f[6] < 1.85) {
            return -0.036918953;
        } else {
            if (f[28] < 30.68) {
                return 0.09888175;
            } else {
                return 0.01388489;
            }
        }
    }
}

// 决策树 39
function tree_39(f) {
    if (f[5] < 1201.15) {
        if (f[6] < 1.85) {
            if (f[2] < 4.67) {
                return -0.094800316;
            } else {
                return 0.0063467915;
            }
        } else {
            return 0.09688797;
        }
    } else {
        return -0.098478265;
    }
}

// 决策树 40
function tree_40(f) {
    if (f[5] < 1201.15) {
        if (f[6] < 2.03) {
            if (f[26] < 1.1039286) {
                return -0.008193319;
            } else {
                return -0.086822525;
            }
        } else {
            return 0.09822488;
        }
    } else {
        return -0.09873789;
    }
}

// 决策树 41
function tree_41(f) {
    if (f[1] < 75.34) {
        if (f[1] < 75.0) {
            return -0.09783727;
        } else {
            if (f[26] < 0.58348286) {
                return 0.058299273;
            } else {
                return -0.06399551;
            }
        }
    } else {
        if (f[25] < 0.013157895) {
            return 0.09802142;
        } else {
            return 0.018474365;
        }
    }
}

// 决策树 42
function tree_42(f) {
    if (f[5] < 1201.15) {
        if (f[6] < 2.03) {
            if (f[18] < 1.84) {
                return -0.08609521;
            } else {
                return -0.009467008;
            }
        } else {
            return 0.09724846;
        }
    } else {
        return -0.096997015;
    }
}

// 决策树 43
function tree_43(f) {
    if (f[1] < 75.0) {
        return -0.09707685;
    } else {
        if (f[1] < 75.34) {
            if (f[5] < 1112.36) {
                return 0.07016706;
            } else {
                return -0.06623583;
            }
        } else {
            return 0.09715241;
        }
    }
}

// 决策树 44
function tree_44(f) {
    if (f[5] < 1201.15) {
        if (f[6] < 2.39) {
            if (f[22] < 2.0) {
                return -0.006845669;
            } else {
                return -0.087604485;
            }
        } else {
            return 0.09663253;
        }
    } else {
        return -0.0959903;
    }
}

// 决策树 45
function tree_45(f) {
    if (f[1] < 75.34) {
        if (f[5] < 1112.36) {
            if (f[4] < 109.66) {
                return -0.05001169;
            } else {
                return 0.07374284;
            }
        } else {
            return -0.09589782;
        }
    } else {
        return 0.09624188;
    }
}

// 决策树 46
function tree_46(f) {
    if (f[1] < 75.0) {
        return -0.09582522;
    } else {
        if (f[26] < 0.7878571) {
            return 0.092675745;
        } else {
            return -0.0493788;
        }
    }
}

// 决策树 47
function tree_47(f) {
    if (f[5] < 1201.15) {
        if (f[6] < 1.93) {
            return -0.050789233;
        } else {
            return 0.094250835;
        }
    } else {
        return -0.09302271;
    }
}

// 决策树 48
function tree_48(f) {
    if (f[26] < 0.72916913) {
        if (f[4] < 835.41) {
            return 0.094611086;
        } else {
            return -0.07639709;
        }
    } else {
        if (f[4] < 78.49) {
            return -0.03141823;
        } else {
            return -0.09458076;
        }
    }
}

// 决策树 49
function tree_49(f) {
    if (f[1] < 75.0) {
        return -0.09440102;
    } else {
        if (f[26] < 0.9086029) {
            return 0.091223575;
        } else {
            return -0.01701305;
        }
    }
}

// 决策树 50
function tree_50(f) {
    if (f[1] < 75.34) {
        if (f[26] < 0.6324097) {
            return -0.00027330464;
        } else {
            return -0.093533225;
        }
    } else {
        return 0.0938695;
    }
}

// 决策树 51
function tree_51(f) {
    if (f[1] < 75.34) {
        if (f[1] < 75.0) {
            return -0.09314017;
        } else {
            return -0.0054995096;
        }
    } else {
        return 0.09330003;
    }
}

// 决策树 52
function tree_52(f) {
    if (f[1] < 75.34) {
        if (f[5] < 1107.45) {
            return 0.016131703;
        } else {
            return -0.09128153;
        }
    } else {
        return 0.09263034;
    }
}

// 决策树 53
function tree_53(f) {
    if (f[1] < 75.0) {
        return -0.09197209;
    } else {
        if (f[26] < 0.7878571) {
            return 0.089170605;
        } else {
            return -0.020195225;
        }
    }
}

// 决策树 54
function tree_54(f) {
    if (f[1] < 75.34) {
        if (f[5] < 1126.0) {
            return -0.0;
        } else {
            return -0.09022754;
        }
    } else {
        return 0.08193825;
    }
}

// 决策树 55
function tree_55(f) {
    if (f[1] < 75.0) {
        return -0.090404324;
    } else {
        if (f[1] < 75.34) {
            return 0.00020808924;
        } else {
            return 0.09049272;
        }
    }
}

// 决策树 56
function tree_56(f) {
    if (f[5] < 1201.15) {
        if (f[2] < 5.0) {
            return -0.007147486;
        } else {
            return 0.08985745;
        }
    } else {
        return -0.090604804;
    }
}

// 决策树 57
function tree_57(f) {
    if (f[1] < 75.0) {
        return -0.088730596;
    } else {
        if (f[1] < 75.34) {
            return 0.008094629;
        } else {
            return 0.08889298;
        }
    }
}

// 决策树 58
function tree_58(f) {
    if (f[1] < 75.0) {
        return -0.08771671;
    } else {
        if (f[5] < 1139.76) {
            return 0.08773178;
        } else {
            return -0.0059126983;
        }
    }
}

// 决策树 59
function tree_59(f) {
    if (f[5] < 1201.15) {
        if (f[26] < 0.693666) {
            return 0.088204406;
        } else {
            return -0.017976016;
        }
    } else {
        return -0.087997675;
    }
}

// 决策树 60
function tree_60(f) {
    if (f[26] < 0.72916913) {
        if (f[5] < 1154.58) {
            return 0.0844765;
        } else {
            return -0.008652179;
        }
    } else {
        return -0.078737274;
    }
}

// 决策树 61
function tree_61(f) {
    if (f[1] < 75.0) {
        return -0.07377461;
    } else {
        return 0.07201633;
    }
}

// 决策树 62
function tree_62(f) {
    if (f[1] < 75.34) {
        if (f[26] < 0.7177924) {
            return -0.0;
        } else {
            return -0.08580843;
        }
    } else {
        return 0.084663495;
    }
}

// 决策树 63
function tree_63(f) {
    if (f[1] < 75.34) {
        if (f[5] < 1201.15) {
            return -0.00056887214;
        } else {
            return -0.086420335;
        }
    } else {
        return 0.083494805;
    }
}

// 决策树 64
function tree_64(f) {
    if (f[26] < 0.72916913) {
        if (f[28] < 23.88) {
            return 0.07802028;
        } else {
            return 0.0054747583;
        }
    } else {
        return -0.072788015;
    }
}

// 决策树 65
function tree_65(f) {
    if (f[1] < 75.34) {
        if (f[5] < 1126.0) {
            return 0.0037400746;
        } else {
            return -0.082648546;
        }
    } else {
        return 0.080810964;
    }
}

// 决策树 66
function tree_66(f) {
    if (f[1] < 75.34) {
        if (f[6] < 2.39) {
            return -0.083646536;
        } else {
            return -0.01660726;
        }
    } else {
        return 0.06884677;
    }
}

// 决策树 67
function tree_67(f) {
    if (f[1] < 75.34) {
        if (f[26] < 0.7594898) {
            return 0.0046247444;
        } else {
            return -0.07883232;
        }
    } else {
        return 0.0796215;
    }
}

// 决策树 68
function tree_68(f) {
    if (f[1] < 75.34) {
        if (f[5] < 1201.15) {
            return -0.0;
        } else {
            return -0.08140015;
        }
    } else {
        return 0.07699935;
    }
}

// 决策树 69
function tree_69(f) {
    if (f[1] < 75.0) {
        return -0.07699061;
    } else {
        if (f[15] < 0.853) {
            return 0.07739522;
        } else {
            return 0.008655543;
        }
    }
}

// 决策树 70
function tree_70(f) {
    if (f[5] < 1201.15) {
        if (f[2] < 5.81) {
            return -0.0015778946;
        } else {
            return 0.0764355;
        }
    } else {
        return -0.07618903;
    }
}

// 决策树 71
function tree_71(f) {
    if (f[26] < 0.72916913) {
        return 0.0491992;
    } else {
        return -0.06855218;
    }
}

// 决策树 72
function tree_72(f) {
    if (f[1] < 75.34) {
        if (f[5] < 1187.61) {
            return -0.0;
        } else {
            return -0.07562088;
        }
    } else {
        return 0.0732749;
    }
}

// 决策树 73
function tree_73(f) {
    if (f[1] < 75.34) {
        return -0.05011056;
    } else {
        return 0.060004946;
    }
}

// 决策树 74
function tree_74(f) {
    if (f[5] < 1201.15) {
        return 0.038399022;
    } else {
        return -0.071438454;
    }
}

// 决策树 75
function tree_75(f) {
    if (f[6] < 2.39) {
        return -0.06769575;
    } else {
        return 0.043088503;
    }
}

// 决策树 76
function tree_76(f) {
    if (f[1] < 75.0) {
        return -0.060551148;
    } else {
        return 0.039779566;
    }
}

// 决策树 77
function tree_77(f) {
    if (f[26] < 0.7594898) {
        return 0.043627348;
    } else {
        return -0.05527241;
    }
}

// 决策树 78
function tree_78(f) {
    if (f[1] < 75.34) {
        return -0.046561405;
    } else {
        return 0.055204626;
    }
}

// 决策树 79
function tree_79(f) {
    if (f[1] < 75.0) {
        return -0.05607412;
    } else {
        return 0.040903043;
    }
}

// 决策树 80
function tree_80(f) {
    if (f[26] < 0.7594898) {
        return 0.042498942;
    } else {
        return -0.048467867;
    }
}

// 决策树 81
function tree_81(f) {
    if (f[5] < 1139.76) {
        return 0.037020456;
    } else {
        return -0.049776625;
    }
}

// 决策树 82
function tree_82(f) {
    if (f[26] < 0.72916913) {
        return 0.039402913;
    } else {
        return -0.054942764;
    }
}

// 决策树 83
function tree_83(f) {
    if (f[5] < 1117.9) {
        return 0.039255906;
    } else {
        return -0.042477284;
    }
}

// 决策树 84
function tree_84(f) {
    if (f[26] < 0.6507418) {
        return 0.03804247;
    } else {
        return -0.046224087;
    }
}

// 决策树 85
function tree_85(f) {
    if (f[5] < 1103.13) {
        return 0.039169773;
    } else {
        return -0.038745806;
    }
}

// 决策树 86
function tree_86(f) {
    if (f[5] < 1117.9) {
        return 0.036883052;
    } else {
        return -0.043216474;
    }
}

// 决策树 87
function tree_87(f) {
    if (f[5] < 1117.9) {
        return 0.032281794;
    } else {
        return -0.03654583;
    }
}

// 决策树 88
function tree_88(f) {
    return 0.045575667;
}

// 决策树 89
function tree_89(f) {
    if (f[26] < 0.6324097) {
        return 0.036170255;
    } else {
        return -0.047208365;
    }
}

// 决策树 90
function tree_90(f) {
    if (f[26] < 0.6324097) {
        return 0.03669674;
    } else {
        return -0.0372616;
    }
}

// 决策树 91
function tree_91(f) {
    if (f[26] < 0.6606831) {
        return 0.032838233;
    } else {
        return -0.03524625;
    }
}

// 决策树 92
function tree_92(f) {
    return 0.01840807;
}

// 决策树 93
function tree_93(f) {
    return -0.031382866;
}

// 决策树 94
function tree_94(f) {
    return -0.022911534;
}

// 决策树 95
function tree_95(f) {
    return 0.0161308;
}

// 决策树 96
function tree_96(f) {
    return -0.0;
}

// 决策树 97
function tree_97(f) {
    return 0.030885328;
}

// 决策树 98
function tree_98(f) {
    return -0.0;
}

// 决策树 99
function tree_99(f) {
    return -0.01252908;
}

// 决策树 100
function tree_100(f) {
    return 0.008848054;
}

// 决策树 101
function tree_101(f) {
    return -0.0;
}

// 决策树 102
function tree_102(f) {
    return -0.0;
}

// 决策树 103
function tree_103(f) {
    return -0.0;
}

// 决策树 104
function tree_104(f) {
    return 0.010033898;
}

// 决策树 105
function tree_105(f) {
    return -0.042175233;
}

// 决策树 106
function tree_106(f) {
    return -0.0;
}

// 决策树 107
function tree_107(f) {
    return -0.0;
}

// 决策树 108
function tree_108(f) {
    return -0.0;
}

// 决策树 109
function tree_109(f) {
    return -0.0;
}

// 决策树 110
function tree_110(f) {
    return -0.0009758856;
}

// 决策树 111
function tree_111(f) {
    return -0.0074838153;
}

// 决策树 112
function tree_112(f) {
    return -0.0;
}

// 决策树 113
function tree_113(f) {
    return -0.0052963714;
}

// 决策树 114
function tree_114(f) {
    return -0.0;
}

// 决策树 115
function tree_115(f) {
    return -0.00063452637;
}

// 决策树 116
function tree_116(f) {
    return -0.0;
}

// 决策树 117
function tree_117(f) {
    return -0.049675472;
}

// 决策树 118
function tree_118(f) {
    return -0.0;
}

// 决策树 119
function tree_119(f) {
    return -0.032900974;
}

// 决策树 120
function tree_120(f) {
    if (f[5] < 1099.64) {
        return 0.031947218;
    } else {
        return -0.034313716;
    }
}

// 决策树 121
function tree_121(f) {
    return -0.0013845932;
}

// 决策树 122
function tree_122(f) {
    return 0.041010197;
}

// 决策树 123
function tree_123(f) {
    return -0.0;
}

// 决策树 124
function tree_124(f) {
    return -0.0;
}

// 决策树 125
function tree_125(f) {
    return -0.0;
}

// 决策树 126
function tree_126(f) {
    return -0.020866878;
}

// 决策树 127
function tree_127(f) {
    return -0.0;
}

// 决策树 128
function tree_128(f) {
    return 0.012948299;
}

// 决策树 129
function tree_129(f) {
    return -0.0;
}

// 决策树 130
function tree_130(f) {
    return -0.01301375;
}

// 决策树 131
function tree_131(f) {
    return -0.049159892;
}

// 决策树 132
function tree_132(f) {
    return 0.000458444;
}

// 决策树 133
function tree_133(f) {
    return -0.0;
}

// 决策树 134
function tree_134(f) {
    return -0.028139187;
}

// 决策树 135
function tree_135(f) {
    return -0.023611123;
}

// 决策树 136
function tree_136(f) {
    return 0.06591946;
}

// 决策树 137
function tree_137(f) {
    return 0.04423042;
}

// 决策树 138
function tree_138(f) {
    return -0.0046643084;
}

// 决策树 139
function tree_139(f) {
    return -0.014457164;
}

// 决策树 140
function tree_140(f) {
    return -0.0;
}

// 决策树 141
function tree_141(f) {
    return -0.002545326;
}

// 决策树 142
function tree_142(f) {
    if (f[26] < 0.6507418) {
        return 0.031643152;
    } else {
        return -0.03426903;
    }
}

// 决策树 143
function tree_143(f) {
    return -0.0;
}

// 决策树 144
function tree_144(f) {
    return -0.025540106;
}

// 决策树 145
function tree_145(f) {
    return 0.015086442;
}

// 决策树 146
function tree_146(f) {
    return -0.01953067;
}

// 决策树 147
function tree_147(f) {
    return 0.019482905;
}

// 决策树 148
function tree_148(f) {
    return -0.0;
}

// 决策树 149
function tree_149(f) {
    return 0.0436825;
}

// 决策树 150
function tree_150(f) {
    return -0.0;
}

// 决策树 151
function tree_151(f) {
    return -0.0;
}

// 决策树 152
function tree_152(f) {
    return -0.0;
}

// 决策树 153
function tree_153(f) {
    return 0.0024139895;
}

// 决策树 154
function tree_154(f) {
    return -0.0;
}

// 决策树 155
function tree_155(f) {
    return 0.026141215;
}

// 决策树 156
function tree_156(f) {
    return 0.010372173;
}

// 决策树 157
function tree_157(f) {
    return -0.0;
}

// 决策树 158
function tree_158(f) {
    return 0.006175059;
}

// 决策树 159
function tree_159(f) {
    return -0.0;
}

// 决策树 160
function tree_160(f) {
    return -0.0;
}

// 决策树 161
function tree_161(f) {
    return -0.010277091;
}

// 决策树 162
function tree_162(f) {
    return -0.004740389;
}

// 决策树 163
function tree_163(f) {
    return -0.004114504;
}

// 决策树 164
function tree_164(f) {
    return -0.008828326;
}

// 决策树 165
function tree_165(f) {
    return 0.009894166;
}

// 决策树 166
function tree_166(f) {
    return 0.038813706;
}

// 决策树 167
function tree_167(f) {
    return -0.0;
}

// 决策树 168
function tree_168(f) {
    return -0.03896984;
}

// 决策树 169
function tree_169(f) {
    return 0.020602517;
}

// 决策树 170
function tree_170(f) {
    return -0.034771506;
}

// 决策树 171
function tree_171(f) {
    return -0.0;
}

// 决策树 172
function tree_172(f) {
    return -0.0;
}

// 决策树 173
function tree_173(f) {
    return -0.0;
}

// 决策树 174
function tree_174(f) {
    return -0.013256892;
}

// 决策树 175
function tree_175(f) {
    return 0.042021886;
}

// 决策树 176
function tree_176(f) {
    return -0.00572527;
}

// 决策树 177
function tree_177(f) {
    return 0.03378226;
}

// 决策树 178
function tree_178(f) {
    return -0.0;
}

// 决策树 179
function tree_179(f) {
    return -0.010117463;
}

// 决策树 180
function tree_180(f) {
    return -0.0;
}

// 决策树 181
function tree_181(f) {
    return -0.008892461;
}

// 决策树 182
function tree_182(f) {
    return -0.0;
}

// 决策树 183
function tree_183(f) {
    return -0.0;
}

// 决策树 184
function tree_184(f) {
    return -0.0033756844;
}

// 决策树 185
function tree_185(f) {
    return -0.0020375883;
}

// 决策树 186
function tree_186(f) {
    return -0.0;
}

// 决策树 187
function tree_187(f) {
    return -0.013677898;
}

// 决策树 188
function tree_188(f) {
    return 0.020242667;
}

// 决策树 189
function tree_189(f) {
    return 0.007317193;
}

// 决策树 190
function tree_190(f) {
    return 0.00998871;
}

// 决策树 191
function tree_191(f) {
    return -0.0;
}

// 决策树 192
function tree_192(f) {
    return 0.056754395;
}

// 决策树 193
function tree_193(f) {
    return -0.0;
}

// 决策树 194
function tree_194(f) {
    return -0.049257822;
}

// 决策树 195
function tree_195(f) {
    return 0.016795654;
}

// 决策树 196
function tree_196(f) {
    return -0.016030174;
}

// 决策树 197
function tree_197(f) {
    return -0.03333162;
}

// 决策树 198
function tree_198(f) {
    return 0.029045364;
}

// 决策树 199
function tree_199(f) {
    return -0.0;
}


// 主预测函数
function predictIcing(data) {
    // 构建特征数组
    const f = FEATURES.map(name => data[name] || 0);
    
    // 累加所有树的输出
    let sum = 0;
    sum += tree_0(f);
    sum += tree_1(f);
    sum += tree_2(f);
    sum += tree_3(f);
    sum += tree_4(f);
    sum += tree_5(f);
    sum += tree_6(f);
    sum += tree_7(f);
    sum += tree_8(f);
    sum += tree_9(f);
    sum += tree_10(f);
    sum += tree_11(f);
    sum += tree_12(f);
    sum += tree_13(f);
    sum += tree_14(f);
    sum += tree_15(f);
    sum += tree_16(f);
    sum += tree_17(f);
    sum += tree_18(f);
    sum += tree_19(f);
    sum += tree_20(f);
    sum += tree_21(f);
    sum += tree_22(f);
    sum += tree_23(f);
    sum += tree_24(f);
    sum += tree_25(f);
    sum += tree_26(f);
    sum += tree_27(f);
    sum += tree_28(f);
    sum += tree_29(f);
    sum += tree_30(f);
    sum += tree_31(f);
    sum += tree_32(f);
    sum += tree_33(f);
    sum += tree_34(f);
    sum += tree_35(f);
    sum += tree_36(f);
    sum += tree_37(f);
    sum += tree_38(f);
    sum += tree_39(f);
    sum += tree_40(f);
    sum += tree_41(f);
    sum += tree_42(f);
    sum += tree_43(f);
    sum += tree_44(f);
    sum += tree_45(f);
    sum += tree_46(f);
    sum += tree_47(f);
    sum += tree_48(f);
    sum += tree_49(f);
    sum += tree_50(f);
    sum += tree_51(f);
    sum += tree_52(f);
    sum += tree_53(f);
    sum += tree_54(f);
    sum += tree_55(f);
    sum += tree_56(f);
    sum += tree_57(f);
    sum += tree_58(f);
    sum += tree_59(f);
    sum += tree_60(f);
    sum += tree_61(f);
    sum += tree_62(f);
    sum += tree_63(f);
    sum += tree_64(f);
    sum += tree_65(f);
    sum += tree_66(f);
    sum += tree_67(f);
    sum += tree_68(f);
    sum += tree_69(f);
    sum += tree_70(f);
    sum += tree_71(f);
    sum += tree_72(f);
    sum += tree_73(f);
    sum += tree_74(f);
    sum += tree_75(f);
    sum += tree_76(f);
    sum += tree_77(f);
    sum += tree_78(f);
    sum += tree_79(f);
    sum += tree_80(f);
    sum += tree_81(f);
    sum += tree_82(f);
    sum += tree_83(f);
    sum += tree_84(f);
    sum += tree_85(f);
    sum += tree_86(f);
    sum += tree_87(f);
    sum += tree_88(f);
    sum += tree_89(f);
    sum += tree_90(f);
    sum += tree_91(f);
    sum += tree_92(f);
    sum += tree_93(f);
    sum += tree_94(f);
    sum += tree_95(f);
    sum += tree_96(f);
    sum += tree_97(f);
    sum += tree_98(f);
    sum += tree_99(f);
    sum += tree_100(f);
    sum += tree_101(f);
    sum += tree_102(f);
    sum += tree_103(f);
    sum += tree_104(f);
    sum += tree_105(f);
    sum += tree_106(f);
    sum += tree_107(f);
    sum += tree_108(f);
    sum += tree_109(f);
    sum += tree_110(f);
    sum += tree_111(f);
    sum += tree_112(f);
    sum += tree_113(f);
    sum += tree_114(f);
    sum += tree_115(f);
    sum += tree_116(f);
    sum += tree_117(f);
    sum += tree_118(f);
    sum += tree_119(f);
    sum += tree_120(f);
    sum += tree_121(f);
    sum += tree_122(f);
    sum += tree_123(f);
    sum += tree_124(f);
    sum += tree_125(f);
    sum += tree_126(f);
    sum += tree_127(f);
    sum += tree_128(f);
    sum += tree_129(f);
    sum += tree_130(f);
    sum += tree_131(f);
    sum += tree_132(f);
    sum += tree_133(f);
    sum += tree_134(f);
    sum += tree_135(f);
    sum += tree_136(f);
    sum += tree_137(f);
    sum += tree_138(f);
    sum += tree_139(f);
    sum += tree_140(f);
    sum += tree_141(f);
    sum += tree_142(f);
    sum += tree_143(f);
    sum += tree_144(f);
    sum += tree_145(f);
    sum += tree_146(f);
    sum += tree_147(f);
    sum += tree_148(f);
    sum += tree_149(f);
    sum += tree_150(f);
    sum += tree_151(f);
    sum += tree_152(f);
    sum += tree_153(f);
    sum += tree_154(f);
    sum += tree_155(f);
    sum += tree_156(f);
    sum += tree_157(f);
    sum += tree_158(f);
    sum += tree_159(f);
    sum += tree_160(f);
    sum += tree_161(f);
    sum += tree_162(f);
    sum += tree_163(f);
    sum += tree_164(f);
    sum += tree_165(f);
    sum += tree_166(f);
    sum += tree_167(f);
    sum += tree_168(f);
    sum += tree_169(f);
    sum += tree_170(f);
    sum += tree_171(f);
    sum += tree_172(f);
    sum += tree_173(f);
    sum += tree_174(f);
    sum += tree_175(f);
    sum += tree_176(f);
    sum += tree_177(f);
    sum += tree_178(f);
    sum += tree_179(f);
    sum += tree_180(f);
    sum += tree_181(f);
    sum += tree_182(f);
    sum += tree_183(f);
    sum += tree_184(f);
    sum += tree_185(f);
    sum += tree_186(f);
    sum += tree_187(f);
    sum += tree_188(f);
    sum += tree_189(f);
    sum += tree_190(f);
    sum += tree_191(f);
    sum += tree_192(f);
    sum += tree_193(f);
    sum += tree_194(f);
    sum += tree_195(f);
    sum += tree_196(f);
    sum += tree_197(f);
    sum += tree_198(f);
    sum += tree_199(f);

    // 应用 sigmoid 得到概率
    const probability = sigmoid(sum);
    
    return {
        probability: probability,
        isIcing: probability > 0.5,
        confidence: probability > 0.5 ? probability : 1 - probability,
        rawScore: sum
    };
}

// 导出（兼容不同环境）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { predictIcing, FEATURES };
}
