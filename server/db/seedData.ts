export const REGIONS_SEED = [
  {
    id: 'reg-afr',
    code: 'AFR',
    name: 'Africa',
    description:
      'Sub-Saharan and continental African member states monitored for maternal health, infectious disease burden, immunization expansion, and primary care resilience.',
  },
  {
    id: 'reg-amr',
    code: 'AMR',
    name: 'Americas',
    description:
      'North, Central, and South American and Caribbean health systems tracking chronic disease prevalence, health financing equity, and vector-borne surveillance.',
  },
  {
    id: 'reg-emr',
    code: 'EMR',
    name: 'Eastern Mediterranean',
    description:
      'Middle East and North African jurisdictions balancing universal health coverage expansion, noncommunicable risk reduction, and humanitarian health response.',
  },
  {
    id: 'reg-eur',
    code: 'EUR',
    name: 'Europe',
    description:
      'European and Eurasian nations characterized by aging demographics, universal coverage models, cardiovascular prevention, and mental health policy.',
  },
  {
    id: 'reg-sear',
    code: 'SEAR',
    name: 'South-East Asia',
    description:
      'South and South-East Asian populations advancing tuberculosis elimination, maternal mortality reduction, and climate-resilient public health infrastructure.',
  },
  {
    id: 'reg-wpr',
    code: 'WPR',
    name: 'Western Pacific',
    description:
      'East Asian and Pacific Rim nations spanning high-longevity health systems and archipelagic nations addressing diabetes, immunization, and pandemic readiness.',
  },
];

export const DATA_SOURCES_SEED = [
  {
    id: 'world-bank',
    name: 'World Bank Open Data (Health, Nutrition & Population)',
    shortName: 'World Bank',
    category: 'development',
    baseUrl: 'https://api.worldbank.org/v2',
    portalUrl: 'https://data.worldbank.org/topic/health',
    apiAvailable: 1,
    requiresKey: 0,
    licenseName: 'CC BY 4.0',
    attributionText: 'World Bank Open Data — Health Nutrition and Population Statistics (CC BY 4.0).',
    updateCadence: 'Annual / Quarterly revisions',
  },
  {
    id: 'who-gho',
    name: 'World Health Organization Global Health Observatory (GHO)',
    shortName: 'WHO GHO',
    category: 'multilateral',
    baseUrl: 'https://ghoapi.azureedge.net/api',
    portalUrl: 'https://www.who.int/data/gho',
    apiAvailable: 1,
    requiresKey: 0,
    licenseName: 'WHO Open Data / CC BY-NC-SA 3.0 IGO',
    attributionText: 'World Health Organization Global Health Observatory OData API. Independent platform; not affiliated with WHO.',
    updateCadence: 'Annual / Topic-specific cycles',
  },
  {
    id: 'unicef-data',
    name: 'UNICEF Data Warehouse (Child & Maternal Health)',
    shortName: 'UNICEF Data',
    category: 'multilateral',
    baseUrl: 'https://sdmx.data.unicef.org/ws/public/sdmxapi/rest',
    portalUrl: 'https://data.unicef.org/',
    apiAvailable: 1,
    requiresKey: 0,
    licenseName: 'UNICEF Open Data Terms',
    attributionText: 'UNICEF Data — Child Mortality, Immunization & Maternal Health Estimates.',
    updateCadence: 'Annual (UN IGME / WUENIC)',
  },
  {
    id: 'owid',
    name: 'Our World in Data (Public Health & Global Development)',
    shortName: 'Our World in Data',
    category: 'curated_dataset',
    baseUrl: 'https://ourworldindata.org',
    portalUrl: 'https://ourworldindata.org/health-meta',
    apiAvailable: 0,
    requiresKey: 0,
    licenseName: 'CC BY 4.0 (underlying source terms apply)',
    attributionText: 'Our World in Data curated aggregations with original primary source citations.',
    updateCadence: 'Continuous',
  },
  {
    id: 'ncbi-pubmed',
    name: 'NCBI PubMed E-Utilities (Biomedical Literature)',
    shortName: 'PubMed / NCBI',
    category: 'research',
    baseUrl: 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils',
    portalUrl: 'https://pubmed.ncbi.nlm.nih.gov/',
    apiAvailable: 1,
    requiresKey: 0,
    licenseName: 'NLM Public Domain Metadata / Publisher Copyright Applies',
    attributionText: 'National Library of Medicine (NCBI) PubMed E-Utilities API.',
    updateCadence: 'Daily indexing',
  },
  {
    id: 'un-data',
    name: 'United Nations Population Division (UN Data)',
    shortName: 'UN Population',
    category: 'multilateral',
    baseUrl: 'https://population.un.org/dataportalapi/api/v1',
    portalUrl: 'https://data.un.org/',
    apiAvailable: 1,
    requiresKey: 0,
    licenseName: 'UN Open Data',
    attributionText: 'United Nations Department of Economic and Social Affairs, World Population Prospects.',
    updateCadence: 'Biennial revisions',
  },
];

