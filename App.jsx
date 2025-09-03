// App.js
import React, { useRef, useState, useEffect } from "react";
import {
  SafeAreaView,
  StyleSheet,
  View,
  ActivityIndicator,
  BackHandler,
  Platform,
  Linking,
  Text,
  TouchableOpacity,
  StatusBar,
  useColorScheme,
} from "react-native";
import Constants from 'expo-constants';
import { WebView } from "react-native-webview";

const START_URL = "https://ponnarasu.me"; // <- change to your site

export default function App() {
  const webviewRef = useRef(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [loading, setLoading] = useState(true);
  const colorScheme = useColorScheme(); // Gets system theme (light/dark)

  // Configure status bar based on system theme
  const statusBarStyle = colorScheme === 'dark' ? 'light-content' : 'dark-content';
  const statusBarBackgroundColor = colorScheme === 'dark' ? '#000000' : '#ffffff';

  // Android hardware back button handling
  useEffect(() => {
    if (Platform.OS !== "android") return;

    const onBackPress = () => {
      if (canGoBack && webviewRef.current) {
        webviewRef.current.goBack();
        return true; // handled
      }
      return false; // let OS handle
    };

    const subscription = BackHandler.addEventListener("hardwareBackPress", onBackPress);
    return () => subscription.remove();
  }, [canGoBack]);

  // helper: open external links in browser (change allowedHost to your domain)
  const allowedHost = new URL(START_URL).host;
  const handleShouldStartLoadWithRequest = (request) => {
    try {
      const url = request.url;
      const host = new URL(url).host;

      // If the URL is external to our allowed host, open externally
      if (host !== allowedHost) {
        Linking.openURL(url).catch(() => {});
        return false; // prevent WebView load
      }
    } catch (e) {
      // If URL parsing fails, allow load
    }
    return true;
  };

  // receive messages from the web content (window.ReactNativeWebView.postMessage(...))
  const handleOnMessage = (event) => {
    const payload = event.nativeEvent.data;
    console.log("[WebView → RN] message:", payload);
    // handle messages (JSON strings or plain text)
  };

  // send a message to the web page (example)
  const postMessageToWeb = (msg) => {
    // webviewRef.current.postMessage is provided by react-native-webview
    try {
      webviewRef.current?.postMessage(JSON.stringify({ from: "native", msg }));
    } catch (e) {
      // fallback: inject a script to dispatch an event
      const safe = `window.dispatchEvent(new MessageEvent('message',{data: ${JSON.stringify(
        msg
      )}})); true;`;
      webviewRef.current?.injectJavaScript(safe);
    }
  };

  // Enhanced JS injection - includes theme detection and system info
  const injectedJS = `
    window.__IS_NATIVE_APP__ = true;
    window.__NATIVE_THEME__ = '${colorScheme}';
    window.__PLATFORM__ = '${Platform.OS}';
    
    // Optional: Listen for theme changes from native
    window.addEventListener('message', function(event) {
      if (event.data && event.data.type === 'THEME_CHANGED') {
        window.__NATIVE_THEME__ = event.data.theme;
        // Your website can listen for this and update its theme
        window.dispatchEvent(new CustomEvent('nativeThemeChanged', { 
          detail: { theme: event.data.theme } 
        }));
      }
    });
    
    true;
  `;

  const containerStyle = [
    styles.container,
    { backgroundColor: colorScheme === 'dark' ? '#000000' : '#ffffff' }
  ];

  return (
    <View style={containerStyle}>
      <StatusBar 
        barStyle={statusBarStyle}
        backgroundColor={statusBarBackgroundColor}
        translucent={false}
      />
      
      {/* Add explicit status bar spacing */}
      <View style={{ 
        height: Constants.statusBarHeight,
        backgroundColor: statusBarBackgroundColor 
      }} />

      <View style={styles.contentContainer}>
        {loading && (
          <View style={[
            styles.loadingOverlay,
            { backgroundColor: colorScheme === 'dark' ? 'rgba(0,0,0,0.7)' : 'rgba(255,255,255,0.7)' }
          ]}>
            <ActivityIndicator size="large" color={colorScheme === 'dark' ? '#ffffff' : '#000000'} />
          </View>
        )}

        <WebView
          ref={webviewRef}
          source={{ uri: START_URL }}
          style={styles.webview}
          originWhitelist={["*"]}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          startInLoadingState={true}
          renderLoading={() => (
            <View style={styles.loader}>
              <ActivityIndicator size="large" color={colorScheme === 'dark' ? '#ffffff' : '#000000'} />
              <Text style={{ 
                marginTop: 8, 
                color: colorScheme === 'dark' ? '#ffffff' : '#000000' 
              }}>
                Loading…
              </Text>
            </View>
          )}
          onLoadStart={() => setLoading(true)}
          onLoadEnd={() => setLoading(false)}
          onNavigationStateChange={(nav) => setCanGoBack(nav.canGoBack)}
          onMessage={handleOnMessage}
          injectedJavaScript={injectedJS}
          onShouldStartLoadWithRequest={handleShouldStartLoadWithRequest}
          // Additional WebView props for better experience
          allowsBackForwardNavigationGestures={true}
          decelerationRate={Platform.OS === 'ios' ? 'normal' : 0.998}
          showsHorizontalScrollIndicator={false}
          showsVerticalScrollIndicator={false}
        />

        {/* Remove or comment out this section to eliminate the white bottom bar */}
        {/* 
        <View style={styles.bottomBar}>
          <TouchableOpacity
            onPress={() => postMessageToWeb("Hello from React Native")}
            style={styles.button}
          >
            <Text style={styles.buttonText}>Send message to page</Text>
          </TouchableOpacity>
        </View>
        */}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1,
    // backgroundColor will be set dynamically based on theme
  },
  contentContainer: {
    flex: 1,
  },
  webview: { flex: 1 },
  loader: { 
    position: "absolute", 
    top: "45%", 
    left: 0, 
    right: 0, 
    alignItems: "center" 
  },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 20,
    justifyContent: "center",
    alignItems: "center",
    // backgroundColor will be set dynamically
  },
  bottomBar: {
    height: 54,
    borderTopWidth: 1,
    borderTopColor: "#eee",
    alignItems: "center",
    justifyContent: "center",
  },
  button: { 
    paddingHorizontal: 16, 
    paddingVertical: 8, 
    backgroundColor: "#1976D2", 
    borderRadius: 6 
  },
  buttonText: { color: "#fff" },
});