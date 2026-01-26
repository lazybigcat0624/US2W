import { StyleSheet, Text, View, ScrollView, Dimensions, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useState, useEffect } from "react";
import { WC_DATA } from "../constants/wcdata";
import { getSubscriptionTier, getRequiredTierForYear, hasAccess, getIsLoggedIn, SubscriptionTier } from "../utils/subscription";
import Scoreboard from "../components/scoreboard";
import SubscribeModal from "../components/SubscribeModal";
import SignUpModal from "../components/SignUpModal";

const { width } = Dimensions.get('window');
const isSmallScreen = width <= 375;

// Country to flag emoji mapping
const getCountryFlag = (countryName: string): string => {
  const flagMap: { [key: string]: string } = {
    'England': '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    'United States': '🇺🇸',
    'USA': '🇺🇸',
    'Chile': '🇨🇱',
    'Spain': '🇪🇸',
    'Belgium': '🇧🇪',
    'Switzerland': '🇨🇭',
    'Uruguay': '🇺🇾',
    'Soviet Union': '🇷🇺',
    'USSR': '🇷🇺',
    'Brazil': '🇧🇷',
    'Austria': '🇦🇹',
    'Hungary': '🇭🇺',
    'Argentina': '🇦🇷',
    'Bulgaria': '🇧🇬',
    'France': '🇫🇷',
    'Mexico': '🇲🇽',
    'Romania': '🇷🇴',
    'Czechoslovakia': '🇨🇿',
    'West Germany': '🇩🇪',
    'Germany': '🇩🇪',
    'Portugal': '🇵🇹',
    'Netherlands': '🇳🇱',
    'Italy': '🇮🇹',
    'Kuwait': '🇰🇼',
    'Poland': '🇵🇱',
    'Morocco': '🇲🇦',
    'Paraguay': '🇵🇾',
    'Cameroon': '🇨🇲',
    'Republic of Ireland': '🇮🇪',
    'Ireland': '🇮🇪',
    'Egypt': '🇪🇬',
    'Tunisia': '🇹🇳',
    'Colombia': '🇨🇴',
    'Sweden': '🇸🇪',
    'Nigeria': '🇳🇬',
    'Denmark': '🇩🇰',
    'Ecuador': '🇪🇨',
    'Trinidad and Tobago': '🇹🇹',
    'Algeria': '🇩🇿',
    'Slovenia': '🇸🇮',
    'Costa Rica': '🇨🇷',
    'Panama': '🇵🇦',
    'Croatia': '🇭🇷',
    'Iran': '🇮🇷',
    'Wales': '🏴󠁧󠁢󠁷󠁬󠁳󠁿',
    'Senegal': '🇸🇳',
    'Japan': '🇯🇵',
    'South Korea': '🇰🇷',
    'South Africa': '🇿🇦',
    'Qatar': '🇶🇦',
    'Russia': '🇷🇺',
  };

  // Try exact match first
  if (flagMap[countryName]) return flagMap[countryName];

  // Try partial matches
  for (const [key, flag] of Object.entries(flagMap)) {
    if (countryName.includes(key) || key.includes(countryName)) {
      return flag;
    }
  }

  return '⚽'; // Default football emoji if no match
};

const getResultColor = (result: string) => {
  if (result.includes('win')) return '#10B981'; // Green for wins
  if (result.includes('loss')) return '#EF4444'; // Red for losses
  return '#F59E0B'; // Amber for draws
};

const getResultIcon = (result: string) => {
  if (result.includes('win')) return 'checkmark-circle';
  if (result.includes('loss')) return 'close-circle';
  return 'remove-circle';
};

const formatResultText = (result: string) => {
  let formatted = result.replace(/[()]/g, '').toUpperCase();

  // Expand abbreviations for better readability
  formatted = formatted.replace(/A\.E\.T\./g, 'After Extra Time');
  formatted = formatted.replace(/A\.E\.T\./g, 'After Extra Time');
  formatted = formatted.replace(/AET/g, 'After Extra Time');
  formatted = formatted.replace(/PEN\./g, 'Penalties');
  formatted = formatted.replace(/PEN/g, 'Penalties');

  // Capitalize properly
  if (formatted.includes('WIN')) {
    formatted = formatted.replace('WIN', 'Win');
  }
  if (formatted.includes('LOSS')) {
    formatted = formatted.replace('LOSS', 'Loss');
  }
  if (formatted.includes('DRAW')) {
    formatted = formatted.replace('DRAW', 'Draw');
  }

  return formatted;
};