export const COUNTRIES_SEED = [
  {
    code: 'NGA',
    iso2: 'NG',
    numericCode: '566',
    name: 'Nigeria',
    regionCode: 'AFR',
    incomeGroup: 'Lower middle income',
    population: 218541212,
    populationYear: 2022,
    populationSource: 'World Bank Open Data',
    capital: 'Abuja',
    healthSystemSummary:
      'Decentralized three-tier public health delivery across federal, state, and local government primary health centers, complemented by the National Health Insurance Authority expansion.',
    keyChallenges: [
      'High maternal and under-five mortality disparities across northern states',
      'Endemic malaria transmission and seasonal cholera outbreaks',
      'Sub-national immunization coverage gaps and health workforce retention',
    ],
    ministryUrl: 'https://www.health.gov.ng/',
  },
  {
    code: 'KEN',
    iso2: 'KE',
    numericCode: '404',
    name: 'Kenya',
    regionCode: 'AFR',
    incomeGroup: 'Lower middle income',
    population: 54027487,
    populationYear: 2022,
    populationSource: 'World Bank Open Data',
    capital: 'Nairobi',
    healthSystemSummary:
      'Devolved county-level healthcare delivery paired with national Social Health Authority financing reforms and community health promoter networks.',
    keyChallenges: [
      'HIV and tuberculosis co-infection management',
      'Malaria burden in Lake Victoria and coastal endemic zones',
      'Rising urban hypertension and diabetes prevalence',
    ],
    ministryUrl: 'https://www.health.go.ke/',
  },
  {
    code: 'ZAF',
    iso2: 'ZA',
    numericCode: '710',
    name: 'South Africa',
    regionCode: 'AFR',
    incomeGroup: 'Upper middle income',
    population: 59893885,
    populationYear: 2022,
    populationSource: 'World Bank Open Data',
    capital: 'Pretoria',
    healthSystemSummary:
      'Dual public-private health architecture transitioning toward National Health Insurance with extensive public antiretroviral and TB treatment networks.',
    keyChallenges: [
      'Dual burden of HIV/tuberculosis and cardiometabolic disease',
      'Multidrug-resistant tuberculosis surveillance',
      'Public sector specialist staffing inequities',
    ],
    ministryUrl: 'https://www.health.gov.za/',
  },
  {
    code: 'ETH',
    iso2: 'ET',
    numericCode: '231',
    name: 'Ethiopia',
    regionCode: 'AFR',
    incomeGroup: 'Low income',
    population: 123379924,
    populationYear: 2022,
    populationSource: 'World Bank Open Data',
    capital: 'Addis Ababa',
    healthSystemSummary:
      'Community-anchored Health Extension Program linking rural health posts with primary hospitals and regional referral centers.',
    keyChallenges: [
      'Maternal and neonatal care access in pastoralist regions',
      'Climate-linked malaria and acute watery diarrhea risk',
      'Childhood stunting and micronutrient deficiencies',
    ],
    ministryUrl: 'https://www.moh.gov.et/',
  },
  {
    code: 'GHA',
    iso2: 'GH',
    numericCode: '288',
    name: 'Ghana',
    regionCode: 'AFR',
    incomeGroup: 'Lower middle income',
    population: 33475870,
    populationYear: 2022,
    populationSource: 'World Bank Open Data',
    capital: 'Accra',
    healthSystemSummary:
      'National Health Insurance Scheme combined with Community-Based Health Planning and Services (CHPS) compounds serving rural districts.',
    keyChallenges: [
      'Malaria remains a leading cause of outpatient visits',
      'Rising hypertension and stroke mortality in urban centers',
      'Sustainable domestic financing for essential medicines',
    ],
    ministryUrl: 'https://www.moh.gov.gh/',
  },
  {
    code: 'USA',
    iso2: 'US',
    numericCode: '840',
    name: 'United States',
    regionCode: 'AMR',
    incomeGroup: 'High income',
    population: 333287557,
    populationYear: 2022,
    populationSource: 'World Bank Open Data',
    capital: 'Washington, D.C.',
    healthSystemSummary:
      'Mixed public-private insurance and delivery model anchored by Medicare, Medicaid, employer-sponsored coverage, and federal/state public health agencies.',
    keyChallenges: [
      'Highest per-capita health expenditure with persistent life expectancy disparities',
      'Cardiovascular disease, diabetes, and substance-use overdose mortality',
      'Rural hospital closures and maternal mortality inequities',
    ],
    ministryUrl: 'https://www.hhs.gov/',
  },
  {
    code: 'BRA',
    iso2: 'BR',
    numericCode: '076',
    name: 'Brazil',
    regionCode: 'AMR',
    incomeGroup: 'Upper middle income',
    population: 215313498,
    populationYear: 2022,
    populationSource: 'World Bank Open Data',
    capital: 'Brasília',
    healthSystemSummary:
      'Sistema Único de Saúde (SUS) guarantees universal, tax-funded healthcare alongside comprehensive national immunization and epidemiological surveillance.',
    keyChallenges: [
      'Record dengue and arbovirus transmission cycles',
      'Regional disparities between Amazonian states and southern urban centers',
      'Aging population driving cardiovascular and oncology care demand',
    ],
    ministryUrl: 'https://www.gov.br/saude/',
  },
  {
    code: 'CAN',
    iso2: 'CA',
    numericCode: '124',
    name: 'Canada',
    regionCode: 'AMR',
    incomeGroup: 'High income',
    population: 38929902,
    populationYear: 2022,
    populationSource: 'World Bank Open Data',
    capital: 'Ottawa',
    healthSystemSummary:
      'Federally funded, provincially administered universal single-payer hospital and physician insurance system.',
    keyChallenges: [
      'Primary care capacity and emergency department wait times',
      'Health equity gaps in Indigenous and remote northern communities',
      'Opioid toxicity crisis and mental health service access',
    ],
    ministryUrl: 'https://www.canada.ca/en/health-canada.html',
  },
  {
    code: 'MEX',
    iso2: 'MX',
    numericCode: '484',
    name: 'Mexico',
    regionCode: 'AMR',
    incomeGroup: 'Upper middle income',
    population: 127504125,
    populationYear: 2022,
    populationSource: 'World Bank Open Data',
    capital: 'Mexico City',
    healthSystemSummary:
      'Segmented social security institutes (IMSS, ISSSTE) paired with federal public health services for uninsured populations.',
    keyChallenges: [
      'High adult diabetes and obesity-related cardiometabolic mortality',
      'Out-of-pocket medication expenditure',
      'Dengue seasonal surges along coastal states',
    ],
    ministryUrl: 'https://www.gob.mx/salud',
  },
  {
    code: 'PER',
    iso2: 'PE',
    numericCode: '604',
    name: 'Peru',
    regionCode: 'AMR',
    incomeGroup: 'Upper middle income',
    population: 34049588,
    populationYear: 2022,
    populationSource: 'World Bank Open Data',
    capital: 'Lima',
    healthSystemSummary:
      'Integral Health Insurance (SIS) and EsSalud social security serving Andean, coastal, and Amazonian provinces.',
    keyChallenges: [
      'Climate-amplified dengue outbreaks and high-altitude maternal care access',
      'Multidrug-resistant tuberculosis pockets in urban Lima',
      'Childhood anemia in rural districts',
    ],
    ministryUrl: 'https://www.gob.pe/minsa',
  },
  {
    code: 'EGY',
    iso2: 'EG',
    numericCode: '818',
    name: 'Egypt',
    regionCode: 'EMR',
    incomeGroup: 'Lower middle income',
    population: 110990103,
    populationYear: 2022,
    populationSource: 'World Bank Open Data',
    capital: 'Cairo',
    healthSystemSummary:
      'Phased rollout of Universal Health Insurance alongside major national screening campaigns for viral hepatitis and noncommunicable diseases.',
    keyChallenges: [
      'High cardiovascular disease and diabetes burden',
      'Rapid population growth straining urban hospital capacity',
      'Sustaining viral hepatitis C elimination gains',
    ],
    ministryUrl: 'https://www.mohp.gov.eg/',
  },
  {
    code: 'MAR',
    iso2: 'MA',
    numericCode: '504',
    name: 'Morocco',
    regionCode: 'EMR',
    incomeGroup: 'Lower middle income',
    population: 37457971,
    populationYear: 2022,
    populationSource: 'World Bank Open Data',
    capital: 'Rabat',
    healthSystemSummary:
      'Compulsory health insurance (AMO) expansion aimed at unifying coverage across formal, informal, and vulnerable households.',
    keyChallenges: [
      'Rural-urban disparity in obstetric and specialist physicians',
      'Rising noncommunicable disease mortality',
      'Heat-stress and water scarcity health planning',
    ],
    ministryUrl: 'https://www.sante.gov.ma/',
  },
  {
    code: 'PAK',
    iso2: 'PK',
    numericCode: '586',
    name: 'Pakistan',
    regionCode: 'EMR',
    incomeGroup: 'Lower middle income',
    population: 235824862,
    populationYear: 2022,
    populationSource: 'World Bank Open Data',
    capital: 'Islamabad',
    healthSystemSummary:
      'Provincially devolved public health delivery supplemented by Lady Health Worker outreach and district immunization networks.',
    keyChallenges: [
      'High neonatal and maternal mortality rates',
      'Poliovirus eradication final-mile surveillance and flood-linked malaria surges',
      'Tuberculosis incidence and childhood undernutrition',
    ],
    ministryUrl: 'https://www.nhsrc.gov.pk/',
  },
  {
    code: 'JOR',
    iso2: 'JO',
    numericCode: '400',
    name: 'Jordan',
    regionCode: 'EMR',
    incomeGroup: 'Lower middle income',
    population: 11285869,
    populationYear: 2022,
    populationSource: 'World Bank Open Data',
    capital: 'Amman',
    healthSystemSummary:
      'Extensive primary health center network serving citizens and large displaced populations alongside strong immunization uptake.',
    keyChallenges: [
      'High tobacco use and cardiovascular risk factors',
      'Financing chronic care for refugee and host communities',
      'Diabetes prevalence in adults',
    ],
    ministryUrl: 'https://www.moh.gov.jo/',
  },
  {
    code: 'GBR',
    iso2: 'GB',
    numericCode: '826',
    name: 'United Kingdom',
    regionCode: 'EUR',
    incomeGroup: 'High income',
    population: 66971395,
    populationYear: 2022,
    populationSource: 'World Bank Open Data',
    capital: 'London',
    healthSystemSummary:
      'National Health Service (NHS) providing universal, tax-funded care free at point of delivery across four devolved UK health administrations.',
    keyChallenges: [
      'Elective care backlogs and aging-population social care coordination',
      'Regional life expectancy inequality',
      'Mental health service demand among youth and working-age adults',
    ],
    ministryUrl: 'https://www.gov.uk/government/organisations/department-of-health-and-social-care',
  },
  {
    code: 'DEU',
    iso2: 'DE',
    numericCode: '276',
    name: 'Germany',
    regionCode: 'EUR',
    incomeGroup: 'High income',
    population: 83797985,
    populationYear: 2022,
    populationSource: 'World Bank Open Data',
    capital: 'Berlin',
    healthSystemSummary:
      'Statutory health insurance (GKV) and private coverage operating under universal mandate with dense hospital and outpatient specialist infrastructure.',
    keyChallenges: [
      'Demographic aging and nursing workforce shortages',
      'Hospital sector structural consolidation',
      'Preventive cardiovascular health relative to EU peers',
    ],
    ministryUrl: 'https://www.bundesgesundheitsministerium.de/',
  },
  {
    code: 'FRA',
    iso2: 'FR',
    numericCode: '250',
    name: 'France',
    regionCode: 'EUR',
    incomeGroup: 'High income',
    population: 67971311,
    populationYear: 2022,
    populationSource: 'World Bank Open Data',
    capital: 'Paris',
    healthSystemSummary:
      'Universal statutory health insurance (Assurance Maladie) paired with complementary mutual coverage and strong preventive maternal-child care.',
    keyChallenges: [
      'Medical deserts in rural departments',
      'Alcohol and tobacco-attributable cancer mortality',
      'Summer heatwave mortality resilience among older adults',
    ],
    ministryUrl: 'https://sante.gouv.fr/',
  },
  {
    code: 'NOR',
    iso2: 'NO',
    numericCode: '578',
    name: 'Norway',
    regionCode: 'EUR',
    incomeGroup: 'High income',
    population: 5457127,
    populationYear: 2022,
    populationSource: 'World Bank Open Data',
    capital: 'Oslo',
    healthSystemSummary:
      'Tax-funded universal municipal primary care and regional specialist health trusts with strong digital health registries.',
    keyChallenges: [
      'Long-term elderly care sustainability',
      'Musculoskeletal and mental health disability burden',
      'Rural Arctic specialist recruitment',
    ],
    ministryUrl: 'https://www.regjeringen.no/en/dep/hod/',
  },
  {
    code: 'CHE',
    iso2: 'CH',
    numericCode: '756',
    name: 'Switzerland',
    regionCode: 'EUR',
    incomeGroup: 'High income',
    population: 8775760,
    populationYear: 2022,
    populationSource: 'World Bank Open Data',
    capital: 'Bern',
    healthSystemSummary:
      'Cantonal health delivery financed through mandatory regulated private insurance with high life expectancy and low amenable mortality.',
    keyChallenges: [
      'Rising mandatory insurance premiums and household cost pressure',
      'Primary care physician retirement wave',
      'Long-term dementia care demand',
    ],
    ministryUrl: 'https://www.bag.admin.ch/',
  },
  {
    code: 'IND',
    iso2: 'IN',
    numericCode: '356',
    name: 'India',
    regionCode: 'SEAR',
    incomeGroup: 'Lower middle income',
    population: 1417173173,
    populationYear: 2022,
    populationSource: 'World Bank Open Data',
    capital: 'New Delhi',
    healthSystemSummary:
      'Ayushman Bharat health and wellness centers and public hospital protection scheme operating across federal states alongside a large private care sector.',
    keyChallenges: [
      'World’s largest national tuberculosis burden',
      'Air pollution-linked chronic respiratory and cardiovascular disease',
      'High out-of-pocket expenditure and rising adult diabetes',
    ],
    ministryUrl: 'https://www.mohfw.gov.in/',
  },
  {
    code: 'THA',
    iso2: 'TH',
    numericCode: '764',
    name: 'Thailand',
    regionCode: 'SEAR',
    incomeGroup: 'Upper middle income',
    population: 71697030,
    populationYear: 2022,
    populationSource: 'World Bank Open Data',
    capital: 'Bangkok',
    healthSystemSummary:
      'Universal Coverage Scheme (UCS) and Village Health Volunteer network widely recognized for low financial hardship and strong maternal care.',
    keyChallenges: [
      'Rapid demographic aging and chronic noncommunicable disease costs',
      'Seasonal dengue surveillance and road traffic injury prevention',
      'Air quality episodes in northern provinces',
    ],
    ministryUrl: 'https://www.moph.go.th/',
  },
  {
    code: 'IDN',
    iso2: 'ID',
    numericCode: '360',
    name: 'Indonesia',
    regionCode: 'SEAR',
    incomeGroup: 'Upper middle income',
    population: 275501339,
    populationYear: 2022,
    populationSource: 'World Bank Open Data',
    capital: 'Jakarta',
    healthSystemSummary:
      'Single-payer Jaminan Kesehatan Nasional (JKN) insurance integrated with Puskesmas community health centers across 17,000 islands.',
    keyChallenges: [
      'High tuberculosis incidence and tobacco smoking prevalence',
      'Dengue endemicity and archipelagic maternal referral logistics',
      'Childhood stunting reduction targets',
    ],
    ministryUrl: 'https://www.kemkes.go.id/',
  },
  {
    code: 'BGD',
    iso2: 'BD',
    numericCode: '050',
    name: 'Bangladesh',
    regionCode: 'SEAR',
    incomeGroup: 'Lower middle income',
    population: 171186372,
    populationYear: 2022,
    populationSource: 'World Bank Open Data',
    capital: 'Dhaka',
    healthSystemSummary:
      'Upazila health complexes and community clinics paired with prominent NGO primary care partnerships achieving strong child immunization gains.',
    keyChallenges: [
      'Climate-driven flooding, salinity intrusion, and dengue outbreaks',
      'Tuberculosis control and urban air quality',
      'High out-of-pocket household health spending',
    ],
    ministryUrl: 'https://mohfw.gov.bd/',
  },
  {
    code: 'JPN',
    iso2: 'JP',
    numericCode: '392',
    name: 'Japan',
    regionCode: 'WPR',
    incomeGroup: 'High income',
    population: 125124989,
    populationYear: 2022,
    populationSource: 'World Bank Open Data',
    capital: 'Tokyo',
    healthSystemSummary:
      'Universal statutory health insurance with standardized fee schedules, low infant mortality, and the highest national life expectancy globally.',
    keyChallenges: [
      'Super-aged society (over 29% aged 65+) straining long-term care insurance',
      'Hospital workforce overtime reforms',
      'Dementia support and healthy-life-years extension',
    ],
    ministryUrl: 'https://www.mhlw.go.jp/english/',
  },
  {
    code: 'KOR',
    iso2: 'KR',
    numericCode: '410',
    name: 'Republic of Korea',
    regionCode: 'WPR',
    incomeGroup: 'High income',
    population: 51628117,
    populationYear: 2022,
    populationSource: 'World Bank Open Data',
    capital: 'Seoul',
    healthSystemSummary:
      'Single-payer National Health Insurance Service (NHIS) with high diagnostic screening coverage and rapid digital public health surveillance.',
    keyChallenges: [
      'Rapid population aging paired with ultra-low birth rates',
      'Mental health and suicide prevention priorities',
      'Regional specialist imbalances outside metropolitan Seoul',
    ],
    ministryUrl: 'https://www.mohw.go.kr/eng/',
  },
  {
    code: 'AUS',
    iso2: 'AU',
    numericCode: '036',
    name: 'Australia',
    regionCode: 'WPR',
    incomeGroup: 'High income',
    population: 26005540,
    populationYear: 2022,
    populationSource: 'World Bank Open Data',
    capital: 'Canberra',
    healthSystemSummary:
      'Medicare universal public insurance and Pharmaceutical Benefits Scheme complemented by state-operated public hospitals.',
    keyChallenges: [
      'Closing life expectancy and chronic disease gaps for First Nations peoples',
      'Remote rural healthcare access',
      'Extreme heat and bushfire smoke respiratory preparedness',
    ],
    ministryUrl: 'https://www.health.gov.au/',
  },
  {
    code: 'VNM',
    iso2: 'VN',
    numericCode: '704',
    name: 'Viet Nam',
    regionCode: 'WPR',
    incomeGroup: 'Lower middle income',
    population: 98186856,
    populationYear: 2022,
    populationSource: 'World Bank Open Data',
    capital: 'Hanoi',
    healthSystemSummary:
      'Social Health Insurance covering over 92% of residents alongside commune health stations and provincial preventive medicine centers.',
    keyChallenges: [
      'Dengue and zoonotic surveillance in Mekong Delta provinces',
      'Rising hypertension and stroke mortality',
      'Primary care capacity vs. central hospital overcrowding',
    ],
    ministryUrl: 'https://moh.gov.vn/',
  },
  {
    code: 'PHL',
    iso2: 'PH',
    numericCode: '608',
    name: 'Philippines',
    regionCode: 'WPR',
    incomeGroup: 'Lower middle income',
    population: 115559009,
    populationYear: 2022,
    populationSource: 'World Bank Open Data',
    capital: 'Manila',
    healthSystemSummary:
      'PhilHealth Universal Health Care Act implementation integrating provincial health systems and barangay primary care stations.',
    keyChallenges: [
      'High tuberculosis burden and childhood immunization recovery',
      'Typhoon-resilient health facility continuity',
      'Cardiometabolic mortality and health worker out-migration',
    ],
    ministryUrl: 'https://doh.gov.ph/',
  },
];

