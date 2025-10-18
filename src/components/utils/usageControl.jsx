// Controle de uso para usuários anônimos
const MAX_FREE_USES = 5;
const STORAGE_KEY = 'manequimia_anonymous_usage';

export const getAnonymousUsage = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return { transform: 0, marketing: 0, total: 0 };
    }
    return JSON.parse(stored);
  } catch (error) {
    return { transform: 0, marketing: 0, total: 0 };
  }
};

export const incrementAnonymousUsage = (feature) => {
  const usage = getAnonymousUsage();
  
  if (feature === 'transform') {
    usage.transform = (usage.transform || 0) + 1;
  } else if (feature === 'marketing') {
    usage.marketing = (usage.marketing || 0) + 1;
  }
  
  usage.total = (usage.transform || 0) + (usage.marketing || 0);
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(usage));
  
  return usage;
};

export const canUseFeature = () => {
  const usage = getAnonymousUsage();
  return usage.total < MAX_FREE_USES;
};

export const getRemainingUses = () => {
  const usage = getAnonymousUsage();
  return Math.max(0, MAX_FREE_USES - usage.total);
};

export const resetAnonymousUsage = () => {
  localStorage.removeItem(STORAGE_KEY);
};