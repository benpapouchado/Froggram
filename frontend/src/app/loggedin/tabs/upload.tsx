import { useState } from "react";
import { Button, Pressable, StyleSheet, TextInput, Text, View, Alert } from "react-native";
import { Image } from "expo-image";
import { useAuth } from "../../../context/AuthContext";
import { pickImage, takePhoto, upload } from "../post/uploader";

const API_URL = process.env.EXPO_PUBLIC_API_URL;


export default function ImageSelect() {
    const [image, setImage] = useState({ uri: "", mimeType: "" });
    const [mimeType, setMimeType] = useState<string | null>();
    const { user } = useAuth();
    const [openList, setOpenList] = useState<boolean>(false);
    const [caption, setCaption] = useState<string | null>();

    const [error, setError] = useState("");

    const validUser = () => {
        if (!user) {
            throw new Error("User not found");
        }
    }

    validUser();

    return (
        

        <View style={imageSelect.container}>
            <Button title="Photo Library" onPress={async () => {
                const pickedImage = await pickImage();
                if (pickedImage) {
                    setImage(pickedImage);
                    setMimeType(pickedImage.mimeType);
                }
            }} />
            <Button title="Take a photo" onPress={async () => {
                const takenPhoto = await takePhoto();
                if (takenPhoto) {
                    setImage(takenPhoto);
                    setMimeType(takenPhoto.mimeType);
                }
            }} />

            {image &&
                <View>
                    <TextInput
                        style={imageSelect.input}
                        placeholder="Caption"
                        value={caption || ""}
                        onChangeText={setCaption}
                    />
                    <Image source={{ uri: image.uri }} style={imageSelect.image} />
                    <Pressable onPress={() => {
                        if (!user) {
                            throw new Error("User not found");
                        }
                        upload(false, { uri: image.uri, mimeType: image.mimeType }, user.userId, caption);
                    }}
                        style={{
                            padding: 15,
                            backgroundColor: "#007AFF",
                            borderRadius: 10,
                            alignItems: "center",
                            margin: 20,
                        }}>
                        <Text>Upload</Text></Pressable>
                </View>}
        </View>
    );
}

const imageSelect = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    image: {
        width: 400,
        height: 400,
    },
    input: {
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 10,
        padding: 14,
        fontSize: 16,
        margin: 5,
    },
});