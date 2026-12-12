import type { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Login: { registeredNotice?: string } | undefined;
  Register: undefined;
};

export type HomeStackParamList = {
  HomeFeed: undefined;
  StoryDetails: { articleId: number };
};

export type SearchStackParamList = {
  SmartSearch: undefined;
  StoryDetails: { articleId: number };
};

export type FavouritesStackParamList = {
  FavouritesList: undefined;
  StoryDetails: { articleId: number };
};

export type MainTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  SearchTab: NavigatorScreenParams<SearchStackParamList>;
  FavouritesTab: NavigatorScreenParams<FavouritesStackParamList>;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
};
