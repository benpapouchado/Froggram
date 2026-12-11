import { CameraMode, CameraType, CameraView, useCameraPermissions, } from "expo-camera";
import * as ImagePicker from 'expo-image-picker';
import { useRef, useState } from "react";
import { Button, Pressable, StyleSheet, TextInput, Text, View, Alert } from "react-native";
import { Image } from "expo-image";
import * as ImageManipulator from 'expo-image-manipulator';
import AntDesign from "@expo/vector-icons/AntDesign";
import Feather from "@expo/vector-icons/Feather";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { fetchPreSignedUrlToUpload, postPhotoToS3, savePostToDatabase } from '../post/post';
import { useAuth } from "../../../context/AuthContext";
import { createThumbnail } from "../post/thumbnail";


export async function pickImage() {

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
        return { uri: result.assets[0].uri, mimeType: result.assets[0].mimeType || "image/jpeg" };
    }
};

export async function takePhoto() {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();

    if (!permissionResult.granted) {
        Alert.alert('Permission required', 'Permission to access the camera is required.');
        return;
    }

    let result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
    });

    if (!result.canceled) {
        return { uri: result.assets[0].uri, mimeType: result.assets[0].mimeType || "image/jpeg" };
    }

};

export async function upload(
    isProfilePicture: boolean,
    image: { uri: string, mimeType: string },
    userId: string,
    caption?: string | null) {

    try {

        if (!image) {
            throw new Error("No image selected");
        }

        if (!userId) {
            throw new Error("User ID unavailable");
        }

        const url = await fetchPreSignedUrlToUpload(userId, isProfilePicture);

        if (!url?.originalUrl) {
            throw new Error("Backend did not return an S3 URL");
        }

        if (!url?.thumbnailUrl) {
            throw new Error("Backend did not return an S3 thumbnail URL");
        }

        const thumbnail = await createThumbnail(image.uri);

        await postPhotoToS3(
            image.uri,
            url.originalUrl,
            image.mimeType || "image/jpeg"
        );

        await postPhotoToS3(
            thumbnail,
            url.thumbnailUrl,
            image.mimeType || "image/jpeg"
        );

        await savePostToDatabase(
            isProfilePicture,
            userId,
            url?.id,
            caption);


    } catch (err: any) {
        console.error("UPLOAD ERROR:", err);
    }
};