
import { useState } from "react";
import { Stack, useRouter } from 'expo-router';
import {
    View,
    TextInput,
    Keyboard,
    Text,
    StyleSheet,
    Pressable,
    TouchableWithoutFeedback
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "@/context/AuthContext";

export function LoginForm() {
    const { login } = useAuth();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const router = useRouter();

    const handleLogin = async () => {
        try {
            setLoading(true);
            setError("");

            await login(username, password);
        } catch (err: any) {
            setError(err.message || "Login failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} >
            <SafeAreaView style={styles.container}>
                <View style={styles.form}>
                    <Text style={styles.title}>Login</Text>

                    <Text>Username</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Username"
                        value={username.trim()}
                        onChangeText={setUsername}
                        autoCapitalize="none"
                        autoCorrect={false}
                    />

                    <Text>Password</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Password"
                        value={password.trim()}
                        onChangeText={setPassword}
                        secureTextEntry
                    />

                    {error ? (
                        <Text style={styles.error}>{error}</Text>
                    ) : null}

                    <Pressable onPress={handleLogin} disabled={loading} style={styles.loginButton}>
                        <Text style={styles.buttonText}>{loading ? "Logging in..." : "Login"}</Text>
                    </Pressable>

                    <Text style={{ textAlign: "center" }}>OR</Text>

                    <Pressable onPress={() => router.navigate('/register')} style={styles.registerButton}>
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
    },
    error: {
        color: "red",
    },
    loginButton: {
        marginTop: 20,
        marginBottom: 10,
        borderRadius: 10,
        overflow: "hidden",
        borderWidth: 1,
        backgroundColor: "#c6310f",
        padding: 15,
        alignItems: "center",
    },
    registerButton: {
        marginTop: 20,
        borderRadius: 10,
        overflow: "hidden",
        borderWidth: 1,
        backgroundColor: "black",
        color: "white",
        padding: 15,
        alignItems: "center",
    },
    buttonText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "bold",
    },
});