export const INDICATORS_SEED = [
  {
    id: 'life-expectancy',
    code: 'SP.DYN.LE00.IN',
    sourceCode: 'SP.DYN.LE00.IN',
    sourceId: 'world-bank',
    name: 'Life expectancy at birth, total',
    domain: 'Mortality & Longevity',
    unit: 'years',
    definition:
      'Number of years a newborn infant would live if prevailing patterns of mortality at the time of its birth were to stay the same throughout its life.',
    methodology:
      'Derived from UN World Population Prospects life tables and national civil registration vital statistics where complete.',
    limitations:
      'Period life expectancy reflects mortality rates in a specific year (including acute shocks such as COVID-19 in 2020–2021) rather than a cohort forecast. Vital registration completeness varies in low-income settings.',
    isEstimate: 1,
    higherIsBetter: 1,
    latestGlobalValue: 72.0,
    latestGlobalPeriod: '2022',
    provenance: 'reference_snapshot',
  },
  {
    id: 'maternal-mortality',
    code: 'SH.STA.MMRT',
    sourceCode: 'SH.STA.MMRT',
    sourceId: 'who-gho',
    name: 'Maternal mortality ratio',
    domain: 'Maternal & Child Health',
    unit: 'per 100,000 live births',
    definition:
      'Number of women who die from pregnancy-related causes while pregnant or within 42 days of pregnancy termination per 100,000 live births.',
    methodology:
      'UN Maternal Mortality Estimation Inter-Agency Group (MMEIG: WHO, UNICEF, UNFPA, World Bank, UNDESA) Bayesian hierarchical model.',
    limitations:
      'Modelled estimates carry wide uncertainty intervals where civil registration is incomplete. Official UN MMEIG series currently extends through 2020.',
    isEstimate: 1,
    higherIsBetter: 0,
    latestGlobalValue: 223,
    latestGlobalPeriod: '2020',
    provenance: 'reference_snapshot',
  },
  {
    id: 'under5-mortality',
    code: 'SH.DYN.MORT',
    sourceCode: 'SH.DYN.MORT',
    sourceId: 'unicef-data',
    name: 'Under-five mortality rate',
    domain: 'Maternal & Child Health',
    unit: 'per 1,000 live births',
    definition:
      'Probability per 1,000 that a newborn baby will die before reaching age five, if subject to age-specific mortality rates of the specified year.',
    methodology:
      'UN Inter-agency Group for Child Mortality Estimation (UN IGME) combining household surveys, censuses, and vital registration.',
    limitations:
      'Household survey recall bias and lagging vital registration in fragile settings create confidence intervals around recent years.',
    isEstimate: 1,
    higherIsBetter: 0,
    latestGlobalValue: 37.1,
    latestGlobalPeriod: '2022',
    provenance: 'reference_snapshot',
  },
  {
    id: 'dtp3-immunization',
    code: 'SH.IMM.IDPT',
    sourceCode: 'SH.IMM.IDPT',
    sourceId: 'unicef-data',
    name: 'Immunization, DPT3 (% of children ages 12–23 months)',
    domain: 'Immunization',
    unit: '%',
    definition:
      'Percentage of surviving infants who received the third dose of diphtheria, tetanus toxoid, and pertussis vaccine.',
    methodology:
      'WHO and UNICEF Estimates of National Immunization Coverage (WUENIC), synthesizing administrative reports and coverage surveys.',
    limitations:
      'Administrative denominator inaccuracies can over- or under-estimate coverage prior to survey triangulation.',
    isEstimate: 1,
    higherIsBetter: 1,
    latestGlobalValue: 84,
    latestGlobalPeriod: '2022',
    provenance: 'reference_snapshot',
  },
  {
    id: 'health-expenditure-gdp',
    code: 'SH.XPD.CHEX.GD.ZS',
    sourceCode: 'SH.XPD.CHEX.GD.ZS',
    sourceId: 'world-bank',
    name: 'Current health expenditure (% of GDP)',
    domain: 'Health Systems & Financing',
    unit: '% of GDP',
    definition:
      'Level of current health expenditure expressed as a percentage of gross domestic product, covering healthcare goods and services consumed each year (excluding capital investment).',
    methodology:
      'WHO Global Health Expenditure Database (GHED) mapped to the System of Health Accounts (SHA 2011).',
    limitations:
      'Higher GDP share does not automatically equate to equitable access or superior outcomes; out-of-pocket share must be interpreted alongside total spending.',
    isEstimate: 0,
    higherIsBetter: null,
    latestGlobalValue: 10.3,
    latestGlobalPeriod: '2021',
    provenance: 'reference_snapshot',
  },
  {
    id: 'uhc-service-index',
    code: 'SH.UHC.SRVS.CV.XD',
    sourceCode: 'UHC_INDEX_REPORTED',
    sourceId: 'who-gho',
    name: 'UHC service coverage index (SDG 3.8.1)',
    domain: 'Health Systems & Financing',
    unit: 'index (0–100)',
    definition:
      'Composite index (0–100) measuring average coverage of essential health services across reproductive/maternal/child health, infectious diseases, NCDs, and service capacity.',
    methodology:
      'Geometric mean of 14 tracer indicators compiled by WHO and World Bank for SDG Target 3.8 monitoring.',
    limitations:
      'Captures service contact coverage rather than clinical quality or financial risk protection (tracked separately by SDG 3.8.2).',
    isEstimate: 1,
    higherIsBetter: 1,
    latestGlobalValue: 68,
    latestGlobalPeriod: '2021',
    provenance: 'reference_snapshot',
  },
  {
    id: 'tb-incidence',
    code: 'SH.TBS.INCD',
    sourceCode: 'SH.TBS.INCD',
    sourceId: 'who-gho',
    name: 'Incidence of tuberculosis',
    domain: 'Infectious Diseases',
    unit: 'per 100,000 people',
    definition:
      'Estimated number of new and relapse tuberculosis cases arising in a given year, expressed as a rate per 100,000 population.',
    methodology:
      'WHO Global Tuberculosis Programme combining case notifications, inventory studies, and prevalence surveys.',
    limitations:
      'Pandemic disruptions in 2020–2021 reduced diagnostic notifications, widening uncertainty around true incidence.',
    isEstimate: 1,
    higherIsBetter: 0,
    latestGlobalValue: 133,
    latestGlobalPeriod: '2022',
    provenance: 'reference_snapshot',
  },
  {
    id: 'malaria-incidence',
    code: 'SH.MLR.INCD.P3',
    sourceCode: 'SH.MLR.INCD.P3',
    sourceId: 'who-gho',
    name: 'Incidence of malaria (endemic areas)',
    domain: 'Infectious Diseases',
    unit: 'per 1,000 population at risk',
    definition:
      'Number of new cases of malaria in a year per 1,000 population living in areas with active malaria transmission.',
    methodology:
      'WHO World Malaria Report combining routine surveillance with Plasmodium falciparum parasite rate spatial models in high-burden countries.',
    limitations:
      'Only applicable to countries with indigenous malaria transmission; non-endemic countries are explicitly marked unavailable/not applicable rather than zero.',
    isEstimate: 1,
    higherIsBetter: 0,
    latestGlobalValue: 58.4,
    latestGlobalPeriod: '2022',
    provenance: 'reference_snapshot',
  },
];

