import { View, Text, Button, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Profile from './tabs/profile';
import Upload from './tabs/upload';
import FontAwesome from '@expo/vector-icons/FontAwesome';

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

export default function HomeScreen() {
    const Tab = createBottomTabNavigator();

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
            }} component={Profile} />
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