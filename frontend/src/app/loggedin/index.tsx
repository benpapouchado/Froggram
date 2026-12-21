import { View, Text, Button, StyleSheet, Animated } from "react-native";
import { useEffect, useState, useRef, ReactNode, useCallback } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Profile from './tabs/profile';
import Upload from './tabs/upload';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useAuth, User } from "../../context/AuthContext";
import { useFocusEffect } from '@react-navigation/native';

interface Props { children: ReactNode; }


export function FadeIn({ children }: Props) {
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useFocusEffect(
        useCallback(() => {
            fadeAnim.setValue(0);

            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 200,
                useNativeDriver: true,
            }).start();

            return () => {
                fadeAnim.stopAnimation();
            };
        }, [fadeAnim])
    );

    return (
        <Animated.View style={{
            flex: 1,
            opacity: fadeAnim,
        }}>
            {children}
        </Animated.View>
    );
}

function FeedScreen() {
    return (
        <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Text>Feed!</Text>
        </SafeAreaView>
    );
}

function ExploreScreen() {
    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Text>Settings!</Text>
        </View>
    );
}

function UploadScreen() {
    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Text>Settings!</Text>
        </View>
    );
}

function ActivityScreen() {
    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Text>Settings!</Text>
        </View>
    );
}

function ProfileScreen() {
    const { user } = useAuth();

    if (!user) {
        return <FeedScreen />;
    }

    return (
        <FadeIn>
            <Profile
                userId={user.userId ?? ""}
                username={user.username ?? ""}
                bio={user.bio ?? ""}
            />
        </FadeIn>
    );
}

export default function HomeScreen() {
    const Tab = createBottomTabNavigator();

    const { user } = useAuth();
    return (<NavigationContainer>

        <Tab.Navigator

            screenOptions={{
                tabBarActiveTintColor: 'tomato',
                tabBarInactiveTintColor: 'black',
                headerShown: false,
            }}
        >
            <Tab.Screen name="Home"
                options={{ tabBarIcon: ({ color }) => <FontAwesome size={28} name="home" color={color} />, }}
                component={FeedScreen} />
            <Tab.Screen name="Explore"
                options={{ tabBarIcon: ({ color }) => <FontAwesome size={28} name="search" color={color} />, }}
                component={ExploreScreen} />
            <Tab.Screen name="Upload"
                options={{ tabBarIcon: ({ color }) => <FontAwesome size={28} name="plus-circle" color={color} />, }}
                component={Upload} />
            <Tab.Screen name="Activity"
                options={{ tabBarIcon: ({ color }) => <FontAwesome size={28} name="heart" color={color} />, }}
                component={ActivityScreen} />
            <Tab.Screen name="Profile" options={{
                tabBarIcon: ({ color }) => <FontAwesome size={28} name="user" color={color} />,
            }} component={user ? () => ProfileScreen() : FeedScreen} />
        </Tab.Navigator>
    </NavigationContainer>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    title: {
        fontSize: 24,
        marginBottom: 20,
    },
});