// Real published historical baseline series (2016–2022) for the 28 countries.
// Format: [countryCode, lifeExp2018, lifeExp2020, lifeExp2022, mmr2020, u5m2018, u5m2022, dtp3_2018, dtp3_2022, hexp2021, uhc2021, tb2022, malaria2022_or_null]
export const OBSERVATION_MATRIX: Array<
  [string, number, number, number, number, number, number, number, number, number, number, number, number | null]
> = [
  ['NGA', 52.6, 52.9, 53.6, 1047, 120.2, 107.2, 57, 62, 4.1, 38, 219, 305.5],
  ['KEN', 62.7, 62.7, 62.1, 530, 44.3, 41.1, 92, 93, 4.5, 53, 237, 67.8],
  ['ZAF', 65.7, 65.3, 61.5, 127, 34.4, 34.5, 85, 85, 8.3, 71, 468, 0.9],
  ['ETH', 64.9, 65.4, 65.6, 267, 54.0, 46.2, 68, 65, 3.2, 35, 126, 46.1],
  ['GHA', 63.9, 64.1, 63.9, 263, 48.2, 42.3, 97, 99, 4.2, 48, 133, 159.0],
  ['USA', 78.6, 77.3, 77.4, 21, 6.5, 6.3, 94, 93, 17.4, 86, 2.9, null],
  ['BRA', 75.1, 74.0, 73.4, 72, 14.9, 14.4, 84, 77, 9.9, 80, 49, 4.1],
  ['CAN', 81.9, 81.7, 81.3, 11, 5.1, 4.9, 91, 92, 12.3, 91, 5.5, null],
  ['MEX', 74.0, 70.1, 74.8, 59, 14.6, 13.0, 88, 83, 6.1, 75, 25, 0.02],
  ['PER', 76.0, 73.7, 73.4, 69, 14.2, 15.6, 84, 82, 6.2, 71, 151, 3.2],
  ['EGY', 71.4, 71.0, 70.2, 17, 21.1, 18.1, 95, 96, 4.6, 70, 9.2, null],
  ['MAR', 74.0, 73.9, 75.0, 72, 20.5, 17.6, 99, 99, 6.0, 69, 93, null],
  ['PAK', 66.5, 66.3, 66.4, 154, 69.0, 61.0, 75, 85, 2.9, 45, 258, 12.1],
  ['JOR', 74.6, 75.2, 74.2, 41, 15.9, 14.2, 96, 93, 7.3, 65, 3.2, null],
  ['GBR', 81.3, 80.4, 82.1, 10, 4.3, 4.0, 94, 93, 12.4, 88, 7.6, null],
  ['DEU', 80.9, 81.0, 80.7, 4, 3.8, 3.6, 91, 91, 12.9, 88, 5.1, null],
  ['FRA', 82.7, 82.2, 82.3, 8, 4.3, 4.4, 96, 96, 12.3, 85, 7.1, null],
  ['NOR', 82.8, 83.2, 82.6, 2, 2.5, 2.2, 96, 97, 9.9, 87, 3.2, null],
  ['CHE', 83.8, 83.1, 83.5, 7, 4.1, 3.8, 96, 96, 11.8, 86, 4.6, null],
  ['IND', 70.7, 70.2, 67.7, 103, 36.6, 29.1, 90, 93, 3.3, 63, 199, 2.7],
  ['THA', 78.7, 79.3, 79.7, 29, 9.2, 8.1, 97, 97, 5.2, 82, 155, 0.7],
  ['IDN', 70.3, 68.8, 68.2, 173, 24.4, 21.3, 85, 85, 3.7, 55, 385, 4.0],
  ['BGD', 72.6, 72.0, 73.7, 123, 32.1, 28.8, 98, 98, 2.4, 52, 221, 0.7],
  ['JPN', 84.2, 84.6, 84.0, 4, 2.5, 2.3, 99, 98, 10.8, 83, 9.2, null],
  ['KOR', 82.6, 83.4, 82.7, 8, 3.2, 2.8, 98, 98, 9.3, 89, 39, 0.02],
  ['AUS', 82.7, 83.2, 83.2, 3, 3.7, 3.7, 95, 94, 10.5, 87, 6.2, null],
  ['VNM', 74.0, 75.4, 74.6, 46, 21.1, 20.3, 95, 88, 4.6, 68, 176, 0.01],
  ['PHL', 71.7, 72.1, 72.2, 78, 28.0, 27.5, 65, 87, 5.9, 58, 638, 0.1],
];

