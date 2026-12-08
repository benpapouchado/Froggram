
import { useState } from "react";
import {
    View,
    TextInput,
    Button,
    Text,
    StyleSheet,
    Pressable,
    TouchableWithoutFeedback,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack, useRouter } from 'expo-router';
import { register } from "../auth/sign-in-service";
import CustomDatePicker from './Date/CustomDatePicker';
import * as ImagePicker from 'expo-image-picker';
import { Alert, Keyboard } from "react-native";
import { Image } from "expo-image";

export default function Register() {

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [bio, setBio] = useState("");
    const [dateOfBirth, setDateOfBirth] = useState<Date>(new Date());
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const [image, setImage] = useState<string | null>(null);
    const [mimeType, setMimeType] = useState<string | null>(null);

    const pickImage = async () => {

        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permissionResult.granted) {
            Alert.alert('Permission required', 'Permission to access the media library is required.');
            return;
        }

        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images', 'videos'],
            allowsEditing: true,
            aspect: [16, 9],
            quality: 1,
        });

        if (!result.canceled) {
            setImage(result.assets[0].uri);
            setMimeType(result.assets[0].mimeType || "image/jpeg");
        }
    };

    const handleRegister = async () => {
        try {
            setError("");

            await register(username, password, bio, dateOfBirth);
        } catch (err: any) {
            setError(err.message || "Login failed");
        } finally {
            setLoading(false);
            if (error === "") {
                router.push('../sign-in');
            }
        }
    };

    const input = (input: string, placeholder: string) => (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
            <View style={{ flex: 1 }}>
                <TextInput
                    style={styles.input}
                    placeholder={placeholder}
                    placeholderTextColor="#A0A0A0"
                    value={input}
                    onChangeText={setUsername}
                    autoCapitalize="none"
                    autoCorrect={false}
                    onPress={Keyboard.dismiss}
                />
            </View>
        </TouchableWithoutFeedback>
    );

    const size = 220;

    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} >
            <SafeAreaView style={styles.container}>
                <View style={styles.form}>
                    <Text style={styles.title}>Register</Text>

                    <View style={{ alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                        <Pressable onPress={pickImage}>
                            {image ? (
                                <Image
                                    source={image}
                                    style={{
                                        width: size,
                                        height: size,
                                        borderRadius: size / 2,
                                    }}
                                    contentFit="cover"
                                />
                            ) : (
                                <>
                                    <Image source={require('../../assets/images/profile-pic/profile_pic.png')}
                                        style={{ width: size, height: size }} />
                                    <Text style={styles.buttonText}>Pick Image</Text></>
                            )}
                        </Pressable>
                    </View>

                    <TextInput
                        style={styles.input}
                        placeholder="Username"
                        placeholderTextColor="#A0A0A0"
                        value={username}
                        onChangeText={setUsername}
                        autoCapitalize="none"
                        autoCorrect={false}
                    />

                    <TextInput
                        style={styles.input}
                        placeholder="Password"
                        placeholderTextColor="#A0A0A0"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                    />

                    <TextInput
                        style={styles.input}
                        placeholder="Bio"
                        placeholderTextColor="#A0A0A0"
                        value={bio}
                        onChangeText={setBio}
                    />

                    <Text>Date of Birth</Text>
                    <CustomDatePicker
                        date={dateOfBirth}
                        onDateChange={(selectedDate) => {
                            setDateOfBirth(selectedDate);
                        }}
                    />
                    {error ? (
                        <Text style={styles.error}>{error}</Text>
                    ) : null}

                    <Pressable

                        onPress={handleRegister}
                        disabled={loading}
                        style={styles.button}
                    >
                        <Text style={styles.buttonText}>Create Account</Text>
                    </Pressable>
                </View>
            </SafeAreaView>
        </TouchableWithoutFeedback>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        paddingHorizontal: 20,
    },
    form: {
        gap: 15,
    },
    title: {
        fontSize: 28,
        fontWeight: "bold",
        textAlign: "center",
    },
    input: {
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 10,
        padding: 14,
        fontSize: 16,
        color: "#000000",
    },
    error: {
        color: "red",
    },
    button: {
        marginTop: 20,
        borderRadius: 10,
        overflow: "hidden",
        borderWidth: 1,
        backgroundColor: "#c6310f",
        padding: 15,
        alignItems: "center",
    },
    buttonText: {
        color: "#000000",
        fontSize: 16,
        fontWeight: "bold",
        alignSelf: "center",
    },
});
