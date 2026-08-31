import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, FlatList,
  TouchableOpacity, Pressable, ActivityIndicator,
  Alert, Linking
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../api/client';
import { theme } from '../utils/theme';
import GlassCard from '../components/GlassCard';
import GradientButton from '../components/GradientButton';

// Cold-start onboarding quiz
const QUIZ_STEPS = [
  {
    key: 'genres',
    question: 'Which genres do you enjoy?',
    multi: true,
    options: ['Action', 'Comedy', 'Drama', 'Thriller', 'Horror', 'Sci-Fi', 'Romance', 'Documentary'],
  },
  {
    key: 'languages',
    question: 'Preferred content languages?',
    multi: true,
    options: ['English', 'Hindi', 'Tamil', 'Telugu', 'Korean', 'Spanish', 'French', 'Japanese'],
  },
  {
    key: 'content_type',
    question: 'What do you watch more?',
    multi: false,
    options: ['Movies', 'TV Shows', 'Both'],
  },
];

function OnboardingQuiz({ onComplete }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({ genres: [], languages: [], content_type: '' });

  const current = QUIZ_STEPS[step];

  const toggleOption = (opt) => {
    if (current.multi) {
      setAnswers(prev => ({
        ...prev,
        [current.key]: prev[current.key].includes(opt)
          ? prev[current.key].filter(x => x !== opt)
          : [...prev[current.key], opt],
      }));
    } else {
      setAnswers(prev => ({ ...prev, [current.key]: opt }));
    }
  };

  const isSelected = (opt) => {
    return current.multi
      ? answers[current.key].includes(opt)
      : answers[current.key] === opt;
  };

  const handleNext = async () => {
    if (step < QUIZ_STEPS.length - 1) {
      setStep(s => s + 1);
    } else {
      try {
        // we can store preferences in SecureStore instead of backend for now to save time
      } catch (e) {
        console.warn('Preference save failed:', e);
      }
      onComplete(answers);
    }
  };

  return (
    <View style={quiz.container}>
      <Text style={quiz.title}>Personalize Discover</Text>
      <View style={quiz.stepIndicator}>
        {QUIZ_STEPS.map((_, i) => (
          <View key={i} style={[quiz.stepDot, i === step && quiz.stepDotActive, i < step && quiz.stepDotDone]} />
        ))}
      </View>
      <Text style={quiz.question}>{current.question}</Text>
      <View style={quiz.optionsGrid}>
        {current.options.map(opt => (
          <Pressable
            key={opt}
            style={({ pressed }) => [
              quiz.option,
              isSelected(opt) && quiz.optionActive,
              { transform: [{ scale: pressed ? 0.96 : 1 }] }
            ]}
            onPress={() => toggleOption(opt)}
          >
            <Text style={[quiz.optionText, isSelected(opt) && quiz.optionTextActive]}>{opt}</Text>
          </Pressable>
        ))}
      </View>
      <GradientButton
        title={step < QUIZ_STEPS.length - 1 ? 'Next →' : 'Get Recommendations'}
        onPress={handleNext}
      />
    </View>
  );
}

