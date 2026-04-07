import React from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ViewStyle,
  ImageStyle,
} from "react-native";
import { Colors, BorderRadius, FontSizes } from "../../constants/theme";

interface AvatarProps {
  source?: { uri: string } | number;
  name?: string;
  size?: "sm" | "md" | "lg" | "xl";
  style?: ImageStyle;
}

export const Avatar: React.FC<AvatarProps> = ({
  source,
  name,
  size = "md",
  style,
}) => {
  const getSize = () => {
    switch (size) {
      case "sm":
        return 32;
      case "lg":
        return 56;
      case "xl":
        return 80;
      default:
        return 40;
    }
  };

  const getFontSize = () => {
    switch (size) {
      case "sm":
        return FontSizes.xs;
      case "lg":
        return FontSizes.xl;
      case "xl":
        return FontSizes.xxl;
      default:
        return FontSizes.md;
    }
  };

  const getInitials = (name: string) => {
    const words = name.trim().split(" ");
    if (words.length === 1) {
      return words[0].charAt(0).toUpperCase();
    }
    return (
      words[0].charAt(0) + words[words.length - 1].charAt(0)
    ).toUpperCase();
  };

  const dimension = getSize();

  if (source) {
    return (
      <Image
        source={source}
        style={[
          styles.image,
          {
            width: dimension,
            height: dimension,
            borderRadius: dimension / 2,
          },
          style,
        ]}
      />
    );
  }

  return (
    <View
      style={[
        styles.fallback,
        {
          width: dimension,
          height: dimension,
          borderRadius: dimension / 2,
        },
        style,
      ]}
    >
      <Text style={[styles.initials, { fontSize: getFontSize() }]}>
        {name ? getInitials(name) : "?"}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  image: {
    backgroundColor: Colors.muted,
  },
  fallback: {
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  initials: {
    color: Colors.primaryForeground,
    fontWeight: "600",
  },
});
