import { query } from '../config/db.js';
import { config } from '../config/env.js';

const USD_TO_INR_RATE = 83;
function toINR(usdAmount) {
  return Math.round((Number(usdAmount) * USD_TO_INR_RATE) / 100) * 100;
}

export async function processChatRequest(userMessage) {
  const msg = (userMessage || '').toLowerCase().trim();

  // Optional external LLM if explicitly configured
  if (config.aiApiKey && config.aiApiKey.length > 10 && config.aiProvider === 'gemini') {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${config.aiApiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `You are Exploria Concierge, a warm editorial travel assistant for India adventures. Keep replies concise and helpful: ${userMessage}` }] }]
          })
        }
      );
      if (response.ok) {
        const data = await response.json();
        const reply = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (reply) return { reply, packages: [], suggestedActions: ['Explore Packages', 'Check Weather', 'Match a Guide'], source: 'Gemini AI' };
      }
    } catch {
      console.warn('[ChatService] AI provider unavailable, using built-in Exploria Concierge.');
    }
  }

  // Helper to return formatted package mini-cards from DB
  async function loadPackages(whereSql = '', params = [], limit = 2) {
    const rows = await query(
      `SELECT p.id, p.title, p.price, p.duration_days, p.rating, p.difficulty, p.cover_image, p.best_season, d.name AS destination_name
       FROM packages p
       JOIN destinations d ON p.destination_id = d.id
       ${whereSql}
       ORDER BY p.rating DESC
       LIMIT ?`,
      [...params, limit]
    );
    return rows.map(p => ({ ...p, price_inr: toINR(p.price) }));
  }

  if (msg.includes('goa') || msg.includes('scuba') || msg.includes('beach')) {
    const packages = await loadPackages('WHERE d.name LIKE ?', ['%Goa%'], 2);
    return {
      reply: 'For Goa, our standout pick is Grande Island scuba diving — clear reefs, beginner-friendly PADI briefing, and coastal boat transfers. November through February offers calmest visibility.',
      packages,
      suggestedActions: ['Weekend trip under ₹15k', 'Check Weather', 'Match a Guide']
    };
  }

  if (msg.includes('15k') || msg.includes('budget') || msg.includes('weekend') || msg.includes('cheap') || msg.includes('under')) {
    const packages = await loadPackages('WHERE p.price <= ?', [185], 2);
    return {
      reply: `Great news — our Rishikesh Thrill Seeker Weekend fits comfortably under ₹15,000 per person (around ₹${packages[0] ? toINR(packages[0].price).toLocaleString('en-IN') : '14,900'}), bundling 24km Grade IV rafting, an 83m bungee jump, and cliffside glamping.`,
      packages,
      suggestedActions: ['What should I pack?', 'Best adventure in Goa?', 'Match a Guide']
    };
  }

  if (msg.includes('pack') || msg.includes('bring') || msg.includes('gear') || msg.includes('clothes')) {
    return {
      reply: 'Packing checklist by terrain:\n• Mountains (Manali/Ladakh): thermal base layer, waterproof shell, sturdy ankle boots, UV sunglasses, and ORS.\n• Coastal (Goa/Andaman): reef-safe SPF 50+, quick-dry swimwear, dry pouch, and sandals.\n• Rafting & Bungee (Rishikesh): quick-dry tees, closed-toe sports shoes, and a spare dry set.',
      packages: [],
      suggestedActions: ['Check Weather', 'Weekend trip under ₹15k', 'Match a Guide']
    };
  }

  if (msg.includes('manali') || msg.includes('himachal') || msg.includes('trek') || msg.includes('paragliding')) {
    const packages = await loadPackages('WHERE d.name LIKE ?', ['%Manali%'], 2);
    return {
      reply: 'Manali shines from October to May for Solang paragliding and June to October for the Hampta Pass crossover trek. Check live mountain wind speeds in the Weather Planner before flying.',
      packages,
      suggestedActions: ['Check Weather', 'What should I pack?', 'Match a Guide']
    };
  }

  if (msg.includes('weather') || msg.includes('forecast') || msg.includes('rain') || msg.includes('temperature')) {
    return {
      reply: 'Our Weather Planner uses live Open-Meteo forecasts (no API key needed) with a 7-day strip, humidity, wind speeds, and terrain-specific packing tips for Kerala, Goa, Mumbai, Delhi, Hyderabad, Manali, and any city worldwide.',
      packages: [],
      suggestedActions: ['Check Weather', 'What should I pack?', 'Match a Guide']
    };
  }

  if (msg.includes('guide') || msg.includes('hire') || msg.includes('expert')) {
    return {
      reply: 'Head to the Guide Matching section to enter your destination and preferred activity. You will get match-scored local experts with languages, specialties, and a server-generated inquiry tracking ID (EXP-...).',
      packages: [],
      suggestedActions: ['Match a Guide', 'Explore Packages']
    };
  }

  if (msg.includes('kerala') || msg.includes('backwater') || msg.includes('munnar')) {
    const packages = await loadPackages('WHERE d.name LIKE ?', ['%Kerala%'], 2);
    return {
      reply: 'Kerala is at its calmest from September to March — ideal for private Alleppey houseboat cruises, misty Munnar tea walks, and Periyar wildlife trails.',
      packages,
      suggestedActions: ['Check Weather', 'What should I pack?', 'Match a Guide']
    };
  }

  if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey')) {
    const packages = await loadPackages('', [], 2);
    return {
      reply: 'Welcome to Exploria Concierge. Ask me for adventure recommendations, budget weekend trips, live weather tips, packing lists, or local guide matching.',
      packages,
      suggestedActions: ['Best adventure in Goa?', 'Weekend trip under ₹15k', 'What should I pack?']
    };
  }

  const packages = await loadPackages('', [], 2);
  return {
    reply: 'Here are two top-rated itineraries travelers love right now. Ask me about Goa, Manali, Kerala, budget weekend trips under ₹15k, packing essentials, or live weather.',
    packages,
    suggestedActions: ['Best adventure in Goa?', 'Weekend trip under ₹15k', 'What should I pack?']
  };
}
