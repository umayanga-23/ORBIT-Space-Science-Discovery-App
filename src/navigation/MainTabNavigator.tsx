import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StoryDetailsScreen } from '../features/details/StoryDetailsScreen';
import { FavouritesScreen } from '../features/favourites/FavouritesScreen';
import { HomeScreen } from '../features/home/HomeScreen';
import { SmartSearchScreen } from '../features/search/SmartSearchScreen';
import type {
  FavouritesStackParamList,
  HomeStackParamList,
  MainTabParamList,
  SearchStackParamList,
} from '../types/navigation';
import { OrbitTabBar } from './OrbitTabBar';

const Tab = createBottomTabNavigator<MainTabParamList>();
const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const SearchStack = createNativeStackNavigator<SearchStackParamList>();
const FavouritesStack = createNativeStackNavigator<FavouritesStackParamList>();

function HomeStackNavigator() {
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeStack.Screen name="HomeFeed" component={HomeScreen} />
      <HomeStack.Screen name="StoryDetails" component={StoryDetailsScreen} />
    </HomeStack.Navigator>
  );
}

function FavouritesStackNavigator() {
  return (
    <FavouritesStack.Navigator screenOptions={{ headerShown: false }}>
      <FavouritesStack.Screen name="FavouritesList" component={FavouritesScreen} />
      <FavouritesStack.Screen name="StoryDetails" component={StoryDetailsScreen} />
    </FavouritesStack.Navigator>
  );
}

function SearchStackNavigator() {
  return (
    <SearchStack.Navigator screenOptions={{ headerShown: false }}>
      <SearchStack.Screen name="SmartSearch" component={SmartSearchScreen} />
      <SearchStack.Screen name="StoryDetails" component={StoryDetailsScreen} />
    </SearchStack.Navigator>
  );
}

export function MainTabNavigator() {
  return (
    <Tab.Navigator
      tabBar={(props) => <OrbitTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="HomeTab" component={HomeStackNavigator} options={{ title: 'Home' }} />
      <Tab.Screen
        name="FavouritesTab"
        component={FavouritesStackNavigator}
        options={{ title: 'Saved' }}
      />
      <Tab.Screen
        name="SearchTab"
        component={SearchStackNavigator}
        options={{ title: 'Search' }}
      />
    </Tab.Navigator>
  );
}
