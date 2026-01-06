import { WCData } from "./types";

export const WC_YEARS = [
  1950, 1954, 1958, 1962, 1966, 1970, 1974, 1978, 1982, 1986,
  1990, 1994, 1998, 2002, 2006, 2010, 2014, 2018, 2022, 2026,
];

const WC_DATABASE: { [key: number]: WCData } = {
  1950: {
    year: 1950,
    venue: 'Brazil',
    losses: [
      'Group stage exit after unexpected defeat to USA',
      'Tactical error: Underestimated opponents and lacked proper preparation',
      'Failed to adapt to different playing conditions',
    ],
    pivots: [
      'Changed formation after initial defeat',
      'Attempted to adjust tactics mid-tournament',
    ],
    wins: [],
  },
  1954: {
    year: 1954,
    venue: 'Switzerland',
    losses: [
      'Quarter-final exit',
      'Struggled with high-altitude conditions',
    ],
    pivots: [
      'Modified training approach for altitude',
    ],
    wins: [],
  },
  1958: {
    year: 1958,
    venue: 'Sweden',
    losses: [
      'Group stage elimination',
      'Tactical inflexibility against different styles',
    ],
    pivots: [],
    wins: [],
  },
  1962: {
    year: 1962,
    venue: 'Chile',
    losses: [
      'Quarter-final exit to Brazil',
      'Injuries to key players affected performance',
    ],
    pivots: [
      'Adjusted lineup due to injuries',
      'Changed defensive approach',
    ],
    wins: [
      'Reached quarter-finals',
      'Strong group stage showing',
    ],
  },
  1966: {
    year: 1966,
    venue: 'England',
    dates: '11 July – 30 July, 1966',
    matches: [
      'Group Stage',
      '11 July: England 0–0 Uruguay (draw)',
      '16 July: England 2–0 Mexico (win)',
      '20 July: England 2–0 France (win)',
      'Quarter-Final',
      '23 July: England 1–0 Argentina (win)',
      'Semi-Final',
      '26 July: England 2–1 Portugal (win)',
      'Final',
      '30 July: England 4–2 West Germany (a.e.t. win)',
    ],
    goals: 'Goals: Geoff Hurst (4) Bobby Charlton (3) Roger Hunt (3) Martin Peters (1)',
    synopsis: 'England topped Group 1, and advanced through the quarters and semis to the final, which they won in extra-time. It remains England\'s first and only FIFA World Cup title! For now… 3L2W - Three Lions to win, in 2026!',
    losses: [
      'The opening 0-0 draw vs Uruguay drew heavy criticism from the English press and public. It was seen as a failure and eroded confidence in the home team.',
      'Striker Jimmy Greaves suffered an injury that sidelined him, costing England a key goal scorer. He was replaced and took no further part in the tournament.',
      'Nobby Stiles\' dangerous tackle during the France game, was condemned by FIFA, who demanded that he be dropped. But coach Alf Ramsey refused.',
      'The Quarter-Final against Argentina was marred by a red card, claims of bias, and rough play. Ramsey called them "animals" and refused to swap jerseys.',
      'Up 2-0 in the Semi-Final against Portugal, Jack Charlton handed the ball and conceded a late penalty, exposing England\'s defensive lapses under pressure.',
      'A defensive lapse in the 89th-minute of the Final allowed West Germany to score a late equalizer, which forced extra time. Just when victory seemed secure.',
      'Geoff Hurst\'s strike in the 101st-minute was awarded, despite German claims that the ball did not cross the line. And this "ghost goal" debate continues today.',
      'Alf Ramsey was criticized for his low-scoring defensive strategy (with 11 goals in six games). It was effective but lacked flair and seemed to rely on home luck.',
    ],
    pivots: [
      'In 1963, Alf Ramsey said: "England will win [the World Cup]." He said it before the tournament too, which inspired team confidence, despite early setbacks.',
      'After the draw with Uruguay, Ramsey took the team to the James Bond film set of "You Only Live Twice." To regroup, relax, meet film stars, and refocus mentally.',
      'Jimmy Greaves recovered from his injury. But England stuck with replacement Geoff Hurst, whose hold-up style of play suited the coach\'s game plan better.',
      'Ramsey defied FIFA over the Nobby Stiles incident, because he was crucial to the Three Lion\'s defense. This is clearly seen throughout the knockout stage.',
      'England switched from a 4-3-3 team formation during group games to a wingless 4-4-2 or 4-3-1-2 formation for the knockouts, which proved highly effective.',
      'Ramsey\'s system focused on a compact midfield, central attacks, collective defending, and ball winning. It was developed before and during the World Cup.',
      'During their volatile, highly charged Quarter-Final, England players were told to ignore any harassment they received, on or off the ball, and not to react to it.',
      'The "No Rotation Policy" adopted by England, meant that they stuck with the same XI from the Quarter-Final onwards, building team unity and familiarity.',
      'A key player match-up in their Semi-Final was Stiles and Portuguese star Eusebio. Stiles man-marked, contained, and effectively cancelled out Eusebio.',
      'In the Final, Bobby Charlton was told to man-mark Franz Beckenbauer, and to limit his influence. In doing so, he helped England to win.',
      'The Three Lion\'s victory vindicated Ramsey\'s methods and silenced all of the critics. His tactical innovations are now accepted as being ahead of their time.',
    ],
    wins: [
      'Alf Ramsey\'s bold claim that "England will win the World Cup" inspired real belief in England players and staff. And they made that lofty dream a reality!',
      'Ramsey\'s men overcame widespread criticism after their opening match. They won all five matches that followed, to finish unbeaten, and lift the World Cup.',
      'England topped Group 1 with clean sheets in all three matches. They dominated Mexico 2-0 and France 2-0, through goals by Roger Hunt and Bobby Charlton.',
      'The Quarter-Final with Argentina was an absolute grind, marred by rough play and controversy. But England were tough and determined, winning 1-0.',
      'Nobby Stiles stuck to Eusebio like glue, chasing him tirelessly. Using strength and aggressive tackling to disrupt his rhythm and flair, and totally dominate him.',
    ],
  },
  1970: {
    year: 1970,
    venue: 'Mexico',
    losses: [
      'Quarter-final exit to West Germany',
      'Led 2-0 but lost 3-2 in extra time',
      'Fatigue and heat affected performance',
    ],
    pivots: [
      'Adjusted to high-altitude conditions',
      'Changed formation for Mexican climate',
    ],
    wins: [
      'Reached quarter-finals',
      'Strong group stage performance',
    ],
  },
  1974: {
    year: 1974,
    venue: 'West Germany',
    losses: [
      'Failed to qualify from group stage',
      'Tactical issues against European opponents',
    ],
    pivots: [],
    wins: [],
  },
  1978: {
    year: 1978,
    venue: 'Argentina',
    losses: [
      'Failed to progress from group stage',
      'Struggled with South American playing style',
    ],
    pivots: [],
    wins: [],
  },
  1982: {
    year: 1982,
    venue: 'Spain',
    losses: [
      'Second group stage exit',
      'Failed to convert chances in crucial matches',
    ],
    pivots: [
      'Changed approach in second group stage',
    ],
    wins: [
      'Reached second group stage',
      'Unbeaten in initial group stage',
    ],
  },
  1986: {
    year: 1986,
    venue: 'Mexico',
    losses: [
      'Quarter-final exit to Argentina',
      'Controversial "Hand of God" goal affected outcome',
    ],
    pivots: [
      'Adjusted tactics for high-altitude conditions',
      'Changed formation for knockout stages',
    ],
    wins: [
      'Reached quarter-finals',
      'Strong performances in group and round of 16',
    ],
  },
  1990: {
    year: 1990,
    venue: 'Italy',
    losses: [
      'Semi-final exit via penalty shootout',
      'Tactical issues in maintaining possession',
      'Failed to convert chances in semi-final',
    ],
    pivots: [
      'Switched to more defensive formation in knockout stages',
      'Emphasized counter-attacking play',
      'Effective use of set pieces',
    ],
    wins: [
      'Reached semi-finals',
      'Strong defensive performances throughout',
      'Won penalty shootout in quarter-finals',
    ],
  },
  1994: {
    year: 1994,
    venue: 'USA',
    losses: [
      'Failed to qualify for tournament',
    ],
    pivots: [],
    wins: [],
  },
  1998: {
    year: 1998,
    venue: 'France',
    losses: [
      'Round of 16 exit to Argentina',
      'Penalty shootout defeat',
      'Red card affected match outcome',
    ],
    pivots: [
      'Changed formation after group stage',
      'Adjusted tactics for knockout round',
    ],
    wins: [
      'Reached round of 16',
      'Strong group stage performance',
    ],
  },
  2002: {
    year: 2002,
    venue: 'Japan + South Korea',
    losses: [
      'Quarter-final exit to Brazil',
      'Failed to capitalize on early lead',
      'Tactical errors in second half',
    ],
    pivots: [
      'Adopted more attacking approach',
      'Changed formation for Asian conditions',
      'Effective use of wide players',
    ],
    wins: [
      'Reached quarter-finals',
      'Strong group stage showing',
      'Victory over Argentina in group stage',
    ],
  },
  2006: {
    year: 2006,
    venue: 'Germany',
    losses: [
      'Quarter-final exit via penalty shootout',
      'Failed to convert penalties',
      'Tactical issues in extra time',
    ],
    pivots: [
      'Changed formation during tournament',
      'Adjusted tactics based on opponents',
    ],
    wins: [
      'Reached quarter-finals',
      'Strong defensive record',
      'Successful group stage campaign',
    ],
  },
  2010: {
    year: 2010,
    venue: 'South Africa',
    losses: [
      'Round of 16 exit to Germany',
      'Heavy 4-1 defeat',
      'Tactical errors in defensive setup',
    ],
    pivots: [
      'Changed formation after group stage',
      'Attempted to adapt to opponent style',
    ],
    wins: [
      'Reached round of 16',
      'Group stage qualification',
    ],
  },
  2014: {
    year: 2014,
    venue: 'Brazil',
    losses: [
      'Group stage exit',
      'Failed to win a match',
      'Tactical and selection issues',
    ],
    pivots: [
      'Changed lineup between matches',
      'Attempted different formations',
    ],
    wins: [],
  },
  2018: {
    year: 2018,
    venue: 'Russia',
    losses: [
      'Semi-final exit to Croatia',
      'Fatigue issues in extra time',
      'Missed opportunities in semi-final',
    ],
    pivots: [
      'Adopted three-at-the-back formation',
      'Emphasized set-piece routines',
      'Youthful squad selection',
      'Effective use of substitutes',
    ],
    wins: [
      'Reached semi-finals',
      'Won penalty shootout against Colombia',
      'Strong group stage performance',
      'Victory over Sweden in quarter-finals',
    ],
  },
  2022: {
    year: 2022,
    venue: 'Qatar',
    losses: [
      'Quarter-final exit to France',
      'Missed penalty opportunities',
      'Narrow 2-1 defeat',
    ],
    pivots: [
      'Flexible formation changes during matches',
      'Effective use of substitutes',
      'Tactical adjustments based on opponents',
    ],
    wins: [
      'Reached quarter-finals',
      'Strong performances in group stage',
      'Victory over Senegal in round of 16',
    ],
  },
  2026: {
    year: 2026,
    venue: 'USA + Mexico + Canada',
    losses: [],
    pivots: [],
    wins: [],
    tacticalOptions: [
      'Based on past performances, consider flexible formation systems',
      'Emphasize set-piece preparation (proven effective in 2018)',
      'Maintain squad depth for tournament longevity',
      'Analyze opponent playing styles before each match',
      'Prepare for penalty shootouts (historical weakness)',
      'Consider three-at-the-back formation (successful in 2018)',
      'Focus on maintaining possession in crucial moments',
      'Develop counter-attacking strategies for knockout stages',
    ],
  },
};