export default function DiscoverScreen() {
  const [showQuiz, setShowQuiz] = useState(false);
  const [preferences, setPreferences] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [activeSubs, setActiveSubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('All');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [recRes, subRes] = await Promise.all([
        preferences
          ? api.post('/api/v1/discover/recommendations', { genres: [preferences.genres], provider_ids: [8, 9, 337, 350, 1899] }).catch(() => ({ data: { results: [] } }))
          : Promise.resolve({ data: { results: [] } }),
        api.get('/api/v1/subscriptions').catch(() => ({ data: [] })),
      ]);

      setRecommendations(recRes.data?.results || []);
      const ottNames = (subRes.data || [])
        .filter(s => s.is_active && ['Netflix', 'Amazon Prime', 'Disney+', 'Hotstar', 'Spotify'].some(n => s.name?.includes(n)))
        .map(s => s.name);
      setActiveSubs(['All', ...ottNames]);

      if (!preferences) {
        setShowQuiz(true);
      }
    } catch (e) {
      console.warn('Discover load failed:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleQuizComplete = (answers) => {
    setShowQuiz(false);
    setPreferences(answers);
    loadData();
  };

  const handleFeedback = async (item, liked) => {
    try {
      await api.post('/api/v1/discover/feedback', {
        tmdb_id: item.id,
        media_type: item.media_type || 'movie',
        liked,
      });
    } catch (e) {
      console.warn('Feedback failed:', e);
    }
  };

  const openDeepLink = async (item) => {
    const url = `https://www.google.com/search?q=watch+${encodeURIComponent(item.title || item.name)}+online`;
    if (await Linking.canOpenURL(url)) {
      Linking.openURL(url);
    }
  };

  const filteredRecs = activeFilter === 'All'
    ? recommendations
    : recommendations.filter(r => r.platform === activeFilter);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={theme.colors.brand} />
      </View>
    );
  }

  if (showQuiz) {
    return (
      <SafeAreaView style={styles.container}>
        <OnboardingQuiz onComplete={handleQuizComplete} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Discover</Text>
          <Text style={styles.subtitle}>Recommendations from your active OTT subscriptions</Text>
          <Pressable onPress={() => setShowQuiz(true)} style={styles.quizLink}>
            <Text style={{ color: theme.colors.brand, fontWeight: '600', fontSize: 13 }}>⚙ Retune preferences</Text>
          </Pressable>
        </View>

        {/* Platform filter chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
          {activeSubs.map(sub => (
            <Pressable
              key={sub}
              style={({ pressed }) => [
                styles.chip,
                activeFilter === sub && styles.chipActive,
                { transform: [{ scale: pressed ? 0.95 : 1 }] }
              ]}
              onPress={() => setActiveFilter(sub)}
            >
              <Text style={[styles.chipText, activeFilter === sub && styles.chipTextActive]}>{sub}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Recommendation cards */}
        {filteredRecs.length === 0 ? (
          <GlassCard style={styles.emptyCard}>
            <Text style={{ fontSize: 40, marginBottom: 12 }}>🎬</Text>
            <Text style={styles.emptyTitle}>No recommendations yet</Text>
            <Text style={styles.emptyText}>
              {preferences
                ? 'We\'re building your personalized list. Check back soon.'
                : 'Complete the quiz to get personalized picks.'}
            </Text>
            {!preferences && (
              <GradientButton title="Start Quiz" onPress={() => setShowQuiz(true)} style={{ marginTop: 16 }} />
            )}
          </GlassCard>
        ) : (
          filteredRecs.map((item, idx) => (
            <Pressable
              key={idx}
              style={({ pressed }) => [{ transform: [{ scale: pressed ? 0.98 : 1 }] }]}
              onPress={() => openDeepLink(item)}
            >
              <GlassCard style={styles.recCard}>
                <View style={styles.recCardContent}>
                  <View style={styles.poster}>
                    <Text style={styles.posterLetter}>{(item.title || item.name || '?').charAt(0)}</Text>
                  </View>
                  <View style={styles.recInfo}>
                    <Text style={styles.recTitle}>{item.title || item.name}</Text>
                    <Text style={styles.recMeta}>
                      {item.platform && <Text style={{ color: theme.colors.brand }}>{item.platform} · </Text>}
                      {item.release_date?.slice(0, 4) || ''} · ⭐ {item.vote_average?.toFixed(1) || 'N/A'}
                    </Text>
                    <Text style={styles.recOverview} numberOfLines={2}>{item.overview}</Text>
                    <View style={styles.feedbackRow}>
                      <Pressable style={styles.fbBtn} onPress={() => handleFeedback(item, true)}>
                        <Text>👍</Text>
                      </Pressable>
                      <Pressable style={styles.fbBtn} onPress={() => handleFeedback(item, false)}>
                        <Text>👎</Text>
                      </Pressable>
                      <Text style={styles.watchText}>Watch now →</Text>
                    </View>
                  </View>
                </View>
              </GlassCard>
            </Pressable>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const quiz = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: 'center' },
  title: { ...theme.typography.h1, marginBottom: 12 },
  stepIndicator: { flexDirection: 'row', gap: 8, marginBottom: 24 },
  stepDot: {
    width: 32,
    height: 4,
    borderRadius: 2,
    backgroundColor: theme.colors.bgBorder,
  },
  stepDotActive: { backgroundColor: theme.colors.brand },
  stepDotDone: { backgroundColor: theme.colors.brandLight },
  question: { color: theme.colors.text2, fontSize: 18, fontWeight: '500', marginBottom: 24 },
  optionsGrid: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 32, gap: 8 },
  option: {
    borderWidth: 1.5,
    borderColor: theme.colors.bgBorder,
    borderRadius: 50,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: theme.colors.bgSurface,
  },
  optionActive: {
    borderColor: theme.colors.brand,
    backgroundColor: theme.colors.brandMuted,
  },
  optionText: { color: theme.colors.text2, fontWeight: '600' },
  optionTextActive: { color: theme.colors.brand },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bgBase },
  center: { flex: 1, backgroundColor: theme.colors.bgBase, justifyContent: 'center', alignItems: 'center' },
  scroll: { padding: 16 },
  header: { marginBottom: 16 },
  title: { ...theme.typography.h1 },
  subtitle: { color: theme.colors.text2, fontSize: 14, marginTop: 4 },
  quizLink: { marginTop: 8 },

  chips: { marginBottom: 20 },
  chip: {
    borderWidth: 1.5,
    borderColor: theme.colors.bgBorder,
    borderRadius: 50,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    backgroundColor: theme.colors.bgSurface,
  },
  chipActive: {
    borderColor: theme.colors.brand,
    backgroundColor: theme.colors.brandMuted,
  },
  chipText: { color: theme.colors.text2, fontWeight: '600' },
  chipTextActive: { color: theme.colors.brand },

  emptyCard: { alignItems: 'center', paddingVertical: 40 },
  emptyTitle: { color: theme.colors.text1, fontSize: 18, fontWeight: '700', marginBottom: 8 },
  emptyText: { color: theme.colors.text2, textAlign: 'center' },

  recCard: { marginBottom: 12, padding: 0 },
  recCardContent: { flexDirection: 'row' },
  poster: {
    width: 90,
    height: 130,
    backgroundColor: theme.colors.bgRaised,
    alignItems: 'center',
    justifyContent: 'center',
    borderTopLeftRadius: 22,
    borderBottomLeftRadius: 22,
  },
  posterLetter: { color: theme.colors.text3, fontSize: 32, fontWeight: '800' },
  recInfo: { flex: 1, padding: 14 },
  recTitle: { color: theme.colors.text1, fontSize: 16, fontWeight: '700', marginBottom: 4 },
  recMeta: { color: theme.colors.text3, fontSize: 12, marginBottom: 6 },
  recOverview: { color: theme.colors.text2, fontSize: 13, lineHeight: 18, marginBottom: 10 },
  feedbackRow: { flexDirection: 'row', alignItems: 'center' },
  fbBtn: {
    backgroundColor: theme.colors.bgRaised,
    borderRadius: 16,
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    borderWidth: 1,
    borderColor: theme.colors.bgBorder,
  },
  watchText: { color: theme.colors.brand, fontWeight: '600', fontSize: 13, marginLeft: 4 },
});