const parseMatchScore = (matchString: string) => {
  // Extract teams and score from "England 4-2 West Germany"
  const parts = matchString.split(' ');
  const scoreIndex = parts.findIndex(part => part.includes('-'));
  if (scoreIndex === -1) return { team1: '', score: matchString, team2: '' };

  const score = parts[scoreIndex];
  const team1 = parts.slice(0, scoreIndex).join(' ');
  const team2 = parts.slice(scoreIndex + 1).join(' ');

  return { team1, score, team2 };
};

const parseGoalScorers = (scorersString: string) => {
  // Parse "Geoff Hurst (4) Bobby Charlton (3) Roger Hunt (3) Martin Peters (1)"
  const regex = /([A-Za-z\s]+)\s*\((\d+)\)/g;
  const scorers: { name: string; goals: number }[] = [];
  let match;

  while ((match = regex.exec(scorersString)) !== null) {
    scorers.push({
      name: match[1].trim(),
      goals: parseInt(match[2], 10),
    });
  }

  return scorers;
};

export default function WCDetailScreen() {
  const { year } = useLocalSearchParams();
  const router = useRouter();
  const yearNum = year ? parseInt(year.toString()) : null;
  const detailData = yearNum ? WC_DATA[yearNum] : null;
  const [subscriptionTier, setSubscriptionTierState] = useState<SubscriptionTier>('free');
  const [showSubscribeModal, setShowSubscribeModal] = useState(false);
  const [showSignupModal, setShowSignupModal] = useState(false);

  useEffect(() => {
    // Check subscription on mount
    const loadSubscription = () => {
      try {
        const tier = getSubscriptionTier();
        setSubscriptionTierState(tier);
      } catch (error) {
        console.error('Error loading subscription tier:', error);
        setSubscriptionTierState('free');
      }
    };
    loadSubscription();
  }, []);

  // Determine if user has access
  const requiredTier = yearNum ? getRequiredTierForYear(yearNum) : 'free';
  // 1966 is always free, other years require subscription check
  const userHasAccess = yearNum === 1966 ? true : (yearNum ? hasAccess(subscriptionTier, requiredTier) : false);

  if (!yearNum || !detailData) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <StatusBar style="light" hidden={true} translucent={true} />
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.push('/' as any)} style={styles.backButton}>
            <Ionicons name="home-sharp" size={isSmallScreen ? 28 : 32} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle}>{year || 'World Cup'}</Text>
          </View>
        </View>
        <View style={styles.content}>
          <Text style={styles.placeholderText}>Content not available for {year}</Text>
        </View>
      </SafeAreaView>
    );
  }

  const renderMatchCard = (match: { date: string; match: string; result: string }, index: number) => {
    const resultColor = getResultColor(match.result);
    const resultIcon = getResultIcon(match.result);
    const formattedResult = formatResultText(match.result);
    const { team1, score, team2 } = parseMatchScore(match.match);
    const flag1 = getCountryFlag(team1);
    const flag2 = getCountryFlag(team2);

    return (
      <View key={index} style={styles.matchCard}>
        <View style={styles.matchCardHeader}>
          <Text style={styles.matchDate}>{match.date}</Text>
          <View style={[styles.resultBadge, { backgroundColor: resultColor + '20' }]}>
            <Ionicons name={resultIcon} size={14} color={resultColor} />
            <Text style={[styles.resultText, { color: resultColor }]} numberOfLines={1}>
              {formattedResult}
            </Text>
          </View>
        </View>
        <View style={styles.matchTeamsContainer}>
          <View style={[styles.teamContainer, styles.teamLeft]}>
            <Text style={styles.teamFlag}>{flag1}</Text>
            <Text style={styles.matchTeam}>{team1}</Text>
          </View>
          <View style={[styles.scoreBox, { borderColor: resultColor + '40' }]}>
            <Text style={[styles.matchScoreText, { color: resultColor }]}>{score}</Text>
          </View>
          <View style={[styles.teamContainer, styles.teamRight]}>
            <Text style={[styles.matchTeam, { textAlign: 'right' }]}>{team2}</Text>
            <Text style={styles.teamFlag}>{flag2}</Text>
          </View>
        </View>
      </View>
    );
  };

  const renderPromotionalContent = (tier: SubscriptionTier) => {
    let content = '';
    let planName = '';
    let price = '';
    let date = '';
    let years = '';

    if (tier === 'basic') {
      content = `Enjoy the iconic moments of 1966 again with our FREE plan— Bobby Moore lifting the Jules Rimet Trophy at Wembley, Geoff Hurst's legendary hat-trick, the roar of 90,000+ fans as England became world champions — scenes that still give true England supporters goosebumps!

It's that time, and the fever is real! The Three Lions are roaring louder than ever. The squad is stacked, and belief is sky-high. After 60 long years, could the cup be coming home again?

Relive the ups and downs of previous campaigns. The set backs and pivots. The stunning goals, near-misses, and heart aches. Show your interest, by signing up for our Basic Plan, due out at the end of January. For just £3/month, you will get access to a history of England's campaigns from 1950 to 1982!`;
      planName = 'Basic Plan';
      price = '£3/month';
      date = 'end of January';
      years = '1950 to 1982';
    } else if (tier === 'standard') {
      content = `Relive the ups and downs of previous campaigns. The set backs and pivots. The stunning goals, near-misses, and heart aches. Start today by signing up for our Standard Plan, due out at the end of January. For just £5/month, you will get access to England's campaigns from 1986 to 2002!`;
      planName = 'Standard Plan';
      price = '£5/month';
      date = 'end of January';
      years = '1986 to 2002';
    } else if (tier === 'premium') {
      content = `Relive the ups and downs of previous campaigns. The set backs and pivots. The stunning goals, near-misses, and heart aches. Show your interest by signing up for our Premium Plan, due out at the start of February. For just £7/month, you will get access to England's campaigns from 2006 to 2022- including the build up to 2026!`;
      planName = 'Premium Plan';
      price = '£7/month';
      date = 'start of February';
      years = '2006 to 2026';
    }

    return (
      <View style={styles.promotionalContainer}>
        <View style={styles.promotionalCard}>
          <View style={styles.promotionalHeader}>
            <Ionicons name="lock-closed" size={24} color="#DC143C" />
            <Text style={styles.promotionalTitle}>Unlock {yearNum} World Cup</Text>
          </View>
          <View style={styles.promotionalContent}>
            <Text style={styles.promotionalText}>{content}</Text>
          </View>
          <TouchableOpacity
            style={styles.subscribeButton}
            onPress={async () => {
              // Check if user is logged in
              const loggedIn = await getIsLoggedIn();
              if (loggedIn) {
                // Open subscription modal
                setShowSubscribeModal(true);
              } else {
                // Open signup modal
                setShowSignupModal(true);
              }
            }}
          >
            <Text style={styles.subscribeButtonText}>Subscribe to {planName}</Text>
            <Text style={styles.subscribeButtonPrice}>{price}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderKnockoutMatch = (match: { date: string; match: string; result: string }, stage: string) => {
    const resultColor = getResultColor(match.result);
    const resultIcon = getResultIcon(match.result);
    const formattedResult = formatResultText(match.result);
    const { team1, score, team2 } = parseMatchScore(match.match);
    const flag1 = getCountryFlag(team1);
    const flag2 = getCountryFlag(team2);

    return (
      <View style={styles.knockoutCard}>
        <View style={styles.knockoutHeader}>
          <Text style={styles.knockoutDate}>{match.date}</Text>
          <View style={[styles.resultBadge, { backgroundColor: resultColor + '20' }]}>
            <Ionicons name={resultIcon} size={16} color={resultColor} />
            <Text style={[styles.resultText, { color: resultColor, fontSize: isSmallScreen ? 10 : 11 }]} numberOfLines={1}>
              {formattedResult}
            </Text>
          </View>
        </View>
        <View style={styles.knockoutTeamsContainer}>
          <View style={[styles.teamContainer, styles.teamLeft]}>
            <Text style={styles.teamFlag}>{flag1}</Text>
            <Text style={styles.knockoutTeam}>{team1}</Text>
          </View>
          <View style={[styles.knockoutScoreBox, { borderColor: resultColor + '40' }]}>
            <Text style={[styles.knockoutScoreText, { color: resultColor }]}>{score}</Text>
          </View>
          <View style={[styles.teamContainer, styles.teamRight]}>
            <Text style={[styles.knockoutTeam, { textAlign: 'right' }]}>{team2}</Text>
            <Text style={styles.teamFlag}>{flag2}</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar style="light" hidden={true} translucent={true} />

      {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.push('/' as any)} style={styles.backButton}>
            <Image
              source={require("../assets/images/logo.png")}
              style={styles.headerLogo}
              contentFit="contain"
            />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle}>{yearNum} World Cup</Text>
          </View>
        </View>

      <ScrollView
        style={styles.scrollView}
        // contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <Text style={styles.mainTitle}>{yearNum} FIFA World Cup</Text>
          <View style={styles.infoRow}>
            <View style={styles.infoBadge}>
              <Ionicons name="location" size={16} color="#DC143C" />
              <Text style={styles.infoText}>{detailData.hostNation}</Text>
            </View>
            <View style={styles.infoBadge}>
              <Ionicons name="calendar" size={16} color="#DC143C" />
              <Text style={styles.infoText}>{detailData.startDate} - {detailData.endDate}</Text>
            </View>
          </View>
        </View>

        {/* Check if user has access */}
        {!userHasAccess && yearNum !== 1966 ? (
          renderPromotionalContent(requiredTier)
        ) : (
          <>

            {/* Draw Heading */}
            <View style={styles.drawSection}>
              <Text style={styles.drawHeading}>{detailData.drawHeading}</Text>
            </View>

            {/* Group Stage */}
            {detailData.groupStage.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="people" size={20} color="#DC143C" />
                  <Text style={styles.sectionTitle}>Group Stage</Text>
                </View>
                <View style={styles.matchesContainer}>
                  {detailData.groupStage.map((match, index) => renderMatchCard(match, index))}
                </View>
              </View>
            )}

            {/* Quarter-Final */}
            {detailData.quarterFinal && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="trophy" size={20} color="#DC143C" />
                  <Text style={styles.sectionTitle}>Quarter-Final</Text>
                </View>
                {renderKnockoutMatch(detailData.quarterFinal, 'Quarter-Final')}
              </View>
            )}

            {/* Semi-Final */}
            {detailData.semiFinal && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="trophy" size={20} color="#DC143C" />
                  <Text style={styles.sectionTitle}>Semi-Final</Text>
                </View>
                {renderKnockoutMatch(detailData.semiFinal, 'Semi-Final')}
              </View>
            )}

            {/* Final */}
            {detailData.final && (
              <View style={styles.section}>
                <View style={[styles.sectionHeader, styles.finalHeader]}>
                  <Image
                    source={require("../assets/images/world-cup.png")}
                    style={styles.trophyIcon}
                    contentFit="contain"
                  />
                  <Text style={[styles.sectionTitle, styles.finalTitle]}>Final</Text>
                </View>
                <View style={styles.finalCard}>
                  <View style={styles.finalCardHeader}>
                    <Text style={styles.finalDate}>{detailData.final.date}</Text>
                    <View style={[styles.resultBadge, { backgroundColor: '#10B98120' }]}>
                      <Ionicons name="checkmark-circle" size={18} color="#10B981" />
                      <Text style={[styles.resultText, { color: '#10B981', fontSize: isSmallScreen ? 11 : 12 }]} numberOfLines={1}>
                        {formatResultText(detailData.final.result)}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.finalScoreContainer}>
                    {(() => {
                      const { team1, score, team2 } = parseMatchScore(detailData.final.match);
                      const flag1 = getCountryFlag(team1);
                      const flag2 = getCountryFlag(team2);
                      return (
                        <>
                          <View style={[styles.teamContainer, styles.teamLeft]}>
                            <Text style={styles.finalTeamFlag}>{flag1}</Text>
                            <Text style={styles.finalTeam}>{team1}</Text>
                          </View>
                          <View style={styles.finalScoreBox}>
                            <Text style={styles.finalScoreText}>{score}</Text>
                          </View>
                          <View style={[styles.teamContainer, styles.teamRight]}>
                            <Text style={styles.finalTeam}>{team2}</Text>
                            <Text style={styles.finalTeamFlag}>{flag2}</Text>
                          </View>
                        </>
                      );
                    })()}
                  </View>
                  {detailData.goalScorers && (() => {
                    const scorers = parseGoalScorers(detailData.goalScorers);
                    return (
                      <View style={styles.goalsSection}>
                        <View style={styles.goalsHeader}>
                          <Ionicons name="football" size={18} color="#FFD700" />
                          <Text style={styles.goalsLabel}>TOP SCORERS</Text>
                        </View>
                        <View style={styles.scorersList}>
                          {scorers.map((scorer, index) => (
                            <View key={index} style={styles.scorerRow}>
                              <Text style={styles.scorerName}>{scorer.name}</Text>
                              <Text style={styles.goalsCount}>({scorer.goals})</Text>
                            </View>
                          ))}
                        </View>
                      </View>
                    );
                  })()}
                </View>
              </View>
            )}

            {/* Summary */}
            <View style={styles.summarySection}>
              <View style={styles.sectionHeader}>
                <Ionicons name="document-text" size={20} color="#DC143C" />
                <Text style={styles.sectionTitle}>Summary</Text>
              </View>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryText}>
                  {detailData.summary.includes('3L2W') ? (
                    <>
                      {detailData.summary.split('3L2W')[0]}
                      <Text style={styles.brandText}>3L2W - Three Lions To Win!</Text>
                      {detailData.summary.split('3L2W')[1]}
                    </>
                  ) : (
                    detailData.summary
                  )}
                </Text>
              </View>
            </View>
          </>
        )}
      </ScrollView>
      {userHasAccess && yearNum && (
        <Scoreboard year={yearNum} />
      )}
      <SubscribeModal
        visible={showSubscribeModal}
        onClose={() => setShowSubscribeModal(false)}
        onSubscribeSuccess={() => {
          setShowSubscribeModal(false);
          // Reload subscription tier
          const tier = getSubscriptionTier();
          setSubscriptionTierState(tier);
        }}
      />
      <SignUpModal
        visible={showSignupModal}
        onClose={() => setShowSignupModal(false)}
        isProcessing={false}
        onLoginSuccess={() => {
          setShowSignupModal(false);
          // After login, open subscribe modal
          setShowSubscribeModal(true);
        }}
      />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    backgroundColor: '#DC143C',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    position: 'relative',
    minHeight: isSmallScreen ? 60 : 70,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  headerLogo: {
    width: isSmallScreen ? 32 : 40,
    height: isSmallScreen ? 32 : 40,
  },
  backButton: {
    position: 'absolute',
    left: 16,
    padding: 8,
    zIndex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: '#FFD700',
    fontWeight: '800',
    fontSize: isSmallScreen ? 22 : 26,
    letterSpacing: 0.5,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  placeholderText: {
    color: '#6B7280',
    fontSize: 16,
    textAlign: 'center',
  },
  // Hero Section
  heroSection: {
    backgroundColor: '#FFFFFF',
    padding: isSmallScreen ? 24 : 30,
    marginBottom: 16,
    borderBottomWidth: 3,
    borderBottomColor: '#DC143C',
  },
  mainTitle: {
    fontSize: isSmallScreen ? 26 : 32,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 16,
    color: '#1F2937',
    letterSpacing: 0.5,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 12,
  },
  infoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  infoText: {
    fontSize: isSmallScreen ? 13 : 14,
    color: '#374151',
    fontWeight: '600',
  },
  // Draw Section
  drawSection: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#DC143C',
  },
  drawHeading: {
    fontSize: isSmallScreen ? 20 : 22,
    fontWeight: '700',
    fontStyle: 'italic',
    textAlign: 'center',
    color: '#DC143C',
    letterSpacing: 0.5,
  },
  // Section Styles
  section: {
    marginBottom: 20,
    paddingHorizontal: isSmallScreen ? 16 : 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: isSmallScreen ? 18 : 20,
    fontWeight: '700',
    color: '#1F2937',
    letterSpacing: 0.3,
  },
  finalHeader: {
    marginBottom: 16,
  },
  trophyIcon: {
    width: isSmallScreen ? 32 : 40,
    height: isSmallScreen ? 32 : 40,
  },
  finalTitle: {
    fontSize: isSmallScreen ? 22 : 24,
    color: '#DC143C',
  },
  // Matches Container
  matchesContainer: {
    gap: 12,
  },
  matchCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
    borderLeftWidth: 3,
    borderLeftColor: '#E5E7EB',
  },
  matchCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  resultBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 5,
    maxWidth: '60%',
  },
  resultText: {
    fontSize: isSmallScreen ? 9 : 10,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  matchDate: {
    fontSize: isSmallScreen ? 12 : 13,
    color: '#6B7280',
    fontWeight: '600',
  },
  matchTeamsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  teamContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minWidth: 0, // Allow flex shrinking
  },
  teamLeft: {
    justifyContent: 'flex-start',
  },
  teamRight: {
    justifyContent: 'flex-end',
  },
  teamFlag: {
    fontSize: isSmallScreen ? 20 : 24,
    flexShrink: 0, // Don't shrink flag
  },
  matchTeam: {
    flexShrink: 1,
    fontSize: isSmallScreen ? 13 : 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  scoreBox: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 5,
    paddingVertical: 5,
    borderRadius: 10,
    minWidth: 65,
    alignItems: 'center',
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  matchScoreText: {
    fontSize: isSmallScreen ? 18 : 20,
    fontWeight: '900',
    letterSpacing: 1,
  },
  // Knockout Match Styles
  knockoutCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  knockoutHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  knockoutDate: {
    fontSize: isSmallScreen ? 13 : 14,
    color: '#6B7280',
    fontWeight: '600',
  },
  knockoutTeamsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  knockoutTeam: {
    flexShrink: 1,
    fontSize: isSmallScreen ? 13 : 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  knockoutScoreBox: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 5,
    paddingVertical: 5,
    borderRadius: 10,
    minWidth: 65,
    alignItems: 'center',
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  knockoutScoreText: {
    fontSize: isSmallScreen ? 18 : 20,
    fontWeight: '900',
    letterSpacing: 1,
  },
  // Final Card Styles
  finalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#DC143C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
    borderWidth: 2,
    borderColor: '#FFD700',
  },
  finalCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  finalDate: {
    fontSize: isSmallScreen ? 14 : 16,
    color: '#6B7280',
    fontWeight: '600',
  },
  finalScoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 20,
  },
  finalTeam: {
    flexShrink: 1,
    fontSize: isSmallScreen ? 13 : 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  finalTeamFlag: {
    fontSize: isSmallScreen ? 20 : 24,
    flexShrink: 0, // Don't shrink flag
  },
  finalScoreBox: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 5,
    paddingVertical: 5,
    borderRadius: 10,
    minWidth: 65,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFD700',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  finalScoreText: {
    fontSize: isSmallScreen ? 18 : 20,
    fontWeight: '900',
    color: '#1F2937',
    letterSpacing: 1,
  },
  goalsSection: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#FFD700',
  },
  goalsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  goalsLabel: {
    fontSize: isSmallScreen ? 12 : 13,
    fontWeight: '700',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  scorersList: {
    gap: 6,
  },
  scorerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  scorerName: {
    fontSize: isSmallScreen ? 14 : 15,
    fontWeight: '600',
    color: '#374151',
  },
  goalsCount: {
    fontSize: isSmallScreen ? 14 : 15,
    fontWeight: '600',
    color: '#374151',
  },
  // Summary Section
  summarySection: {
    paddingHorizontal: isSmallScreen ? 16 : 20,
    marginBottom: 20,
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 4,
    borderLeftWidth: 4,
    borderLeftColor: '#DC143C',
  },
  summaryText: {
    fontSize: isSmallScreen ? 15 : 16,
    lineHeight: isSmallScreen ? 24 : 26,
    color: '#374151',
    textAlign: 'justify',
  },
  brandText: {
    fontWeight: '800',
    color: '#DC143C',
    textDecorationLine: 'underline',
    letterSpacing: 0.5,
  },
  // Promotional Content Styles
  promotionalContainer: {
    paddingHorizontal: isSmallScreen ? 16 : 20,
    paddingTop: 20,
    paddingBottom: 40,
  },
  promotionalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 6,
    borderWidth: 2,
    borderColor: '#DC143C',
  },
  promotionalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 2,
    borderBottomColor: '#E5E7EB',
  },
  promotionalTitle: {
    fontSize: isSmallScreen ? 20 : 24,
    fontWeight: '800',
    color: '#DC143C',
    letterSpacing: 0.5,
  },
  promotionalContent: {
    marginBottom: 24,
  },
  promotionalText: {
    fontSize: isSmallScreen ? 15 : 16,
    lineHeight: isSmallScreen ? 24 : 26,
    color: '#374151',
    textAlign: 'left',
  },
  subscribeButton: {
    backgroundColor: '#DC143C',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    shadowColor: '#DC143C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  subscribeButtonText: {
    fontSize: isSmallScreen ? 16 : 18,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  subscribeButtonPrice: {
    fontSize: isSmallScreen ? 14 : 16,
    fontWeight: '600',
    color: '#FFD700',
  },
})