export function getWCData(year: number, subscriptionTier: string): WCData | null {
  const data = WC_DATABASE[year];
  if (!data) {
    // Generate basic data for years not in database
    return {
      year,
      venue: getVenueForYear(year),
      losses: subscriptionTier !== 'free' ? ['Data available with subscription'] : [],
      pivots: subscriptionTier !== 'free' ? ['Data available with subscription'] : [],
      wins: subscriptionTier !== 'free' ? ['Data available with subscription'] : [],
    };
  }

  // Filter data based on subscription tier
  if (subscriptionTier === 'free') {
    if (year === 1966) {
      return data;
    }
    return {
      year,
      venue: data.venue,
      losses: [],
      pivots: [],
      wins: data.wins || [],
    };
  }

  // Basic plan: 1950-1982
  if (subscriptionTier === 'basic') {
    if (year >= 1950 && year <= 1982) {
      return data;
    }
    if (year === 1966) {
      return data; // 1966 is free
    }
    const requiredTier = getRequiredTierForYear(year);
    const tierName = requiredTier.charAt(0).toUpperCase() + requiredTier.slice(1);
    return {
      year,
      venue: data.venue,
      losses: [`Upgrade to ${tierName} plan for full access`],
      pivots: [`Upgrade to ${tierName} plan for full access`],
      wins: [`Upgrade to ${tierName} plan for full access`],
    };
  }

  // Standard plan: 1986-2006
  if (subscriptionTier === 'standard') {
    if (year >= 1986 && year <= 2006) {
      return data;
    }
    if (year === 1966) {
      return data; // 1966 is free
    }
    const requiredTier = getRequiredTierForYear(year);
    const tierName = requiredTier.charAt(0).toUpperCase() + requiredTier.slice(1);
    return {
      year,
      venue: data.venue,
      losses: [`Upgrade to ${tierName} plan for full access`],
      pivots: [`Upgrade to ${tierName} plan for full access`],
      wins: [`Upgrade to ${tierName} plan for full access`],
    };
  }

  // Premium plan: 2010-2026
  if (subscriptionTier === 'premium') {
    if (year >= 2010 && year <= 2026) {
      return data;
    }
    if (year === 1966) {
      return data; // 1966 is free
    }
    const requiredTier = getRequiredTierForYear(year);
    const tierName = requiredTier.charAt(0).toUpperCase() + requiredTier.slice(1);
    return {
      year,
      venue: data.venue,
      losses: [`Upgrade to ${tierName} plan for full access`],
      pivots: [`Upgrade to ${tierName} plan for full access`],
      wins: [`Upgrade to ${tierName} plan for full access`],
    };
  }

  return data;
}

