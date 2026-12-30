import { escapeHtml } from './security';

/**
 * Convert game's custom markup to safe HTML
 *
 * Game format: <color=#hex>text</color>
 * HTML format: <span class="game-color" style="color:#hex">text</span>
 *
 * Security: This function sanitizes the output to prevent XSS attacks.
 * Only allows <span style="color:#hex"> and <br> tags.
 *
 * Note: The "game-color" class allows CSS to adjust colors for light mode
 * (game colors are designed for dark backgrounds).
 *
 * Handles nested color tags by processing iteratively from innermost to outermost.
 */
export function formatDescription(text: string | null | undefined): string {
  if (!text) return '';

  let formatted = text;

  // Step 1: Extract and preserve br tags first
  const brPlaceholder = '__BR_TAG__';
  formatted = formatted.replace(/<br\s*\/?>/gi, brPlaceholder);

  // Step 2: Process color tags iteratively from innermost to outermost
  // Use simple non-greedy regex - it naturally matches innermost first
  // Keep applying until no more color tags remain
  const colorTagRegex = /<color=(#[0-9a-fA-F]{6})>([\s\S]*?)<\/color>/gi;
  let maxIterations = 10; // Safety limit for deeply nested tags

  while (maxIterations-- > 0 && colorTagRegex.test(formatted)) {
    colorTagRegex.lastIndex = 0; // Reset regex state
    formatted = formatted.replace(
      colorTagRegex,
      (_match, hex, content) => {
        if (/^#[0-9a-fA-F]{6}$/.test(hex)) {
          return `<span class="game-color" style="color:${hex}">${content}</span>`;
        }
        return content;
      }
    );
  }

  // Step 3: Escape any remaining untrusted HTML (but preserve our safe spans)
  // Extract our safe spans first
  const safeSpans: string[] = [];
  formatted = formatted.replace(
    /<span class="game-color" style="color:#[0-9a-fA-F]{6}">([^]*?)<\/span>/gi,
    (match) => {
      const placeholder = `__SPAN_${safeSpans.length}__`;
      safeSpans.push(match);
      return placeholder;
    }
  );

  // Escape remaining HTML using single-pass escaping
  formatted = escapeHtml(formatted);

  // Restore br tags
  formatted = formatted.replace(/__BR_TAG__/g, '<br />');

  // Restore safe spans
  safeSpans.forEach((span, i) => {
    formatted = formatted.replace(`__SPAN_${i}__`, span);
  });

  return formatted;
}



/**
 * Strip all HTML/markup tags from text
 */
export function stripTags(text: string | null | undefined): string {
  if (!text) return '';
  let result = text;
  let previous: string;
  do {
    previous = result;
    result = result.replace(/<[^>]*>/g, '');
  } while (result !== previous);
  return result;
}

/**
 * Format rarity as star string
 */
export function formatRarity(rarity: number): string {
  return '★'.repeat(rarity);
}

/**
 * Format large numbers with commas
 */
export function formatNumber(num: number): string {
  return num.toLocaleString();
}

/**
 * Format date string for display
 */
export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return 'Unknown';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return 'Unknown';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

/**
 * Format date with time
 */
export function formatDateTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/**
 * Get attribute display color
 */
export function getAttributeColor(attribute: string): string {
  const colors: Record<string, string> = {
    'Divina': '#FFD700',
    'Anima': '#FF6B6B',
    'Phantasma': '#9B59B6'
  };
  return colors[attribute] || '#888888';
}

/**
 * Get type display color
 */
export function getTypeColor(type: string): string {
  const colors: Record<string, string> = {
    'Melee': '#E74C3C',
    'Ranged': '#3498DB',
    'Healer': '#2ECC71',
    'Assist': '#F39C12'
  };
  return colors[type] || '#888888';
}

/**
 * Get rarity display color
 */
export function getRarityColor(rarity: number): string {
  const colors: Record<number, string> = {
    1: '#9E9E9E',
    2: '#8BC34A',
    3: '#2196F3',
    4: '#9C27B0',
    5: '#FF9800'
  };
  return colors[rarity] || '#888888';
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
}

/**
 * Skill data from skills.json
 */
export interface SkillData {
  descId: string;
  ie: string; // immediate effect: "ATK<1300,38>" or "HEAL<290,10>"
  de: string; // debuff/effect: "STUN<5>;HIT<15.00%,0.43%>"
  ml: number; // max level
  slv1: number; // skill level 1 value
  slvup: number; // skill level up value
  [key: string]: unknown;
}

/**
 * Get max skill level based on card rarity
 * 5★=90, 4★=80, 3★=70, 2★=60, 1★=50
 */
function getMaxLevelForRarity(rarity: number): number {
  switch (rarity) {
    case 5: return 90;
    case 4: return 80;
    case 3: return 70;
    case 2: return 60;
    case 1: return 50;
    default: return 70; // Default fallback
  }
}

/**
 * Parse skill effect string to extract values at a given level
 * Format: "ATK<base,perLevel>" or "HEAL<base,perLevel>"
 */
export function parseValue(ie: string, level: number = 1): string | null {
  if (!ie || ie === 'none') return null;

  // Match patterns like ATK<1300,38> or HEAL<290,10>
  const match = ie.match(/(?:ATK|HEAL)<(\d+(?:\.\d+)?),(\d+(?:\.\d+)?)>/);
  if (match) {
    const baseValue = parseFloat(match[1]);
    const perLevel = parseFloat(match[2]);
    const value = Math.round(baseValue + perLevel * (level - 1));
    return value.toLocaleString();
  }
  return null;
}

/**
 * Parse skill effect string to extract probability at a given level
 * Format: "STUN<5>;HIT<15.00%,0.43%>"
 */
export function parseProbability(de: string, level: number = 1): string | null {
  if (!de || de === 'none') return null;

  // Match patterns like HIT<15.00%,0.43%>
  const match = de.match(/HIT<([\d.]+)%,([\d.]+)%>/);
  if (match) {
    const baseProb = parseFloat(match[1]);
    const perLevel = parseFloat(match[2]);
    const prob = baseProb + perLevel * (level - 1);
    // Round to 2 decimal places if needed, otherwise show whole number
    const formattedProb = prob % 1 === 0 ? prob.toString() : prob.toFixed(2);
    return `${formattedProb}%`;
  }
  return null;
}

/**
 * Parse skill effect string to extract delay/debuff value at a given level
 * Format: "DEFENSE<-350,-12,8>" or "ATK<-23.00%,-0.94%,8>"
 */
export function parseDelay(de: string, level: number = 1): string | null {
  if (!de || de === 'none') return null;

  // Match patterns like DEFENSE<-350,-12,8> or ATK<-23.00%,-0.94%,8> or POISON<5.0%,0.14%,5>
  // The pattern is: EFFECT<base,perLevel,duration>
  const match = de.match(/(?:DEFENSE|ATK|SPD|SHIELD|POISON|CHIT)<(-?[\d.]+)(%?),(-?[\d.]+)(%?),(\d+)>/);
  if (match) {
    const baseValue = Math.abs(parseFloat(match[1]));
    const perLevel = Math.abs(parseFloat(match[3]));
    const isPercent = match[2] === '%';
    const value = baseValue + perLevel * (level - 1);
    // Round appropriately based on type
    if (isPercent) {
      const formattedVal = value % 1 === 0 ? value.toString() : value.toFixed(2);
      return `${formattedVal}%`;
    }
    return Math.round(value).toLocaleString();
  }
  return null;
}

/**
 * Values for a skill's {value}, {probability}, and {delay1} placeholders at
 * `level` (default: MLB max level). Level boosts past max keep scaling.
 * Shared by the English render and the client-side locale patch.
 */
export function getSkillPlaceholderValues(
  skillData?: SkillData | null,
  rarity: number = 5, // Default to 5★ for max values
  level?: number
): Record<string, string> {
  const values: Record<string, string> = {};
  if (!skillData) return values;
  const maxLevel = level ?? getMaxLevelForRarity(rarity);
  const value = parseValue(skillData.ie, maxLevel);
  if (value) values.value = value;
  const probability = parseProbability(skillData.de, maxLevel);
  if (probability) values.probability = probability;
  const delay = parseDelay(skillData.de, maxLevel);
  if (delay) values.delay1 = delay;
  return values;
}

/**
 * Format skill description by substituting {value}, {probability}, and {delay1} placeholders
 * Uses max level values based on card rarity
 */
export function formatSkillDescription(
  description: string,
  skillData?: SkillData | null,
  rarity: number = 5, // Default to 5★ for max values
  level?: number
): string {
  if (!description) return '';

  let formatted = description;
  for (const [key, val] of Object.entries(getSkillPlaceholderValues(skillData, rarity, level))) {
    formatted = formatted.replaceAll(`{${key}}`, val);
  }

  // Apply color formatting
  return formatDescription(formatted);
}
