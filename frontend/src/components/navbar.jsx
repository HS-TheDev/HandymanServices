import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";

const BottomNav = ({ state, descriptors, navigation }) => {
  return (
    <View style={styles.container}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label =
          options.tabBarLabel !== undefined
            ? options.tabBarLabel
            : options.title !== undefined
            ? options.title
            : route.name;

        const iconName =
          route.name === "Home"
            ? "home"
            : route.name === "Schedule"
            ? "calendar"
            : "user";

        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <TouchableOpacity
            key={index}
            accessibilityRole="button"
            onPress={onPress}
            style={[styles.tab, isFocused && styles.activeTab]}
          >
            <Icon
              name={iconName}
              size={24}
              color={isFocused ? "#fff" : "#4A90E2"}
            />
            <Text style={[styles.label, isFocused && styles.activeLabel]}>
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: "#4A90E2",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingVertical: 10,
    elevation: 5,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 5,
  },
  activeTab: {
    backgroundColor: "#357ABD",
    borderRadius: 15,
    marginHorizontal: 8,
    paddingVertical: 6,
  },
  label: {
    fontSize: 12,
    marginTop: 3,
    color: "#fff",
  },
  activeLabel: {
    fontWeight: "bold",
    color: "#fff",
  },
});

export default BottomNav;