// Helper function to get required subscription tier for a year
export function getRequiredTierForYear(year: number): 'free' | 'basic' | 'standard' | 'premium' {
  if (year === 1966) return 'free';
  if (year >= 1950 && year <= 1982) return 'basic';
  if (year >= 1986 && year <= 2006) return 'standard';
  if (year >= 2010 && year <= 2026) return 'premium';
  return 'premium'; // Default to premium for unknown years
}

// Helper function to check if user has access to a year
export function hasAccessToYear(year: number, subscriptionTier: string): boolean {
  const requiredTier = getRequiredTierForYear(year);
  const tierLevels = { free: 0, basic: 1, standard: 2, premium: 3 };
  const userLevel = tierLevels[subscriptionTier as keyof typeof tierLevels] || 0;
  const requiredLevel = tierLevels[requiredTier];
  return userLevel >= requiredLevel;
}

export function searchWCData(query: string, subscriptionTier: string): {
  losses: number;
  pivots: number;
  wins: number;
  matchedYear?: number | null;
  requiresUpgrade?: boolean;
  requiredTier?: 'basic' | 'standard' | 'premium';
} {
  const lowerQuery = query.toLowerCase();
  let losses = 0;
  let pivots = 0;
  let wins = 0;
  let matchedYear: number | null = null;

  // Search by year
  const yearMatch = query.match(/\d{4}/);
  if (yearMatch) {
    const year = parseInt(yearMatch[0]);
    if (WC_YEARS.includes(year)) {
      matchedYear = year;
      
      // Check if user has access to this year
      if (!hasAccessToYear(year, subscriptionTier)) {
        const requiredTier = getRequiredTierForYear(year);
        return {
          losses: 0,
          pivots: 0,
          wins: 0,
          matchedYear: year,
          requiresUpgrade: true,
          requiredTier: requiredTier !== 'free' ? requiredTier : 'basic',
        };
      }
      
      const data = getWCData(year, subscriptionTier);
      if (data) {
        losses += data.losses?.length || 0;
        pivots += data.pivots?.length || 0;
        wins += data.wins?.length || 0;
      }
    }
  } else {
    // Search by venue or general query
    Object.values(WC_DATABASE).forEach((data) => {
      if (
        data.venue.toLowerCase().includes(lowerQuery) ||
        lowerQuery.includes(data.venue.toLowerCase())
      ) {
        // Check subscription access
        if (subscriptionTier === 'free' && data.year !== 1966) {
          return;
        }
        if (subscriptionTier === 'basic' && data.year > 1998) {
          return;
        }
        if (subscriptionTier === 'standard' && data.year > 2014) {
          return;
        }

        // Use the first matching year or prefer 1966 if it matches
        if (!matchedYear || data.year === 1966) {
          matchedYear = data.year;
        }

        losses += data.losses?.length || 0;
        pivots += data.pivots?.length || 0;
        wins += data.wins?.length || 0;
      }
    });
  }

  return { losses, pivots, wins, matchedYear, requiresUpgrade: false };
}

function getVenueForYear(year: number): string {
  const venues: { [key: number]: string } = {
    1950: 'Brazil',
    1954: 'Switzerland',
    1958: 'Sweden',
    1962: 'Chile',
    1966: 'England',
    1970: 'Mexico',
    1974: 'West Germany',
    1978: 'Argentina',
    1982: 'Spain',
    1986: 'Mexico',
    1990: 'Italy',
    1994: 'USA',
    1998: 'France',
    2002: 'Japan + South Korea',
    2006: 'Germany',
    2010: 'South Africa',
    2014: 'Brazil',
    2018: 'Russia',
    2022: 'Qatar',
    2026: 'USA + Mexico + Canada',
  };
  return venues[year] || 'Unknown';
}

export function getWCStats(year: number, subscriptionTier: string) {
  const data = getWCData(year, subscriptionTier);
  return {
    losses: data?.losses?.length || 0,
    pivots: data?.pivots?.length || 0,
    wins: data?.wins?.length || 0,
  };
}

