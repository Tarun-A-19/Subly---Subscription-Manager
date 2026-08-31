import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import client from '../api/client';
import { theme } from '../utils/theme';

export default function HistoryScreen() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('all'); // all, payment, subscription_event
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const navigation = useNavigation();

  const fetchHistory = async (pageNum, filterType, isRefresh = false) => {
    if (isRefresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    try {
      const response = await client.get(`/api/v1/history?page=${pageNum}&limit=20&type=${filterType}`);
      const data = response.data;
      
      if (isRefresh || pageNum === 1) {
        setItems(data.items);
      } else {
        setItems(prev => [...prev, ...data.items]);
      }
      
      setHasMore(pageNum < data.pages);
    } catch (error) {
      console.warn('History fetch error', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    setPage(1);
    fetchHistory(1, filter, true);
  }, [filter]);

  const handleRefresh = () => {
    setPage(1);
    fetchHistory(1, filter, true);
  };

  const handleLoadMore = () => {
    if (!isLoading && !isRefreshing && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchHistory(nextPage, filter, false);
    }
  };

  const getEventStyle = (item) => {
    if (item.type === 'payment') {
      return { 
        icon: '💳', 
        bg: theme.colors.brandMuted, 
        badgeBg: item.status === 'paid' ? theme.colors.brandMuted : item.status === 'recharge_pending' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(239, 68, 68, 0.15)',
        badgeText: item.status === 'paid' ? theme.colors.brand : item.status === 'recharge_pending' ? '#F59E0B' : theme.colors.red
      };
    }
    
    switch (item.subtype) {
      case 'Added':
      case 'Restored':
        return { icon: '➕', bg: theme.colors.brandMuted, badgeBg: theme.colors.brandMuted, badgeText: theme.colors.brand };
      case 'Cancelled':
        return { icon: '✖', bg: 'rgba(239, 68, 68, 0.15)', badgeBg: 'rgba(239, 68, 68, 0.15)', badgeText: theme.colors.red };
      case 'Detected':
        return { icon: '⚠️', bg: 'rgba(245, 158, 11, 0.15)', badgeBg: 'rgba(245, 158, 11, 0.15)', badgeText: '#F59E0B' };
      default:
        return { icon: '🛡️', bg: theme.colors.bgRaised, badgeBg: theme.colors.bgRaised, badgeText: theme.colors.text2 };
    }
  };

  const formatDate = (isoStr) => {
    if (!isoStr) return '';
    try {
      const date = new Date(isoStr);
      return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ' ' + date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
    } catch {
      return isoStr;
    }
  };

  const handleRowPress = (item) => {
    if (item.type === 'payment') {
      // In a real app we might navigate to a Receipt Screen
      alert(`Payment ID: ${item.id}\nStatus: ${item.status}`);
    } else {
      navigation.navigate('Manage');
    }
  };

  const renderItem = ({ item }) => {
    const style = getEventStyle(item);
    
    return (
      <TouchableOpacity 
        style={styles.card} 
        activeOpacity={0.7}
        onPress={() => handleRowPress(item)}
      >
        <View style={styles.cardLeft}>
          <View style={[styles.iconBox, { backgroundColor: style.bg }]}>
            <Text style={styles.iconText}>{style.icon}</Text>
          </View>
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
            <Text style={styles.cardTime}>{formatDate(item.timestamp)}</Text>
          </View>
        </View>
        
        <View style={styles.cardRight}>
          {item.amount !== null && (
            <Text style={styles.amountText}>₹{item.amount}</Text>
          )}
          <View style={[styles.badge, { backgroundColor: style.badgeBg }]}>
            <Text style={[styles.badgeText, { color: style.badgeText }]}>
              {item.type === 'payment' ? item.status : item.subtype}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderFooter = () => {
    if (!isLoading) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={theme.colors.brand} />
      </View>
    );
  };

  const renderEmpty = () => {
    if (isLoading || isRefreshing) return null;
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>📭</Text>
        <Text style={styles.emptyTitle}>No history yet</Text>
        <Text style={styles.emptySubtitle}>Your payments and subscription changes will appear here.</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Filter Header */}
      <View style={styles.filterContainer}>
        {['all', 'payment', 'subscription_event'].map(f => (
          <TouchableOpacity 
            key={f}
            style={[styles.filterBtn, filter === f && styles.filterBtnActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f === 'all' ? 'All' : f === 'payment' ? 'Payments' : 'Changes'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={items}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={theme.colors.brand}
            colors={[theme.colors.brand]}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.bgBase,
  },
  filterContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
    backgroundColor: theme.colors.bgSurface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.bgBorder,
  },
  filterBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: theme.colors.bgRaised,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  filterBtnActive: {
    backgroundColor: theme.colors.brandMuted,
    borderColor: 'rgba(20, 184, 166, 0.3)',
  },
  filterText: {
    color: theme.colors.text3,
    fontSize: 13,
    fontWeight: '600',
  },
  filterTextActive: {
    color: theme.colors.brand,
    fontWeight: '700',
  },
  listContent: {
    padding: 16,
    paddingBottom: 40,
  },
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(30, 37, 50, 0.5)',
    borderWidth: 1,
    borderColor: theme.colors.bgBorder,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconText: {
    fontSize: 20,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    color: theme.colors.text1,
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  cardTime: {
    color: theme.colors.text3,
    fontSize: 12,
    fontWeight: '500',
  },
  cardRight: {
    alignItems: 'flex-end',
  },
  amountText: {
    color: theme.colors.text1,
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 48,
    opacity: 0.5,
    marginBottom: 16,
  },
  emptyTitle: {
    color: theme.colors.text2,
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  emptySubtitle: {
    color: theme.colors.text3,
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});
