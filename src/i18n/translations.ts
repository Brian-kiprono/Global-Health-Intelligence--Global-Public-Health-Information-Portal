export type SupportedLanguage = 'en' | 'fr' | 'es' | 'ar';

export interface LanguageConfig {
  code: SupportedLanguage;
  label: string;
  dir: 'ltr' | 'rtl';
  reviewNote: string;
}

export const SUPPORTED_LANGUAGES: LanguageConfig[] = [
  { code: 'en', label: 'English', dir: 'ltr', reviewNote: 'Primary editorial language' },
  { code: 'fr', label: 'Français (UI)', dir: 'ltr', reviewNote: 'Navigation shell localized; scientific records remain in verified English' },
  { code: 'es', label: 'Español (UI)', dir: 'ltr', reviewNote: 'Navigation shell localized; scientific records remain in verified English' },
  { code: 'ar', label: 'العربية (RTL UI)', dir: 'rtl', reviewNote: 'RTL layout & navigation shell; scientific records remain in verified English' },
];

const DICTIONARY: Record<SupportedLanguage, Record<string, string>> = {
  en: {
    brand: 'Global Health Intelligence',
    navDashboard: 'Observatory',
    navCountries: 'Countries',
    navTopics: 'Topics',
    navResearch: 'Research',
    navExplore: 'Explore',
    signIn: 'Sign In',
    account: 'Account',
    heroHeadline: 'Understanding Global Health. Advancing Better Futures.',
    heroSubhead:
      'Explore verifiable public health indicators, country intelligence profiles, scientific publications, and evidence-based health guidance from international institutions.',
    ctaDashboard: 'Explore Global Observatory',
    ctaCountries: 'Browse Country Profiles',
    ctaResearch: 'Discover Research',
    disclaimerBanner:
      'Independent public health information portal for research and education. Not affiliated with WHO or UNICEF, and not a substitute for clinical medical care.',
  },
  fr: {
    brand: 'Global Health Intelligence',
    navDashboard: 'Observatoire',
    navCountries: 'Pays',
    navTopics: 'Sujets',
    navResearch: 'Recherche',
    navExplore: 'Explorer',
    signIn: 'Connexion',
    account: 'Compte',
    heroHeadline: 'Comprendre la santé mondiale. Construire un avenir meilleur.',
    heroSubhead:
      'Explorez des indicateurs de santé publique vérifiables, des profils nationaux, des publications scientifiques et des ressources éducatives.',
    ctaDashboard: 'Explorer l’Observatoire',
    ctaCountries: 'Profils des pays',
    ctaResearch: 'Découvrir la recherche',
    disclaimerBanner:
      'Portail indépendant d’information en santé publique à visée éducative. Sans affiliation avec l’OMS ou l’UNICEF.',
  },
  es: {
    brand: 'Global Health Intelligence',
    navDashboard: 'Observatorio',
    navCountries: 'Países',
    navTopics: 'Temas',
    navResearch: 'Investigación',
    navExplore: 'Explorar',
    signIn: 'Iniciar sesión',
    account: 'Cuenta',
    heroHeadline: 'Comprender la salud global. Impulsar mejores futuros.',
    heroSubhead:
      'Explore indicadores de salud pública verificables, perfiles de países, publicaciones científicas y recursos educativos.',
    ctaDashboard: 'Explorar Observatorio',
    ctaCountries: 'Perfiles de países',
    ctaResearch: 'Descubrir investigación',
    disclaimerBanner:
      'Portal independiente de información de salud pública para investigación y educación. Sin afiliación con la OMS ni UNICEF.',
  },
  ar: {
    brand: 'Global Health Intelligence',
    navDashboard: 'المرصد',
    navCountries: 'الدول',
    navTopics: 'الموضوعات',
    navResearch: 'الأبحاث',
    navExplore: 'استكشاف',
    signIn: 'تسجيل الدخول',
    account: 'الحساب',
    heroHeadline: 'فهم الصحة العالمية. نحو مستقبل أفضل.',
    heroSubhead:
      'استكشف مؤشرات الصحة العامة الموثقة، والملفات الصحية للدول، والأبحاث العلمية، والمواد التوعوية.',
    ctaDashboard: 'استكشاف المرصد العالمي',
    ctaCountries: 'تصفح ملفات الدول',
    ctaResearch: 'استكشاف الأبحاث',
    disclaimerBanner:
      'منصة مستقلة لمعلومات الصحة العامة لأغراض البحث والتعليم، وليست تابعة لمنظمة الصحة العالمية أو اليونيسف.',
  },
};

export function t(lang: SupportedLanguage, key: string): string {
  return DICTIONARY[lang]?.[key] ?? DICTIONARY.en[key] ?? key;
}
