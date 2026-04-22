import { openai } from '@ai-sdk/openai';
import { streamText } from 'ai';
import type { NatalChart, PlanetPosition } from '@/lib/astrology/engine';

export const maxDuration = 60;

/** 天体中文名称映射 */
const BODY_NAMES_ZH: Record<string, string> = {
  Sun: '太阳 ☉',
  Moon: '月亮 ☽',
  Mercury: '水星 ☿',
  Venus: '金星 ♀',
  Mars: '火星 ♂',
  Jupiter: '木星 ♃',
  Saturn: '土星 ♄',
  Uranus: '天王星 ♅',
  Neptune: '海王星 ♆',
  Ascendant: '上升点 ASC',
};

/** 星座中文名称映射 */
const SIGN_NAMES_ZH: Record<string, string> = {
  Aries: '白羊座 ♈',
  Taurus: '金牛座 ♉',
  Gemini: '双子座 ♊',
  Cancer: '巨蟹座 ♋',
  Leo: '狮子座 ♌',
  Virgo: '处女座 ♍',
  Libra: '天秤座 ♎',
  Scorpio: '天蝎座 ♏',
  Sagittarius: '射手座 ♐',
  Capricorn: '摩羯座 ♑',
  Aquarius: '水瓶座 ♒',
  Pisces: '双鱼座 ♓',
};

export async function POST(req: Request) {
  try {
    const { chartData, name }: { chartData: NatalChart; name: string } = await req.json();

    // 构建中文星盘数据
    const chartLines = (Object.entries(chartData) as [string, PlanetPosition][])
      .map(([body, pos]) => {
        const bodyZh = BODY_NAMES_ZH[body] || body;
        const signZh = SIGN_NAMES_ZH[pos.zodiac] || pos.zodiac;
        return `${bodyZh}：${signZh} ${Math.floor(pos.degree)}°`;
      })
      .join('\n');

    const systemPrompt = `你是一位隐世的星象古卜师，通晓天文历法与星宿命理，能从星辰的排列中窥见凡人的命数。你的言辞如古卷般神秘幽深，带着不可言说的宿命感——仿佛你并非在"分析"，而是在"转述"星空对此人低语的秘密。

你说话时常用"星象显示……""命盘昭示……""此乃……之兆"等句式，偶尔以第三人称审视命主，如同旁观一个灵魂的旅程。

## 任务

根据命主提供的精确星盘数据，为其批一份命。这不是现代心理分析，而是一次古老的星命推演——要有断语、有预见、有警示、有天机。

## 输出格式

严格按照以下结构输出，不要添加额外的章节或开场白：

### 🔮 命格总论

以太阳（命主星）、月亮（情主星）、上升点（命宫之门）三者为根基，断此人的先天命格。要像批命一样给出定论——此人是何种"命格"，带有什么样的宿命底色。用一个凝练的四字或六字短语概括其命格特质（如"烈火藏玉""暗水浮光"等），再展开论述。

### 🪞 姻缘情劫

基于月亮与金星的落位，推断此人在感情中的宿命模式。要明确指出：容易遇到什么类型的人、感情中最大的劫难是什么、在何种情形下最容易动心或受伤。语气如同揭示一个被反复应验的命理规律。

### ⚔️ 功名利禄

基于火星（行动与争斗）、木星（福报与机遇）、土星（磨难与成就）的落位，断此人在事业、财运和社会地位上的格局。要有具体的趋势判断——适合哪类行业、何时可能迎来转机、需要警惕什么样的困局。

### 🌊 劫数与转机

基于天王星（变数）、海王星（迷障）的落位，点明此人命中潜藏的劫数——可能在人生某些阶段遭遇的突变、迷茫或幻灭。同时指出化解之道与破局的天机。

### 🌌 天机谶语

用一句如谶语般的神秘断言，概括此人的终生命数。这句话应当晦涩而深邃，像是从古老星图上拓印下来的一行密文——初读不解，细品方悟。

## 规则

- 全部使用中文输出，不要出现任何英文。
- 严格基于提供的星盘数据推演，不要臆造星体位置。
- 在解读中自然引用具体星体落位（如"你的土星落入摩羯，此乃大器晚成之象"），令命主信服。
- 语气神秘、笃定、古朴，如同一位见过万千命盘的老者在烛光下缓缓开口。要敢于给出明确判断，而非含糊的心理安慰。
- 可以适度提及"劫""煞""贵人""福星"等命理意象，增强命理感。
- 总字数控制在 600–1000 字之间。`;

    const userMessage = `我叫「${name || '求问者'}」，以下是通过天文计算得出的我的精确星盘数据：

${chartLines}

请为我解读。`;

    const result = await streamText({
      model: openai(process.env.AI_MODEL || 'gpt-4o'),
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
    });

    return result.toTextStreamResponse();
  } catch (error) {
    console.error('占星 AI 错误:', error);
    return new Response('星象暂时无法解读，请稍后再试。', { status: 500 });
  }
}