export const DISEASES_TOPICS_SEED = [
  {
    id: 'topic-malaria',
    slug: 'malaria',
    name: 'Malaria',
    category: 'infectious',
    summary:
      'Preventable and treatable parasitic disease transmitted by female Anopheles mosquitoes, remaining heavily concentrated in sub-Saharan Africa.',
    overview:
      'Malaria is an acute febrile illness caused by Plasmodium parasites, transmitted to humans through the bites of infected female Anopheles mosquitoes. Five parasite species cause malaria in humans, with Plasmodium falciparum and Plasmodium vivax posing the greatest public health threat.',
    publicHealthSignificance:
      'Malaria remains one of the leading causes of preventable morbidity and mortality among children under five and pregnant women in endemic regions, creating sustained pressure on rural primary healthcare systems.',
    causesAndTransmission:
      'Primarily transmitted via mosquito vectors whose lifecycle is sensitive to temperature, rainfall, and standing water. Rarely transmitted via blood transfusion or shared needles.',
    symptomsAndWarningSigns:
      'Early symptoms include fever, chills, headache, and myalgia appearing 10–15 days after an infective bite. Severe malaria warning signs—impaired consciousness, respiratory distress, severe anemia, or convulsions—require urgent clinical evaluation.',
    preventionGuidance:
      'Core population-level interventions include insecticide-treated mosquito nets (ITNs), indoor residual spraying, seasonal malaria chemoprevention for eligible children, and WHO-recommended malaria vaccines (RTS,S/AS01 and R21/Matrix-M) in high-transmission settings.',
    globalBurdenContext:
      'Estimated global cases exceeded 249 million in 2022 across 85 malaria-endemic countries, with over 90% of deaths occurring in the African Region.',
    geographicDistribution:
      'Predominantly tropical and subtropical zones in sub-Saharan Africa, parts of South-East Asia, the Eastern Mediterranean, and the Amazon basin.',
    emergencyNote:
      'Educational information only. Anyone with acute fever after visiting a malaria-endemic area should seek prompt diagnostic testing at an accredited medical facility.',
    references: [
      { title: 'World Malaria Report 2023', publisher: 'World Health Organization', url: 'https://www.who.int/teams/global-malaria-programme/reports/world-malaria-report-2023' },
      { title: 'Malaria Fact Sheet & Epidemiology', publisher: 'CDC / Global Health', url: 'https://www.cdc.gov/malaria/' },
    ],
    reviewedBy: 'Editorial Public Health Review Desk (Non-Clinical Reference)',
    lastReviewedAt: '2026-10-15',
  },
  {
    id: 'topic-tuberculosis',
    slug: 'tuberculosis',
    name: 'Tuberculosis',
    category: 'infectious',
    summary:
      'Airborne bacterial infection caused by Mycobacterium tuberculosis requiring sustained diagnostics, treatment completion, and drug-resistance monitoring.',
    overview:
      'Tuberculosis (TB) most commonly affects the lungs (pulmonary TB) but can affect other organs. Many individuals carry latent TB infection without symptoms, while active TB disease is contagious when pulmonary.',
    publicHealthSignificance:
      'TB remains one of the leading infectious killers globally alongside COVID-19, with disproportionate burden in densely populated urban settlements and among immunocompromised populations.',
    causesAndTransmission:
      'Spread through airborne droplets expelled when individuals with active pulmonary TB cough, sneeze, or speak. Risk of progression is elevated by undernutrition, HIV co-infection, diabetes, and tobacco exposure.',
    symptomsAndWarningSigns:
      'Persistent cough lasting more than two weeks, unexplained fever, night sweats, unintentional weight loss, and fatigue. Coughing up blood requires urgent medical assessment.',
    preventionGuidance:
      'Rapid molecular diagnostics, full adherence to prescribed multi-drug regimens, infection-control ventilation in healthcare facilities, BCG vaccination in high-burden infant settings, and preventive therapy for close household contacts.',
    globalBurdenContext:
      'Approximately 10.6 million people fell ill with TB globally in 2022; eight countries account for over two-thirds of estimated global cases.',
    geographicDistribution:
      'Highest incidence concentrates in South-East Asia, Africa, and the Western Pacific, with drug-resistant TB surveillance active worldwide.',
    emergencyNote:
      'This reference is educational and not a diagnostic tool. Persistent respiratory symptoms warrant evaluation by qualified clinicians.',
    references: [
      { title: 'Global Tuberculosis Report 2023', publisher: 'World Health Organization', url: 'https://www.who.int/teams/global-tuberculosis-programme/tb-reports' },
    ],
    reviewedBy: 'Editorial Public Health Review Desk (Non-Clinical Reference)',
    lastReviewedAt: '2026-10-18',
  },
  {
    id: 'topic-hiv',
    slug: 'hiv',
    name: 'HIV & AIDS',
    category: 'infectious',
    summary:
      'Chronic manageable retroviral infection where equitable access to testing, antiretroviral therapy (ART), and viral suppression prevents transmission.',
    overview:
      'Human immunodeficiency virus (HIV) targets CD4 immune cells. With consistent daily antiretroviral therapy, people living with HIV achieve viral suppression, maintain normal life expectancy, and cannot sexually transmit the virus (Undetectable = Untransmittable).',
    publicHealthSignificance:
      'Sustaining universal ART coverage and reducing late-stage diagnosis remain central to global infectious disease targets and maternal-to-child elimination.',
    causesAndTransmission:
      'Transmitted through specific body fluids during unprotected sexual contact, shared injection equipment, unscreened blood products, or vertical transmission during pregnancy, childbirth, or breastfeeding without suppression.',
    symptomsAndWarningSigns:
      'Early acute infection may resemble mild viral illness or remain asymptomatic for years. Opportunistic infections signal advanced immunosuppression if untreated.',
    preventionGuidance:
      'Voluntary confidential testing, pre-exposure prophylaxis (PrEP), post-exposure prophylaxis (PEP), condom access, harm reduction, and universal maternal screening.',
    globalBurdenContext:
      'Roughly 39 million people were living with HIV globally at the end of 2022, with major gains in eastern and southern Africa alongside rising incidence in parts of Eastern Europe and Central Asia.',
    geographicDistribution:
      'Global presence with highest prevalence in sub-Saharan Africa and concentrated epidemics in key populations worldwide.',
    emergencyNote:
      'Educational overview. Contact local public health clinics for confidential HIV testing or urgent PEP assessment within 72 hours of potential exposure.',
    references: [
      { title: 'Global HIV & AIDS Statistics Fact Sheet', publisher: 'UNAIDS', url: 'https://www.unaids.org/en/resources/fact-sheet' },
    ],
    reviewedBy: 'Editorial Public Health Review Desk (Non-Clinical Reference)',
    lastReviewedAt: '2026-10-12',
  },
  {
    id: 'topic-dengue',
    slug: 'dengue',
    name: 'Dengue & Arboviral Disease',
    category: 'infectious',
    summary:
      'Rapidly expanding Aedes-mosquito-borne viral illness amplified by urbanization, global mobility, and warming climate zones.',
    overview:
      'Dengue is caused by four distinct serotypes of dengue virus (DENV 1–4) transmitted by Aedes aegypti and Aedes albopictus mosquitoes.',
    publicHealthSignificance:
      'Reported dengue cases have risen sharply over the past two decades, causing seasonal surges that strain hospital emergency departments across the Americas and Asia.',
    causesAndTransmission:
      'Transmitted by daytime-biting Aedes mosquitoes breeding in domestic water containers and urban standing water.',
    symptomsAndWarningSigns:
      'High fever, severe headache, pain behind the eyes, muscle and joint aches, and rash. Warning signs of severe dengue—persistent vomiting, severe abdominal pain, mucosal bleeding, or lethargy—demand immediate emergency hospital care.',
    preventionGuidance:
      'Source reduction of mosquito breeding containers, community vector surveillance, personal bite protection, and targeted immunization where nationally approved.',
    globalBurdenContext:
      'More than 100 countries are endemic; over 6.5 million cases were reported globally in 2023, with continued elevated transmission in 2024–2026.',
    geographicDistribution:
      'Endemic across Latin America, South-East Asia, the Western Pacific, and expanding in parts of Africa and southern Europe.',
    emergencyNote:
      'Educational guide only. Seek urgent hospital assessment immediately if dengue warning signs develop as fever subsides.',
    references: [
      { title: 'Dengue and Severe Dengue Overview', publisher: 'World Health Organization', url: 'https://www.who.int/news-room/fact-sheets/detail/dengue-and-severe-dengue' },
    ],
    reviewedBy: 'Editorial Public Health Review Desk (Non-Clinical Reference)',
    lastReviewedAt: '2026-11-01',
  },
  {
    id: 'topic-cardiovascular',
    slug: 'cardiovascular-diseases',
    name: 'Cardiovascular Diseases',
    category: 'noncommunicable',
    summary:
      'The leading cause of mortality globally, encompassing ischemic heart disease, stroke, and hypertensive heart conditions.',
    overview:
      'Cardiovascular diseases (CVDs) are disorders of the heart and blood vessels. Over three-quarters of global CVD deaths occur in low- and middle-income countries due to late detection and unequal access to primary prevention.',
    publicHealthSignificance:
      'Reducing premature mortality from CVDs through hypertension detection, sodium reduction, and tobacco control is central to global noncommunicable disease targets.',
    causesAndTransmission:
      'Noncommunicable condition driven by behavioral and metabolic factors: elevated blood pressure, tobacco use, high dietary sodium, dyslipidemia, diabetes, physical inactivity, and fine particulate air pollution.',
    symptomsAndWarningSigns:
      'Often asymptomatic until acute events. Sudden chest pressure, shortness of breath, facial drooping, arm weakness, or slurred speech require immediate local emergency medical services.',
    preventionGuidance:
      'Population-wide tobacco taxation and smoke-free laws, front-of-pack nutrition labeling, accessible blood pressure screening, and essential generic cardiovascular medicines in primary care.',
    globalBurdenContext:
      'CVDs account for an estimated 17.9 million deaths each year—roughly 32% of all global deaths.',
    geographicDistribution:
      'Global, with disproportionately high age-standardized premature mortality in Eastern Europe, Central Asia, South Asia, and parts of sub-Saharan Africa.',
    emergencyNote:
      'If experiencing suspected heart attack or stroke symptoms, contact your local emergency medical number immediately.',
    references: [
      { title: 'Global Report on Hypertension', publisher: 'World Health Organization', url: 'https://www.who.int/publications/i/item/9789240081062' },
    ],
    reviewedBy: 'Editorial Public Health Review Desk (Non-Clinical Reference)',
    lastReviewedAt: '2026-10-20',
  },
  {
    id: 'topic-diabetes',
    slug: 'diabetes',
    name: 'Diabetes Mellitus',
    category: 'noncommunicable',
    summary:
      'Chronic metabolic condition rising rapidly across middle-income regions, requiring early screening and equitable insulin access.',
    overview:
      'Diabetes occurs when the pancreas does not produce sufficient insulin (Type 1) or when the body cannot effectively use insulin (Type 2). Gestational diabetes develops during pregnancy and increases maternal and neonatal risks.',
    publicHealthSignificance:
      'Uncontrolled diabetes drives kidney failure, vision loss, lower-limb amputations, and elevated cardiovascular risk, placing long-term fiscal demands on health systems.',
    causesAndTransmission:
      'Noncommunicable condition influenced by genetics, urban food environments, sedentary work patterns, obesity, and autoimmune mechanisms (Type 1).',
    symptomsAndWarningSigns:
      'Increased thirst, frequent urination, blurred vision, fatigue, and slow-healing wounds. Acute confusion or rapid breathing requires urgent clinical care.',
    preventionGuidance:
      'Type 2 prevention emphasizes supportive food systems, regular physical activity, tobacco cessation, and routine primary-care glycemic screening.',
    globalBurdenContext:
      'Over 537 million adults worldwide were estimated to live with diabetes in 2021, with more than half undiagnosed in lower-resource regions.',
    geographicDistribution:
      'Highest absolute caseloads in Western Pacific, South-East Asia, and Middle East/North Africa.',
    emergencyNote:
      'Educational information only. Diagnostic blood glucose testing and medication adjustments require a licensed clinician.',
    references: [
      { title: 'IDF Diabetes Atlas (10th Edition)', publisher: 'International Diabetes Federation', url: 'https://diabetesatlas.org/' },
    ],
    reviewedBy: 'Editorial Public Health Review Desk (Non-Clinical Reference)',
    lastReviewedAt: '2026-10-08',
  },
  {
    id: 'topic-maternal-health',
    slug: 'maternal-health',
    name: 'Maternal & Newborn Health',
    category: 'public_health_topic',
    summary:
      'Ensuring skilled obstetric care, emergency transport, and equitable antenatal services before, during, and after childbirth.',
    overview:
      'Maternal health encompasses the physical and mental wellbeing of women during pregnancy, childbirth, and the postpartum period. Most maternal deaths are preventable through timely access to skilled birth attendance and emergency obstetric care.',
    publicHealthSignificance:
      'Maternal mortality exhibits the starkest global health equity gap: women in low-income settings face drastically higher lifetime maternal death risk than peers in high-income systems.',
    causesAndTransmission:
      'Major direct causes include severe postpartum hemorrhage, hypertensive disorders (pre-eclampsia/eclampsia), obstetric infections, and complications from unsafe abortion.',
    symptomsAndWarningSigns:
      'Severe headache, visual changes, heavy bleeding, high fever, severe abdominal pain, or reduced fetal movement require immediate obstetric care.',
    preventionGuidance:
      'Continuity of antenatal checkups, iron-folate supplementation, skilled birth attendance, blood transfusion readiness, and postnatal home visits.',
    globalBurdenContext:
      'Approximately 287,000 maternal deaths occurred globally in 2020 (223 per 100,000 live births), nearly 95% in low- and lower-middle-income countries.',
    geographicDistribution:
      'Sub-Saharan Africa and Southern Asia together account for approximately 87% of global maternal mortality.',
    emergencyNote:
      'Seek immediate maternity hospital attention for any obstetric danger signs during pregnancy or within 6 weeks postpartum.',
    references: [
      { title: 'Trends in Maternal Mortality 2000 to 2020', publisher: 'UN MMEIG (WHO/UNICEF/UNFPA/World Bank)', url: 'https://www.who.int/publications/i/item/9789240068759' },
    ],
    reviewedBy: 'Editorial Public Health Review Desk (Non-Clinical Reference)',
    lastReviewedAt: '2026-10-25',
  },
  {
    id: 'topic-immunization',
    slug: 'immunization',
    name: 'Immunization & Vaccine Equity',
    category: 'public_health_topic',
    summary:
      'Routine childhood and life-course immunization programs preventing measles, diphtheria, pertussis, polio, and cervical cancer.',
    overview:
      'Immunization prevents an estimated 3.5 to 5 million deaths each year from vaccine-preventable diseases and represents one of the highest-return public health investments.',
    publicHealthSignificance:
      'Pandemic disruptions created millions of "zero-dose" children who missed basic DTP1/DTP3 and measles vaccinations, triggering localized measles outbreaks.',
    causesAndTransmission:
      'Coverage gaps stem from supply-chain cold-chain bottlenecks, conflict displacement, health worker shortages, and localized vaccine misinformation.',
    symptomsAndWarningSigns:
      'Declining herd immunity rapidly manifests in outbreaks of highly contagious pathogens such as measles and pertussis.',
    preventionGuidance:
      'Catch-up campaigns for zero-dose cohorts, solar cold-chain expansion, community-trusted health worker communication, and digital immunization registries.',
    globalBurdenContext:
      'Global DTP3 coverage stood at 84% in 2022, leaving roughly 14.3 million infants without an initial DTP dose.',
    geographicDistribution:
      'Zero-dose children are heavily concentrated in fragile contexts and underserved urban slums across Africa, South Asia, and Latin America.',
    emergencyNote:
      'Consult national immunization schedules and primary care providers for personal or family vaccination guidance.',
    references: [
      { title: 'WUENIC Immunization Coverage Estimates', publisher: 'UNICEF & WHO', url: 'https://data.unicef.org/topic/child-health/immunization/' },
    ],
    reviewedBy: 'Editorial Public Health Review Desk (Non-Clinical Reference)',
    lastReviewedAt: '2026-11-05',
  },
  {
    id: 'topic-mental-health',
    slug: 'mental-health',
    name: 'Global Mental Health',
    category: 'public_health_topic',
    summary:
      'Integrating depression, anxiety, and psychosocial care into community primary healthcare while closing global treatment gaps.',
    overview:
      'Mental health is an integral component of overall health and wellbeing, yet mental health services remain chronically underfunded—receiving under 2% of median government health budgets globally.',
    publicHealthSignificance:
      'Depressive and anxiety disorders are among the top global causes of years lived with disability, and suicide remains a leading cause of mortality among young people aged 15–29.',
    causesAndTransmission:
      'Shaped by complex interactions of biological vulnerability, socioeconomic stress, trauma, conflict displacement, social isolation, and substance exposure.',
    symptomsAndWarningSigns:
      'Persistent low mood, loss of interest, severe anxiety, sleep disruption, or thoughts of self-harm. Acute suicidal crisis requires immediate confidential crisis support.',
    preventionGuidance:
      'Task-shared community psychological interventions, school-based social-emotional programs, workplace protections, and decriminalization of help-seeking.',
    globalBurdenContext:
      'Roughly 1 in 8 people globally live with a mental health condition, yet over 70% in low-resource settings receive no formal care.',
    geographicDistribution:
      'Universal global need, with particularly acute workforce shortages in low- and middle-income nations.',
    emergencyNote:
      'If you or someone you know is in immediate distress or suicidal crisis, contact your local emergency services or national crisis helpline immediately.',
    references: [
      { title: 'World Mental Health Report', publisher: 'World Health Organization', url: 'https://www.who.int/teams/mental-health-and-substance-use/world-mental-health-report' },
    ],
    reviewedBy: 'Editorial Public Health Review Desk (Non-Clinical Reference)',
    lastReviewedAt: '2026-10-10',
  },
  {
    id: 'topic-climate-health',
    slug: 'climate-and-environmental-health',
    name: 'Climate & Environmental Health',
    category: 'public_health_topic',
    summary:
      'Tracking how extreme heat, air pollution, water insecurity, and shifting vector habitats reshape global public health risks.',
    overview:
      'Environmental factors—ambient and household air pollution, unsafe water and sanitation, heatwaves, and vector habitat shifts—account for roughly one quarter of the global disease burden.',
    publicHealthSignificance:
      'Health systems must adapt infrastructure, heat-action early warning systems, and waterborne disease surveillance to rising climate variability.',
    causesAndTransmission:
      'Exposure to PM2.5 particulate emissions, extreme wet-bulb temperatures, flood-contaminated water supplies, and expanding mosquito ranges.',
    symptomsAndWarningSigns:
      'Heatstroke, acute respiratory exacerbations during pollution or wildfire smoke events, and clusters of diarrheal illness following floods.',
    preventionGuidance:
      'Clean household cooking fuels, urban heat-alert cooling centers, climate-resilient WASH infrastructure, and integrated climate-epidemiological surveillance.',
    globalBurdenContext:
      'Ambient and household air pollution are associated with approximately 6.7 million premature deaths annually worldwide.',
    geographicDistribution:
      'Highest disproportionate vulnerability in South Asia, sub-Saharan Africa, and small island developing states.',
    emergencyNote:
      'Follow local public health advisories during severe air quality alerts, heatwaves, or boil-water notices.',
    references: [
      { title: 'The Lancet Countdown on Health and Climate Change', publisher: 'The Lancet', url: 'https://www.lancetcountdown.org/' },
    ],
    reviewedBy: 'Editorial Public Health Review Desk (Non-Clinical Reference)',
    lastReviewedAt: '2026-11-12',
  },
];

