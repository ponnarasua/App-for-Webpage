# Portfolio Webpage App

This project is a simple React Native app (using Expo) that wraps a personal portfolio website in a native mobile/web app. It uses `react-native-webview` to display your site and supports Android, iOS, and web platforms.

## Features
- Loads your portfolio website in a native app
- Handles external links (opens them in browser)
- Adapts to system light/dark theme
- Android hardware back button support
- Message passing between web and native

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v16 or newer recommended)
- [Expo CLI](https://docs.expo.dev/get-started/installation/)

### Installation
1. Clone this repository:
	 ```sh
	 git clone https://github.com/ponnarasua/App-for-Webpage.git
	 cd App-for-Webpage
	 ```
2. Install dependencies:
	 ```sh
	 npm install
	 ```

### Configuration
- Edit `App.jsx` and change `START_URL` to your own website URL.

### Running the App
- Start the development server:
	```sh
	npm start
	```
- To run on Android:
	```sh
	npm run android
	```
- To run on iOS:
	```sh
	npm run ios
	```
- To run in the browser:
	```sh
	npm run web
	```

## Build & Deployment
- This project supports EAS Build for production builds. See `eas.json` for configuration.
- For more info: [Expo EAS Build Docs](https://docs.expo.dev/eas/build/)

## Customization
- Change icons and splash screens in the `assets/` folder.
- Update the app name and other settings in `app.json`.

## License
MIT
