export const reactNativeTopics = [
  {
    id: "react-native-what-is",
    subjectId: "react-native",
    title: "What is React Native?",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["react-native", "mobile", "cross-platform", "architecture"],
    updatedAt: "2026-12-01",
    simpleAnalogy:
      "React Native is like a bilingual universal translator. You write your instructions in JavaScript, and React Native translates and renders genuine native iOS (UIKit/SwiftUI) and Android (View/Jetpack Compose) components on the actual device screen—not a slow embedded browser.",
    interviewPitch:
      "React Native is an open-source cross-platform mobile framework developed by Meta. It allows developers to build truly native iOS and Android apps using React and JavaScript/TypeScript. Unlike hybrid web-view wrappers (like Cordova or Ionic), React Native renders real native platform UI widgets, achieving near-native performance while sharing up to 90%+ of code across platforms.",
    definition:
      "React Native is a framework for building native mobile applications using React, declarative component-driven UI, and JavaScript running alongside native platform threads.",
    whyItMatters:
      "Allows engineering teams to ship high-performance mobile apps for iOS and Android with a single unified codebase, drastically reducing development cost and time-to-market.",
    flowSteps: [
      "Write React Component in JavaScript / TypeScript",
      "Metro Bundler Packages JavaScript Code",
      "JavaScript Runtime Executes App Logic",
      "React Native Communicates with Native Platform",
      "Native Views Rendered on iOS & Android",
    ],
    codeExample: {
      title: "Hello World in React Native",
      language: "jsx",
      code: `import React from 'react';
import { StyleSheet, Text, View, StatusBar } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" />
        <Text style={styles.title}>Welcome to React Native! 🚀</Text>
        <Text style={styles.subtitle}>True native performance with React.</Text>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#64748b',
  },
});`,
    },
    codeWalkthrough: [
      "Instead of HTML <div> and <p>, React Native uses native primitive components like <View> and <Text>.",
      "StyleSheet.create creates optimized style references similar to CSS Flexbox, but all styling is handled in JavaScript.",
      "<SafeAreaView> ensures content doesn't collide with the notch, Dynamic Island, or status bar.",
    ],
    commonMistakes: [
      "Trying to render raw text directly inside a <View> without wrapping it in a <Text> component (causes an immediate runtime error).",
      "Confusing React Native with hybrid web wrappers like Cordova or Capacitor—React Native renders real native views, not a webview.",
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        question: "How does React Native differ from React (React DOM)?",
        answer:
          "React DOM renders to the browser's Document Object Model (DOM) using HTML elements (div, span, p). React Native compiles and maps components to platform-native UI widgets (UIView on iOS, android.view.View on Android).",
      },
      {
        difficulty: "Intermediate",
        question: "What is the Metro Bundler in React Native?",
        answer:
          "Metro is the dedicated JavaScript bundler for React Native. It compiles all JSX, TypeScript, and assets into a single optimized JavaScript bundle served via Fast Refresh during development and embedded into the native app binary for release.",
      },
      {
        difficulty: "Advanced",
        question: "What is the difference between React Native CLI and Expo?",
        answer:
          "Expo is a managed framework on top of React Native that provides pre-configured native modules, cloud builds (EAS), and no need for Xcode/Android Studio setup. React Native CLI gives full direct access to native iOS/Android code, custom native pods, and third-party native SDKs.",
      },
    ],
  },
  {
    id: "react-native-core-components",
    subjectId: "react-native",
    title: "Core Components & Flexbox",
    difficulty: "Beginner",
    readTime: "4 min",
    tags: ["react-native", "components", "flexbox", "styling"],
    updatedAt: "2026-12-01",
    simpleAnalogy:
      "Core components are the fundamental building blocks of your mobile UI—think of <View> as a <div>, <Text> as a <span>, and <ScrollView> as a container with overflow scroll enabled, all styled with mobile-first Flexbox defaults.",
    interviewPitch:
      "React Native provides a suite of cross-platform core components that map directly to native platform equivalents. Styling uses a JavaScript subset of CSS Flexbox powered by the Yoga layout engine, with one key difference from the web: flexDirection defaults to 'column' instead of 'row'.",
    definition:
      "Core components are pre-built, platform-agnostic React elements (<View>, <Text>, <Image>, <TextInput>, <ScrollView>, <FlatList>) that render native UI controls on iOS and Android.",
    whyItMatters:
      "Understanding core primitives and mobile layout rules is essential for creating responsive, smooth 60fps mobile layouts across thousands of device screen sizes.",
    flowSteps: [
      "Define Component with Core Primitives (<View>, <Text>)",
      "Apply Flexbox Styles (flex: 1, flexDirection: 'column')",
      "Yoga Layout Engine Calculates Pixel Coordinates",
      "Native Views Placed at Calculated Geometry",
    ],
    codeExample: {
      title: "Core Components Layout Example",
      language: "jsx",
      code: `import React from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet } from 'react-native';

const DATA = [
  { id: '1', title: 'Components & JSX' },
  { id: '2', title: 'State & Props' },
  { id: '3', title: 'Navigation' },
];

export default function TopicList() {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>React Native Fundamentals</Text>
      <FlatList
        data={DATA}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} activeOpacity={0.7}>
            <Text style={styles.cardText}>{item.title}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f8fafc' },
  heading: { fontSize: 20, fontWeight: '700', marginBottom: 12 },
  card: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardText: { fontSize: 16, color: '#1e293b', fontWeight: '500' },
});`,
    },
    codeWalkthrough: [
      "FlatList virtualizes long lists by only rendering visible items in the viewport, conserving mobile memory.",
      "TouchableOpacity provides native opacity feedback when tapped by the user.",
      "flexDirection in React Native defaults to column, so items stack vertically by default.",
    ],
    commonMistakes: [
      "Using ScrollView for hundreds or thousands of items instead of FlatList, causing excessive memory usage and frame drops.",
      "Attempting to use CSS units like 'px', 'em', or 'rem'—React Native styles only accept unitless density-independent numbers.",
    ],
    interviewQuestions: [
      {
        difficulty: "Beginner",
        question: "Why should you use FlatList instead of ScrollView for large datasets?",
        answer:
          "ScrollView renders all its child components all at once into memory, which causes lag and crashes for large lists. FlatList lazily renders only the items currently on or near the screen, unmounting offscreen views to keep memory consumption low.",
      },
      {
        difficulty: "Intermediate",
        question: "How does Flexbox in React Native differ from Flexbox on the web?",
        answer:
          "In React Native: 1) flexDirection defaults to 'column' (on the web it defaults to 'row'); 2) flex accepts a single number; 3) dimensions are unitless density-independent pixels (dp/pt) rather than px/rem.",
      },
    ],
  },
  {
    id: "react-native-architecture",
    subjectId: "react-native",
    title: "New Architecture: Fabric & TurboModules",
    difficulty: "Intermediate",
    readTime: "5 min",
    tags: ["react-native", "fabric", "turbomodules", "new-architecture", "jsi"],
    updatedAt: "2026-12-01",
    simpleAnalogy:
      "In the Old Architecture, JavaScript and Native code were like two islands connected only by a slow ferry (the JSON Bridge) that departed on a schedule. In the New Architecture, JSI built a high-speed direct highway where JS can call C++ and native functions directly and synchronously without JSON serialization.",
    interviewPitch:
      "React Native's New Architecture replaces the legacy asynchronous JSON Bridge with JSI (JavaScript Interface), Fabric (the concurrent rendering engine), and TurboModules (lazy-loaded native modules). This allows direct C++ synchronous communication, seamless integration with React 18/19 Concurrent features, and instant startup times.",
    definition:
      "The New Architecture is the complete rewrite of React Native's underlying system, featuring JSI for direct memory sharing, Fabric for concurrent rendering, and TurboModules for lazy native module execution.",
    whyItMatters:
      "Eliminates the performance bottleneck of JSON serialization over the bridge, removes UI frame drops during fast scrolling, and unlocks synchronous native measurements.",
    flowSteps: [
      "JavaScript Interface (JSI) exposes C++ host objects directly to JS",
      "Fabric creates native Component Descriptors synchronously",
      "Yoga computes layout in C++ thread-safely",
      "Host Platform (iOS/Android) mounts UI without async JSON serialization",
    ],
    codeExample: {
      title: "Verifying New Architecture (Fabric) in Code",
      language: "javascript",
      code: `// In modern React Native (0.74+), Fabric is enabled by default.
// You can check if Fabric is active at runtime:

export function isFabricEnabled() {
  return Boolean(global?.nativeFabricUIManager);
}

console.log("Is Fabric active:", isFabricEnabled());
// Output: Is Fabric active: true`,
    },
    codeWalkthrough: [
      "global.nativeFabricUIManager is bound directly to the JavaScript global object via JSI.",
      "If enabled, component tree reconciliation and layout calculations happen directly through C++.",
    ],
    commonMistakes: [
      "Assuming the New Architecture requires rewriting all React code—most application-level React Native code remains identical.",
      "Forgetting to install CocoaPods (pod install) and rebuild the binary after installing native libraries that support the new architecture.",
    ],
    interviewQuestions: [
      {
        difficulty: "Intermediate",
        question: "What was the main limitation of the legacy React Native Bridge?",
        answer:
          "The legacy bridge was asynchronous, serialized all data to JSON strings back and forth across threads, and batched messages. This caused noticeable UI stutter during rapid user events like quick scrolling, dragging, or animations.",
      },
      {
        difficulty: "Advanced",
        question: "What is JSI (JavaScript Interface) and why is it revolutionary for React Native?",
        answer:
          "JSI is a unified C++ API that allows the JavaScript engine (Hermes, V8) to hold direct references to C++ Host Objects and vice versa. It removes the need for JSON serialization and allows JS to call native functions synchronously.",
      },
    ],
  },
];