export const PUBLICATIONS_SEED = [
  {
    id: 'pub-who-stats-2024',
    title: 'World Health Statistics 2024: Monitoring Health for the SDGs',
    authors: ['WHO Division of Data, Analytics and Delivery for Impact'],
    institution: 'World Health Organization',
    publicationDate: '2024-05-24',
    topic: 'Mortality & Longevity',
    geographicRelevance: 'Global',
    language: 'English',
    documentType: 'Statistical Report',
    abstract:
      'Annual compilation of health and health-related Sustainable Development Goal indicators across 194 Member States, documenting post-pandemic reversals in global life expectancy and healthy life expectancy.',
    doi: null,
    pmid: null,
    sourceUrl: 'https://www.who.int/publications/i/item/9789240094703',
    citationText: 'World Health Organization. (2024). World Health Statistics 2024: Monitoring health for the SDGs. Geneva: WHO.',
    provenance: 'latest_published',
  },
  {
    id: 'pub-unicef-igme-2024',
    title: 'Levels & Trends in Child Mortality: Report 2023 (UN IGME)',
    authors: ['UN Inter-agency Group for Child Mortality Estimation'],
    institution: 'UNICEF / WHO / World Bank / UN DESA',
    publicationDate: '2024-03-13',
    topic: 'Maternal & Child Health',
    geographicRelevance: 'Global & Sub-Saharan Africa / South Asia',
    language: 'English',
    documentType: 'Statistical Report',
    abstract:
      'Presents the latest UN IGME estimates of under-five, infant, and neonatal mortality through 2022, highlighting that global under-five deaths fell below 5 million for the first time while 64 countries remain off-track for SDG 2030.',
    doi: null,
    pmid: null,
    sourceUrl: 'https://data.unicef.org/resources/levels-and-trends-in-child-mortality-2024/',
    citationText: 'UN IGME. (2024). Levels & Trends in Child Mortality: Report 2023. New York: UNICEF.',
    provenance: 'latest_published',
  },
  {
    id: 'pub-lancet-gbd-2024',
    title: 'Global fertility in 204 countries and territories, 1950–2021, with forecasts to 2100: Global Burden of Disease Study 2021',
    authors: ['GBD 2021 Fertility and Forecasting Collaborators'],
    institution: 'The Lancet / IHME',
    publicationDate: '2024-03-20',
    topic: 'Health Systems & Financing',
    geographicRelevance: 'Global',
    language: 'English',
    documentType: 'Scientific Publication',
    abstract:
      'Comprehensive demographic analysis examining global fertility shifts, maternal health service demands, and long-term healthcare workforce implications across 204 countries and territories.',
    doi: '10.1016/S0140-6736(24)00550-6',
    pmid: '38521087',
    sourceUrl: 'https://pubmed.ncbi.nlm.nih.gov/38521087/',
    citationText: 'GBD 2021 Fertility and Forecasting Collaborators. Lancet. 2024;403(10440):2057-2099. doi:10.1016/S0140-6736(24)00550-6.',
    provenance: 'latest_published',
  },
  {
    id: 'pub-who-tb-2023',
    title: 'Global Tuberculosis Report 2023',
    authors: ['WHO Global Tuberculosis Programme'],
    institution: 'World Health Organization',
    publicationDate: '2023-11-07',
    topic: 'Infectious Diseases',
    geographicRelevance: 'Global / High-Burden Countries',
    language: 'English',
    documentType: 'Research Report',
    abstract:
      'Evaluates global TB diagnosis recovery post-COVID-19, multidrug-resistant TB treatment outcomes, and financing shortfalls relative to End TB Strategy milestones.',
    doi: null,
    pmid: null,
    sourceUrl: 'https://www.who.int/teams/global-tuberculosis-programme/tb-reports/global-tuberculosis-report-2023',
    citationText: 'World Health Organization. (2023). Global Tuberculosis Report 2023. Geneva: WHO.',
    provenance: 'latest_published',
  },
  {
    id: 'pub-lancet-countdown-2024',
    title: 'The 2024 report of the Lancet Countdown on health and climate change',
    authors: ['Romanello M.', 'Walawender M.', 'Hsu S.C.', 'et al.'],
    institution: 'The Lancet Countdown',
    publicationDate: '2024-10-30',
    topic: 'Climate & Environmental Health',
    geographicRelevance: 'Global',
    language: 'English',
    documentType: 'Scientific Publication',
    abstract:
      'Tracks 56 indicators linking anthropogenic climate change with heat-related mortality, vector transmission suitability (dengue and malaria), food insecurity, and health system adaptation.',
    doi: '10.1016/S0140-6736(24)01822-1',
    pmid: '39488222',
    sourceUrl: 'https://pubmed.ncbi.nlm.nih.gov/39488222/',
    citationText: 'Romanello M, et al. The 2024 report of the Lancet Countdown on health and climate change. Lancet. 2024. doi:10.1016/S0140-6736(24)01822-1.',
    provenance: 'latest_published',
  },
  {
    id: 'pub-wb-uhc-2023',
    title: 'Tracking Universal Health Coverage: 2023 Global Monitoring Report',
    authors: ['World Health Organization', 'World Bank'],
    institution: 'WHO & World Bank',
    publicationDate: '2023-09-18',
    topic: 'Health Systems & Financing',
    geographicRelevance: 'Global',
    language: 'English',
    documentType: 'Policy Brief',
    abstract:
      'Joint monitoring report demonstrating stagnation in SDG 3.8.1 service coverage index since 2015 alongside rising catastrophic out-of-pocket health spending affecting 1 billion people.',
    doi: null,
    pmid: null,
    sourceUrl: 'https://www.who.int/publications/i/item/9789240080379',
    citationText: 'WHO & World Bank. (2023). Tracking Universal Health Coverage: 2023 Global Monitoring Report.',
    provenance: 'latest_published',
  },
];

