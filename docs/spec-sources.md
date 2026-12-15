# 产品参数来源

站点 `src/product-specs.js` 里的每个参数都取自下列公开资料，未做估算。品牌名不出现在页面文案中，仅用于内部追溯。

| 型号 | 参数来源 |
| --- | --- |
| K5V80 | Kawasaki K3V/K5V 系列规格页（排量 80 cm³/rev、额定 34.3 MPa、峰值 39.2 MPa、自吸最高 2,460 rpm）https://global.kawasaki.com/en/industrial_equipment/hydraulic/pumps/k3v.html |
| K3V63DT | 同上系列页（63 cm³/rev、34.3/39.2 MPa、2,650 rpm） |
| K3V112DT | 同上系列页（117 cm³/rev、34.3/39.2 MPa、2,360 rpm） |
| A11VO130 | A11VO 系列技术数据表（Vg 130 cm³、额定 350 bar、峰值 400 bar、nmax 2,100 rpm、273 L/min、159 kW、约 66 kg）https://file.pneumax.co.th/Catalogue/HYD/Pump,%20Motor%20and%20Cylinder/Hydraulic%20Pump/Variable%20displacement/A11VO.pdf |
| PGH4-2X / R900086356 | PGH 4/5 机座内部齿轮泵样本 RE 10227（机座 4、20.1 / 25.3 cm³、350 bar、ISO 3019-1 两孔法兰、最低转速 200 rpm）https://dracon.pl/wp-content/uploads/2023/02/BOSCH-REXROTH-PGH-2X-3X-RE10223-RE10227.pdf |
| DSG-01-3C2-D24-N1-50 | DSG-01 系列样本（50 系列：63 L/min、31.5 MPa、回油背压 21 MPa、约 2.2 kg）https://www.yukenindia.com/Ei-sheets/2-Valves/3-Directionla-Control/bk-1-Latest%20EIC-E-1001-0%20(DSG-01%20Series%20Solenoid%20Operated%20Directional%20Valves).pdf |
| MPW-01-2-40 | 叠加式液控单向阀样本（31.5 MPa、35 L/min、开启压力 0.2 MPa、约 1.2 kg、1/8 接口）https://yukeneurope.com/wp-content/uploads/data-sheets/Pilot-Operated-Check-Modular-Valves-2.pdf |
| 4m310-08 | 4M 系列（NAMUR）规格（5/2 位、单电控弹簧复位、1/4"、0.15–0.8 MPa、耐压 1.2 MPa、−20~70 °C、约 310 g）https://www.airtacs.com/products/airtac-4m300-pneumatic-solenoid-air-valve-namur-4m31008bt |
| GSE-80 | 星宇 GSE 标准气缸样本（ISO 15552 / VDMA 24562、缸径 32–125 mm、复动、0.15–1.0 MPa）https://www.xingyunb.com/product/1800.html |

## 补充参数的规则

1. 只写公开资料能确认的数值；同一型号有多个变体时，页面标注"confirm the exact variant before ordering"。
2. 查不到资料的型号保持"confirm on request"，不猜、不套用同系列其他型号的数据。
3. 新增型号时，在 `src/product-specs.js` 里按"型号去符号小写"作为键追加，例如 `DSG-01-3C2-D24-N1-50` → `dsg013c2d24n150`。