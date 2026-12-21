import { query } from '../config/db.js';

export async function findMatchingGuides({ destination, preferredActivities, budget }) {
  const guides = await query(
    `SELECT g.*, u.name, u.email, u.phone, u.avatar, u.bio FROM guides g
     JOIN users u ON g.user_id = u.id
     WHERE g.is_approved = 1 AND g.availability_status = 'AVAILABLE'`
  );

  const normalizedDest = (destination || '').toLowerCase().trim();
  const activities = Array.isArray(preferredActivities)
    ? preferredActivities.map(s => String(s).trim().toLowerCase()).filter(Boolean)
    : (preferredActivities || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);

  const scoredGuides = guides.map(g => {
    let score = 0;
    const matchReasons = [];
    const gLocation = (g.location || '').toLowerCase();
    const gSpecs = typeof g.specializations === 'string' ? JSON.parse(g.specializations) : (g.specializations || []);
    const gLangs = typeof g.languages === 'string' ? JSON.parse(g.languages) : (g.languages || []);
    const gSpecsLower = gSpecs.map(s => s.toLowerCase());

    // 1. Destination / Area familiarity match (40 points max)
    if (normalizedDest && (gLocation.includes(normalizedDest) || normalizedDest.includes(gLocation))) {
      score += 40;
      matchReasons.push(`Based in ${g.location.split(',')[0]}`);
    } else if (normalizedDest) {
      const destTokens = normalizedDest.split(/[\s,]+/);
      for (const token of destTokens) {
        if (token.length > 3 && gLocation.includes(token)) {
          score += 20;
          matchReasons.push(`Regional expert near ${token}`);
          break;
        }
      }
    }

    // 2. Activity / Expertise match (30 points max)
    if (activities.length > 0) {
      const matchedSpecs = [];
      for (const act of activities) {
        const hit = gSpecs.find(spec => spec.toLowerCase().includes(act) || act.includes(spec.toLowerCase()));
        if (hit && !matchedSpecs.includes(hit)) {
          matchedSpecs.push(hit);
        }
      }
      const matchRatio = matchedSpecs.length / activities.length;
      score += Math.round(matchRatio * 30);
      if (matchedSpecs.length > 0) {
        matchReasons.push(`Leads ${matchedSpecs.slice(0, 2).join(' & ')}`);
      }
    } else {
      score += 15;
    }

    // 3. Rating & reviews score (20 points max)
    const ratingVal = Number(g.rating || 4.5);
    const ratingScore = (ratingVal / 5) * 20;
    score += Math.round(ratingScore);
    if (ratingVal >= 4.8) {
      matchReasons.push(`Top-rated (${ratingVal.toFixed(1)}★)`);
    }

    // 4. Budget compatibility (10 points max)
    if (budget && Number(budget) > 0) {
      const dailyRate = Number(g.hourly_rate || 25) * 6;
      if (dailyRate <= Number(budget)) {
        score += 10;
        matchReasons.push('Fits daily budget');
      } else {
        score += 5;
      }
    } else {
      score += 5;
    }

    if (g.experience_years >= 6) {
      matchReasons.push(`${g.experience_years}+ yrs experience`);
    }

    return {
      ...g,
      languages: gLangs,
      specializations: gSpecs,
      matchScore: Math.min(100, score),
      matchReasons: matchReasons.slice(0, 3)
    };
  });

  scoredGuides.sort((a, b) => b.matchScore - a.matchScore);
  return scoredGuides;
}