export const CAMPAIGNS_SEED = [
  {
    id: 'camp-amr-2026',
    title: 'Global Antimicrobial Resistance Stewardship & Surveillance Initiative',
    organizingInstitution: 'Multilateral Public Health Coalition',
    category: 'Antimicrobial resistance',
    description:
      'Year-round international surveillance and educational initiative promoting appropriate antibiotic prescribing, laboratory susceptibility reporting, and One Health stewardship.',
    targetAudience: 'Clinicians, hospital pharmacists, veterinary health agencies, and the general public',
    geographicCoverage: 'Global (190+ jurisdictions)',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    officialUrl: 'https://www.who.int/campaigns/world-amr-awareness-week',
    relatedTopics: ['Tuberculosis', 'Health Systems'],
    imageUrl: '/src/assets/images/research_microbiology_lab_1796658869373.jpg',
  },
  {
    id: 'camp-immunization-catchup-2026',
    title: 'Big Catch-Up Childhood Immunization Continuity Drive',
    organizingInstitution: 'WHO, UNICEF, Gavi & National Ministries',
    category: 'Immunization awareness',
    description:
      'Coordinated multi-year effort to restore routine DTP3, measles, and polio immunization coverage among children missed during recent health system disruptions.',
    targetAudience: 'Parents, community health workers, and district immunization officers',
    geographicCoverage: 'Priority zero-dose countries across Africa, South-East Asia, and Americas',
    startDate: '2024-04-01',
    endDate: '2027-04-30',
    officialUrl: 'https://www.unicef.org/immunization',
    relatedTopics: ['Immunization & Vaccine Equity', 'Maternal & Newborn Health'],
    imageUrl: '/src/assets/images/campaign_immunization_clinic_1796658869494.jpg',
  },
  {
    id: 'camp-world-health-day-2027',
    title: 'World Health Day 2027: Resilient Primary Care & Climate Preparedness',
    organizingInstitution: 'International Public Health Observance Network',
    category: 'Environmental health',
    description:
      'Upcoming annual global observance mobilizing ministries of health, universities, and municipal authorities around climate-resilient primary healthcare infrastructure.',
    targetAudience: 'Policymakers, public health educators, and civic institutions',
    geographicCoverage: 'Global',
    startDate: '2027-04-07',
    endDate: '2027-04-07',
    officialUrl: 'https://www.who.int/campaigns/world-health-day',
    relatedTopics: ['Climate & Environmental Health'],
    imageUrl: '/src/assets/images/education_community_workshop_1796658870152.jpg',
  },
  {
    id: 'camp-world-malaria-2026',
    title: 'World Malaria Day 2026: Accelerating Vector Control & Vaccine Rollout',
    organizingInstitution: 'RBM Partnership & National Malaria Control Programmes',
    category: 'Malaria prevention',
    description:
      'Completed 2026 annual campaign highlighting deployment of dual-ingredient bed nets and early national immunization integration of malaria vaccines.',
    targetAudience: 'Endemic country health ministries, researchers, and donor agencies',
    geographicCoverage: 'Endemic regions across Africa, South-East Asia, and Americas',
    startDate: '2026-04-25',
    endDate: '2026-04-25',
    officialUrl: 'https://endmalaria.org/',
    relatedTopics: ['Malaria'],
    imageUrl: null,
  },
  {
    id: 'camp-mental-health-2026',
    title: 'World Mental Health Day 2026: Community Psychosocial Access',
    organizingInstitution: 'World Federation for Mental Health & Global Partners',
    category: 'Mental health awareness',
    description:
      'Completed October 2026 international awareness campaign focusing on integrating mental health screening into routine primary healthcare.',
    targetAudience: 'Community organizations, employers, educators, and clinicians',
    geographicCoverage: 'Global',
    startDate: '2026-10-10',
    endDate: '2026-10-10',
    officialUrl: 'https://wfmh.global/',
    relatedTopics: ['Global Mental Health'],
    imageUrl: null,
  },
];

