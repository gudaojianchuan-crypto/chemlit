/**
 * ChemLit Built-in Offline Demo Samples
 * Three realistic English literature excerpts covering:
 * 1. Organic Synthesis (Pd-catalyzed Suzuki-Miyaura cross-coupling)
 * 2. Heterogeneous Catalysis (Ru/CeO2-NR catalyzed CO2 methanation)
 * 3. Materials Synthesis (Modulated solvothermal synthesis of UiO-66-NH2 MOF)
 */

export const DEMO_SAMPLES = [
  {
    id: 'demo-organic-suzuki',
    domain: '有机合成',
    title: 'Pd 催化位阻芳基氯代物 Suzuki–Miyaura 偶联',
    citation: 'Demo 1 · Org. Lett. Style (Experimental Section)',
    excerpt: `General Procedure for Pd-Catalyzed Suzuki–Miyaura Cross-Coupling of Sterically Hindered Aryl Chlorides.
An oven-dried 25 mL Schlenk tube equipped with a magnetic stir bar was charged with 2-chloro-1,3-dimethylbenzene (1a, 0.50 mmol, 1.0 equiv), (4-methoxyphenyl)boronic acid (2a, 0.75 mmol, 1.5 equiv), Pd(OAc)2 (2.2 mg, 2.0 mol%), SPhos (8.2 mg, 4.0 mol%), and finely ground K3PO4 (212 mg, 1.0 mmol, 2.0 equiv). The tube was evacuated and backfilled with argon three times. Degassed THF/H2O (4:1 v/v, 2.5 mL) was added via syringe, and the reaction mixture was stirred vigorously at 60 °C in an oil bath for 12 h. After cooling to room temperature, the mixture was diluted with EtOAc (15 mL), filtered through a short pad of Celite, and concentrated under reduced pressure. Purification by flash column chromatography on silica gel (petroleum ether/EtOAc = 20:1) afforded 4'-methoxy-2,6-dimethyl-1,1'-biphenyl (3a) as a white solid in 94% isolated yield (99.8 mg). Product identity and purity were confirmed by 1H NMR, 13C NMR, and HRMS (ESI-TOF).

Under identical catalytic conditions using 4-chloroanisole (1b, 0.50 mmol) and o-tolylboronic acid (2b, 0.75 mmol) at 80 °C for 16 h in 1,4-dioxane/H2O (5:1 v/v), the corresponding biaryl 3b was obtained in 88% isolated yield (87.2 mg), characterized by 1H NMR, 13C NMR, and GC-MS.`,
    records: [
      {
        source: 'Demo 1 (Entry 3a) · Suzuki–Miyaura',
        domain: '有机合成',
        substrate: '2-chloro-1,3-dimethylbenzene (0.50 mmol) + (4-methoxyphenyl)boronic acid (1.5 equiv)',
        catalystReagent: 'Pd(OAc)2 (2.0 mol%), SPhos (4.0 mol%), K3PO4 (2.0 equiv), Ar atmosphere',
        solvent: 'THF / H2O (4:1 v/v, 2.5 mL)',
        temp: '60 °C',
        time: '12 h',
        yieldMetric: '94% isolated yield (3a, 99.8 mg)',
        characterization: '1H NMR, 13C NMR, HRMS (ESI-TOF)',
        evidence: 'Pd(OAc)2 (2.2 mg, 2.0 mol%), SPhos (8.2 mg, 4.0 mol%), and finely ground K3PO4 (212 mg, 1.0 mmol, 2.0 equiv)... Degassed THF/H2O (4:1 v/v, 2.5 mL)... stirred vigorously at 60 °C in an oil bath for 12 h... afforded 4\'-methoxy-2,6-dimethyl-1,1\'-biphenyl (3a) as a white solid in 94% isolated yield (99.8 mg).',
        verified: false
      },
      {
        source: 'Demo 1 (Entry 3b) · Suzuki–Miyaura',
        domain: '有机合成',
        substrate: '4-chloroanisole (0.50 mmol) + o-tolylboronic acid (0.75 mmol)',
        catalystReagent: 'Pd(OAc)2 (2.0 mol%), SPhos (4.0 mol%), K3PO4 (2.0 equiv), Ar atmosphere',
        solvent: '1,4-dioxane / H2O (5:1 v/v)',
        temp: '80 °C',
        time: '16 h',
        yieldMetric: '88% isolated yield (3b, 87.2 mg)',
        characterization: '1H NMR, 13C NMR, GC-MS',
        evidence: 'Under identical catalytic conditions using 4-chloroanisole (1b, 0.50 mmol) and o-tolylboronic acid (2b, 0.75 mmol) at 80 °C for 16 h in 1,4-dioxane/H2O (5:1 v/v), the corresponding biaryl 3b was obtained in 88% isolated yield (87.2 mg), characterized by 1H NMR, 13C NMR, and GC-MS.',
        verified: false
      }
    ]
  },
  {
    id: 'demo-catalysis-co2',
    domain: '多相催化',
    title: 'Ru/CeO₂ 纳米棒催化 CO₂ 甲烷化反应',
    citation: 'Demo 2 · ACS Catal. Style (Catalytic Testing)',
    excerpt: `Catalytic Evaluation of Ru/CeO2-Nanorod for Low-Temperature CO2 Methanation.
CO2 methanation was carried out in a continuous-flow fixed-bed quartz tubular reactor (i.d. 8 mm) at atmospheric pressure (0.1 MPa). Typically, 100 mg of 1.5 wt% Ru/CeO2-NR catalyst (40–60 mesh) diluted with 300 mg of inert quartz sand was loaded into the reactor and reduced in situ under a pure H2 stream (30 mL/min) at 350 °C for 2 h. After cooling to the reaction temperature of 300 °C, the feed gas consisting of H2/CO2/N2 = 72/18/10 (molar ratio, H2/CO2 = 4:1) was introduced at a gas hourly space velocity (GHSV) of 30,000 mL·g-1·h-1 under solvent-free gas-phase conditions. Outlet gases were analyzed online by a gas chromatograph equipped with TCD and FID detectors. At 300 °C, 1.5 wt% Ru/CeO2-NR achieved a CO2 conversion of 86.4% with 99.6% CH4 selectivity, maintaining stable performance over a 50 h time-on-stream (TOS) stability test. Fresh and spent catalysts were systematically characterized by XRD, HR-TEM, H2-TPR, XPS, and in situ DRIFTS.`,
    records: [
      {
        source: 'Demo 2 · Ru/CeO2-NR CO2 Methanation',
        domain: '多相催化',
        substrate: 'CO2 + H2 feed gas (H2/CO2/N2 = 72/18/10, H2/CO2 = 4:1)',
        catalystReagent: '1.5 wt% Ru/CeO2-NR (100 mg, 40–60 mesh, pre-reduced in H2 at 350 °C for 2 h); GHSV 30,000 mL·g-1·h-1, 0.1 MPa',
        solvent: 'Gas-phase (solvent-free)',
        temp: '300 °C',
        time: '50 h (TOS)',
        yieldMetric: 'CO2 conv. 86.4%, CH4 sel. 99.6%',
        characterization: 'Online GC (TCD/FID), XRD, HR-TEM, H2-TPR, XPS, in situ DRIFTS',
        evidence: '100 mg of 1.5 wt% Ru/CeO2-NR catalyst... feed gas consisting of H2/CO2/N2 = 72/18/10 (molar ratio, H2/CO2 = 4:1) was introduced at a gas hourly space velocity (GHSV) of 30,000 mL·g-1·h-1... At 300 °C, 1.5 wt% Ru/CeO2-NR achieved a CO2 conversion of 86.4% with 99.6% CH4 selectivity, maintaining stable performance over a 50 h time-on-stream (TOS) stability test.',
        verified: false
      }
    ]
  },
  {
    id: 'demo-materials-mof',
    domain: '材料制备',
    title: '乙酸调控溶剂热法合成 UiO-66-NH₂ 金属有机框架',
    citation: 'Demo 3 · Chem. Mater. Style (Synthesis Section)',
    excerpt: `Modulated Solvothermal Synthesis of Highly Crystalline UiO-66-NH2.
ZrCl4 (233 mg, 1.0 mmol) and 2-aminoterephthalic acid (H2BDC-NH2, 181 mg, 1.0 mmol) were dissolved in anhydrous N,N-dimethylformamide (DMF, 30 mL) with sonication for 15 min. Glacial acetic acid (1.72 mL, 30 mmol, 30 equiv) was then added as a crystallinity modulator. The clear solution was transferred into a 50 mL Teflon-lined stainless-steel autoclave and heated in an isothermal oven at 120 °C for 24 h under autogenous pressure. After natural cooling to room temperature, the pale-yellow microcrystalline precipitate was collected by centrifugation (8000 rpm, 10 min), washed three times with fresh DMF and methanol, and subjected to solvent exchange in methanol for 48 h. Subsequent vacuum activation at 120 °C for 12 h yielded activated UiO-66-NH2 in 81% yield (based on Zr). The material exhibited a Brunauer–Emmett–Teller (BET) specific surface area of 1,185 m2/g and a total pore volume of 0.52 cm3/g, as verified by PXRD, N2 physisorption at 77 K, FT-IR, SEM, and TGA.`,
    records: [
      {
        source: 'Demo 3 · UiO-66-NH2 Solvothermal',
        domain: '材料制备',
        substrate: 'ZrCl4 (1.0 mmol) + 2-aminoterephthalic acid (H2BDC-NH2, 1.0 mmol)',
        catalystReagent: 'Glacial acetic acid (30 mmol, 30 equiv, modulator); Teflon-lined autoclave',
        solvent: 'Anhydrous DMF (30 mL)',
        temp: '120 °C',
        time: '24 h',
        yieldMetric: '81% yield (based on Zr); BET 1,185 m2/g; pore vol. 0.52 cm3/g',
        characterization: 'PXRD, N2 physisorption (77 K, BET), FT-IR, SEM, TGA',
        evidence: 'ZrCl4 (233 mg, 1.0 mmol) and 2-aminoterephthalic acid (H2BDC-NH2, 181 mg, 1.0 mmol) were dissolved in anhydrous N,N-dimethylformamide (DMF, 30 mL)... Glacial acetic acid (1.72 mL, 30 mmol, 30 equiv)... heated in an isothermal oven at 120 °C for 24 h... yielded activated UiO-66-NH2 in 81% yield (based on Zr). The material exhibited a Brunauer–Emmett–Teller (BET) specific surface area of 1,185 m2/g and a total pore volume of 0.52 cm3/g',
        verified: false
      }
    ]
  }
];