export const NEWS_ARTICLES_SEED = [
  {
    id: 'news-1',
    headline: 'UN IGME Reports Historic Milestone as Global Under-Five Deaths Drop Below 5 Million, Though Equity Gaps Persist',
    summary:
      'New interagency child mortality estimates confirm sustained long-term reductions in under-five mortality, while warning that sub-Saharan Africa and fragile contexts require accelerated maternal and neonatal investment.',
    publisher: 'UNICEF / UN IGME',
    publishedAt: '2026-03-14',
    category: 'Global health',
    sourceType: 'official_announcement',
    regionOrCountry: 'Global',
    originalUrl: 'https://data.unicef.org/topic/child-survival/under-five-mortality/',
    verificationNote: 'Official interagency statistical release based on verified UN IGME methodology.',
  },
  {
    id: 'news-2',
    headline: 'Lancet Countdown Analysis Documents Expanding Vector Suitability for Dengue Across Americas and Southern Europe',
    summary:
      'Peer-reviewed environmental epidemiology tracking climate suitability indicates longer seasonal transmission windows for Aedes mosquitoes in densely populated urban corridors.',
    publisher: 'The Lancet Countdown',
    publishedAt: '2026-09-22',
    category: 'Research',
    sourceType: 'research_update',
    regionOrCountry: 'Americas / Europe',
    originalUrl: 'https://www.lancetcountdown.org/',
    verificationNote: 'Peer-reviewed scientific indicator update; summarizes climate-health correlation rather than individual clinical risk.',
  },
  {
    id: 'news-3',
    headline: 'World Bank & WHO Joint UHC Review Highlights Out-of-Pocket Financial Protection Pressures',
    summary:
      'Financing indicators from the System of Health Accounts show that catastrophic household spending on essential medicines remains a primary barrier to universal health coverage in lower-middle-income nations.',
    publisher: 'World Bank Open Data / WHO GHED',
    publishedAt: '2026-06-18',
    category: 'Health systems',
    sourceType: 'official_announcement',
    regionOrCountry: 'Global',
    originalUrl: 'https://www.who.int/data/gho/data/themes/health-financing',
    verificationNote: 'Official institutional statistical update.',
  },
  {
    id: 'news-4',
    headline: 'Editorial Brief: Why Comparing Raw Disease Incidence Across Countries Requires Denominator & Surveillance Context',
    summary:
      'GHI data governance note explaining how testing availability, civil registration completeness, and age structure influence cross-country statistical comparisons.',
    publisher: 'Global Health Intelligence Editorial Desk',
    publishedAt: '2026-11-10',
    category: 'Health policy',
    sourceType: 'editorial_summary',
    regionOrCountry: 'Global Methodology',
    originalUrl: '/methodology',
    verificationNote: 'Independent educational summary; not official medical or governmental guidance.',
  },
  {
    id: 'news-5',
    headline: 'Pan-American Health Agencies Expand Integrated Arbovirus Early-Warning Dashboards Ahead of Rainy Season',
    summary:
      'Regional ministries of health in Brazil, Peru, and Mexico are coordinating weekly entomological and hospital-bed occupancy reporting to anticipate seasonal dengue surges.',
    publisher: 'Regional Public Health Reporting Digest',
    publishedAt: '2026-11-28',
    category: 'Disease surveillance',
    sourceType: 'third_party_reporting',
    regionOrCountry: 'Americas',
    originalUrl: 'https://www.paho.org/en/topics/dengue',
    verificationNote: 'Third-party regional surveillance digest; consult national health ministries for local advisories.',
  },
];

export const EDUCATIONAL_RESOURCES_SEED = [
  {
    id: 'edu-life-expectancy',
    slug: 'understanding-period-life-expectancy',
    title: 'How Period Life Expectancy Is Calculated — And What It Does Not Mean',
    resourceType: 'Public Health Explainer',
    audience: 'General Public',
    topic: 'Mortality & Longevity',
    summary:
      'An accessible guide to reading life expectancy tables, understanding why infant mortality shifts national averages, and why 2020–2021 dips reflect period mortality shocks.',
    content:
      'Period life expectancy at birth summarizes the mortality profile of a population in a single calendar year. It answers a hypothetical question: how long would a newborn live if every age-specific mortality rate observed today stayed unchanged for their entire lifetime? Because it weights early-life deaths heavily, reductions in infant and under-five mortality drive rapid gains in national life expectancy. Conversely, acute mortality spikes—such as pandemics or heatwaves—cause temporary declines in period life expectancy without meaning an individual cohort will necessarily lose those years if conditions normalize.',
    clinicalDisclaimer: 'Educational public health literacy resource. Not medical advice.',
    citations: [
      { label: 'Our World in Data: Life Expectancy Explainer', url: 'https://ourworldindata.org/life-expectancy' },
      { label: 'UN World Population Prospects Methodology', url: 'https://population.un.org/wpp/' },
    ],
    imageUrl: '/src/assets/images/education_community_workshop_1796658870152.jpg',
    lastReviewedAt: '2026-10-22',
  },
  {
    id: 'edu-missing-data',
    slug: 'why-missing-data-never-means-zero',
    title: 'Epidemiological Literacy: Why Missing Surveillance Data Never Means Zero Cases',
    resourceType: 'Beginner Guide',
    audience: 'Students & Educators',
    topic: 'Health Systems & Financing',
    summary:
      'Learn how under-reporting, diagnostic capacity, and non-endemic status differ in international health datasets.',
    content:
      'When exploring global maps or cross-country tables, empty cells can arise for fundamentally different reasons. In non-endemic high-income countries, a blank entry for malaria incidence reflects absence of indigenous transmission, whereas in conflict-affected regions an empty cell for civil registration reflects disrupted reporting infrastructure. Treating missing observations as zero creates dangerous illusions of safety and distorts resource allocation. Responsible public health dashboards explicitly distinguish verified zeros from unavailable or unapplicable values.',
    clinicalDisclaimer: 'Educational public health literacy resource. Not medical advice.',
    citations: [
      { label: 'WHO Global Health Estimates Technical Paper', url: 'https://www.who.int/data/global-health-estimates' },
    ],
    imageUrl: '/src/assets/images/hero_epidemiology_institute_1796658868041.jpg',
    lastReviewedAt: '2026-11-02',
  },
  {
    id: 'edu-immunization-herd',
    slug: 'herd-immunity-and-dtp3-benchmark',
    title: 'Why DTP3 Coverage Is Used as a Global Benchmark for Primary Care Strength',
    resourceType: 'Learning Module',
    audience: 'Health Communicators',
    topic: 'Immunization',
    summary:
      'Explains why the third dose of diphtheria-tetanus-pertussis vaccine tracks health system continuity better than single-contact campaigns.',
    content:
      'Unlike one-off mass vaccination drives, completing the three-dose DTP series during infancy requires three separate scheduled visits to a functioning primary care clinic, reliable vaccine cold-chain logistics, and community trust. Consequently, WHO and UNICEF track DTP3 coverage among 12-to-23-month-old children as a core tracer indicator for overall routine health system performance and Universal Health Coverage.',
    clinicalDisclaimer: 'Educational public health literacy resource. Consult national immunization guidelines for personal care.',
    citations: [
      { label: 'UNICEF WUENIC Methodology', url: 'https://data.unicef.org/topic/child-health/immunization/' },
    ],
    imageUrl: '/src/assets/images/campaign_immunization_clinic_1796658869494.jpg',
    lastReviewedAt: '2026-10-30',
  },
  {
    id: 'edu-glossary',
    slug: 'public-health-statistical-glossary',
    title: 'Essential Public Health Statistics Glossary: Incidence, Prevalence, MMR & DALYs',
    resourceType: 'Glossary',
    audience: 'General Public',
    topic: 'Mortality & Longevity',
    summary:
      'Plain-language definitions of core epidemiological terms used throughout research briefs and global indicator tables.',
    content:
      'Incidence measures new cases arising in a defined time window (e.g., per 100,000 people per year), showing transmission speed or new risk. Prevalence measures all existing cases (new plus ongoing) at a point in time, reflecting chronic care demand. Maternal Mortality Ratio (MMR) tracks maternal deaths per 100,000 live births, measuring obstetric safety. Out-of-pocket expenditure captures direct household payments at point of care, a key measure of financial hardship.',
    clinicalDisclaimer: 'Educational glossary for interpreting population-level statistics.',
    citations: [
      { label: 'World Bank Health Indicators Metadata', url: 'https://databank.worldbank.org/source/health-nutrition-and-population-statistics' },
    ],
    imageUrl: null,
    lastReviewedAt: '2026-11-15',
  },
];
